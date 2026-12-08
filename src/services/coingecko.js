import {
  CURRENCY_CONFIG,
  FX_RATES_FROM_USD,
  getFallbackCoinsForCurrency,
  getFallbackGlobalForCurrency,
  inferAssetSector,
} from '../data/fallbackMarketData';

const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';
const CACHE_PREFIX = 'quantpulse_swr_v1_';
const MARKET_TTL_MS = 60 * 1000;
const GLOBAL_TTL_MS = 90 * 1000;
const CHART_TTL_MS = 5 * 60 * 1000;

const memoryCache = new Map();
const inFlightRequests = new Map();

function readCache(key) {
  if (memoryCache.has(key)) {
    return memoryCache.get(key);
  }
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    memoryCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  const entry = { data, timestamp: Date.now() };
  memoryCache.set(key, entry);
  try {
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return entry;
}

async function fetchJsonWithTimeout(url, timeoutMs = 6500) {
  if (inFlightRequests.has(url)) {
    return inFlightRequests.get(url);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const promise = (async () => {
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        const err = new Error(`HTTP ${response.status}`);
        err.status = response.status;
        throw err;
      }
      return await response.json();
    } finally {
      clearTimeout(timer);
      inFlightRequests.delete(url);
    }
  })();

  inFlightRequests.set(url, promise);
  return promise;
}

function normalizeCoins(rawList) {
  return rawList.map((coin) => ({
    ...coin,
    sector: inferAssetSector(coin),
  }));
}

export function getCachedMarketSnapshot(currency = 'usd') {
  const cached = readCache(`markets_${currency}`);
  if (cached && Array.isArray(cached.data) && cached.data.length > 0) {
    return {
      coins: cached.data,
      updatedAt: cached.timestamp,
      isFresh: Date.now() - cached.timestamp < MARKET_TTL_MS,
      source: 'cache',
    };
  }
  return null;
}

export function getCachedGlobalSnapshot(currency = 'usd') {
  const cached = readCache(`global_${currency}`);
  if (cached && cached.data) {
    return {
      global: cached.data,
      updatedAt: cached.timestamp,
      isFresh: Date.now() - cached.timestamp < GLOBAL_TTL_MS,
      source: 'cache',
    };
  }
  return null;
}

export async function fetchMarketAssets(currency = 'usd', forceRefresh = false) {
  const cacheKey = `markets_${currency}`;
  const cached = readCache(cacheKey);
  if (!forceRefresh && cached && Date.now() - cached.timestamp < MARKET_TTL_MS) {
    return {
      coins: cached.data,
      updatedAt: cached.timestamp,
      source: 'cache',
      rateLimited: false,
    };
  }

  const url = `${COINGECKO_BASE}/coins/markets?vs_currency=${encodeURIComponent(
    currency
  )}&order=market_cap_desc&per_page=120&page=1&sparkline=true&price_change_percentage=1h,24h,7d`;

  try {
    const raw = await fetchJsonWithTimeout(url);
    if (!Array.isArray(raw) || raw.length === 0) {
      throw new Error('Empty market response');
    }
    const normalized = normalizeCoins(raw);
    const entry = writeCache(cacheKey, normalized);
    return {
      coins: normalized,
      updatedAt: entry.timestamp,
      source: 'live',
      rateLimited: false,
    };
  } catch (error) {
    const isRateLimited = error?.status === 429;
    if (cached && Array.isArray(cached.data) && cached.data.length > 0) {
      return {
        coins: cached.data,
        updatedAt: cached.timestamp,
        source: 'cache',
        rateLimited: isRateLimited,
      };
    }
    return {
      coins: getFallbackCoinsForCurrency(currency),
      updatedAt: Date.now(),
      source: 'fallback',
      rateLimited: isRateLimited,
    };
  }
}

export async function fetchGlobalMarket(currency = 'usd', forceRefresh = false) {
  const cacheKey = `global_${currency}`;
  const cached = readCache(cacheKey);
  if (!forceRefresh && cached && Date.now() - cached.timestamp < GLOBAL_TTL_MS) {
    return {
      global: cached.data,
      source: 'cache',
    };
  }

  const url = `${COINGECKO_BASE}/global`;
  try {
    const json = await fetchJsonWithTimeout(url);
    const data = json?.data;
    if (!data) throw new Error('Invalid global payload');
    const normalized = {
      totalMarketCap:
        data.total_market_cap?.[currency] ??
        (data.total_market_cap?.usd || 0) * (FX_RATES_FROM_USD[currency] || 1),
      totalVolume24h:
        data.total_volume?.[currency] ??
        (data.total_volume?.usd || 0) * (FX_RATES_FROM_USD[currency] || 1),
      marketCapChange24h: data.market_cap_change_percentage_24h_usd ?? 0,
      btcDominance: data.market_cap_percentage?.btc ?? 0,
      ethDominance: data.market_cap_percentage?.eth ?? 0,
      activeCryptocurrencies: data.active_cryptocurrencies ?? 0,
    };
    writeCache(cacheKey, normalized);
    return {
      global: normalized,
      source: 'live',
    };
  } catch {
    if (cached?.data) {
      return { global: cached.data, source: 'cache' };
    }
    return {
      global: getFallbackGlobalForCurrency(currency),
      source: 'fallback',
    };
  }
}

function synthesizeFallbackChart(coin, days) {
  const now = Date.now();
  const basePoints = coin?.sparkline_in_7d?.price || [];
  const count = days === 1 ? 24 : days === 7 ? 42 : days === 30 ? 30 : days === 90 ? 45 : 52;
  const spanMs = days * 24 * 60 * 60 * 1000;
  const currentPrice = coin?.current_price || 1;
  const volBase = coin?.total_volume || currentPrice * 100000;
  const pct7d = (coin?.price_change_percentage_7d_in_currency ?? 0) / 100;
  const scaleFactor = days === 1 ? 0.25 : days === 7 ? 1 : days === 30 ? 2.2 : days === 90 ? 3.5 : 5.2;

  const series = [];
  for (let i = 0; i < count; i++) {
    const progress = i / Math.max(count - 1, 1);
    const timestamp = now - spanMs * (1 - progress);
    let price;
    if (days === 7 && basePoints.length > 4) {
      const idx = Math.min(
        basePoints.length - 1,
        Math.round(progress * (basePoints.length - 1))
      );
      price = basePoints[idx];
    } else {
      const anchorStart = currentPrice / (1 + Math.max(-0.55, Math.min(1.5, pct7d * scaleFactor)));
      const drift = anchorStart + (currentPrice - anchorStart) * progress;
      const oscillation =
        Math.sin(i * 0.65) * 0.025 + Math.cos(i * 1.3) * 0.014;
      price = i === count - 1 ? currentPrice : Math.max(drift * (1 + oscillation), currentPrice * 0.25);
    }

    const volume = volBase * (0.72 + ((Math.sin(i * 1.1) + 1) / 2) * 0.56);
    series.push({
      timestamp,
      price,
      volume,
    });
  }
  return series;
}

export async function fetchCoinChart(coin, currency = 'usd', days = 7) {
  if (!coin?.id) return { points: [], source: 'fallback' };
  const cacheKey = `chart_${coin.id}_${currency}_${days}`;
  const cached = readCache(cacheKey);
  if (cached && Date.now() - cached.timestamp < CHART_TTL_MS) {
    return { points: cached.data, source: 'cache' };
  }

  const url = `${COINGECKO_BASE}/coins/${encodeURIComponent(
    coin.id
  )}/market_chart?vs_currency=${encodeURIComponent(currency)}&days=${days}`;

  try {
    const json = await fetchJsonWithTimeout(url, 6000);
    const prices = json?.prices || [];
    const volumes = json?.total_volumes || [];
    if (prices.length === 0) throw new Error('Empty chart data');

    const step = prices.length > 90 ? Math.ceil(prices.length / 90) : 1;
    const points = [];
    for (let i = 0; i < prices.length; i += step) {
      const [timestamp, price] = prices[i];
      const volume = volumes[i]?.[1] ?? 0;
      points.push({ timestamp, price, volume });
    }
    // Always include the latest data point
    const lastPrice = prices[prices.length - 1];
    if (points[points.length - 1]?.timestamp !== lastPrice[0]) {
      points.push({
        timestamp: lastPrice[0],
        price: lastPrice[1],
        volume: volumes[volumes.length - 1]?.[1] ?? 0,
      });
    }

    writeCache(cacheKey, points);
    return { points, source: 'live' };
  } catch {
    if (cached?.data) {
      return { points: cached.data, source: 'cache' };
    }
    return {
      points: synthesizeFallbackChart(coin, days),
      source: 'fallback',
    };
  }
}

export function formatPrice(value, currency = 'usd') {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.usd;
  const abs = Math.abs(value);
  let minFrac = 2;
  let maxFrac = 2;
  if (abs === 0) {
    minFrac = 2;
    maxFrac = 2;
  } else if (abs < 0.0001) {
    minFrac = 6;
    maxFrac = 8;
  } else if (abs < 0.01) {
    minFrac = 4;
    maxFrac = 6;
  } else if (abs < 1) {
    minFrac = 3;
    maxFrac = 4;
  } else if (abs < 100) {
    minFrac = 2;
    maxFrac = 3;
  }
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.code,
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  }).format(value);
}

export function formatCompactCurrency(value, currency = 'usd') {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.usd;
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1e12) return `${sign}${cfg.symbol}${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}${cfg.symbol}${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}${cfg.symbol}${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}${cfg.symbol}${(abs / 1e3).toFixed(1)}K`;
  return formatPrice(value, currency);
}

export function formatSupply(value, symbol = '') {
  if (value === null || value === undefined || Number.isNaN(value)) return '∞';
  const abs = Math.abs(value);
  let formatted;
  if (abs >= 1e12) formatted = `${(abs / 1e12).toFixed(2)}T`;
  else if (abs >= 1e9) formatted = `${(abs / 1e9).toFixed(2)}B`;
  else if (abs >= 1e6) formatted = `${(abs / 1e6).toFixed(2)}M`;
  else if (abs >= 1e3) formatted = `${(abs / 1e3).toFixed(1)}K`;
  else formatted = abs.toLocaleString('en-US', { maximumFractionDigits: 2 });
  return symbol ? `${formatted} ${symbol.toUpperCase()}` : formatted;
}

export function formatPercent(value) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const prefix = value > 0 ? '+' : '';
  return `${prefix}${value.toFixed(2)}%`;
}

export function formatRelativeTime(timestamp) {
  if (!timestamp) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 10) return 'Just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr}h ago`;
}
