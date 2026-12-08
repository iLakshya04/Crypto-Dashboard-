import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  fetchGlobalMarket,
  fetchMarketAssets,
  getCachedGlobalSnapshot,
  getCachedMarketSnapshot,
} from '../services/coingecko';
import {
  FX_RATES_FROM_USD,
  getFallbackCoinsForCurrency,
  getFallbackGlobalForCurrency,
} from '../data/fallbackMarketData';

const TerminalContext = createContext(null);

const STORAGE_KEYS = {
  theme: 'quantpulse_theme',
  currency: 'quantpulse_currency',
  watchlist: 'quantpulse_watchlist_v1',
  holdings: 'quantpulse_holdings_v1',
  viewMode: 'quantpulse_view_mode',
};

const DEFAULT_WATCHLIST = ['bitcoin', 'ethereum', 'solana', 'chainlink', 'bittensor'];

export const SAMPLE_HOLDINGS = [
  { id: 'sample-btc', coinId: 'bitcoin', quantity: 0.35, avgBuyPriceUsd: 82400 },
  { id: 'sample-eth', coinId: 'ethereum', quantity: 4.2, avgBuyPriceUsd: 2950 },
  { id: 'sample-sol', coinId: 'solana', quantity: 38, avgBuyPriceUsd: 162 },
  { id: 'sample-link', coinId: 'chainlink', quantity: 190, avgBuyPriceUsd: 18.4 },
];

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function TerminalProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.theme) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [currency, setCurrency] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.currency);
      return saved === 'inr' || saved === 'eur' ? saved : 'usd';
    } catch {
      return 'usd';
    }
  });

  const [activeTab, setActiveTab] = useState('markets');
  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.viewMode) === 'cards' ? 'cards' : 'table';
    } catch {
      return 'table';
    }
  });

  const [watchlist, setWatchlist] = useState(() =>
    readJsonStorage(STORAGE_KEYS.watchlist, DEFAULT_WATCHLIST)
  );
  const [holdings, setHoldings] = useState(() =>
    readJsonStorage(STORAGE_KEYS.holdings, [])
  );

  const initialMarket = getCachedMarketSnapshot(currency);
  const initialGlobal = getCachedGlobalSnapshot(currency);

  const [coins, setCoins] = useState(
    () => initialMarket?.coins || getFallbackCoinsForCurrency(currency)
  );
  const [globalMetrics, setGlobalMetrics] = useState(
    () => initialGlobal?.global || getFallbackGlobalForCurrency(currency)
  );
  const [dataStatus, setDataStatus] = useState({
    source: initialMarket ? 'cache' : 'fallback',
    updatedAt: initialMarket?.updatedAt || Date.now(),
    isLoading: !initialMarket,
    isRefreshing: false,
    rateLimited: false,
  });

  const [selectedCoinId, setSelectedCoinId] = useState(null);
  const [isHoldingModalOpen, setIsHoldingModalOpen] = useState(false);
  const [editingHolding, setEditingHolding] = useState(null);
  const [prefilledCoinId, setPrefilledCoinId] = useState(null);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  // Sync Tailwind dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.currency, currency);
    } catch {
      // ignore
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.viewMode, viewMode);
    } catch {
      // ignore
    }
  }, [viewMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(watchlist));
    } catch {
      // ignore
    }
  }, [watchlist]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.holdings, JSON.stringify(holdings));
    } catch {
      // ignore
    }
  }, [holdings]);

  const loadData = useCallback(
    async (forceRefresh = false) => {
      setDataStatus((prev) => ({
        ...prev,
        isRefreshing: true,
      }));

      const [marketRes, globalRes] = await Promise.all([
        fetchMarketAssets(currency, forceRefresh),
        fetchGlobalMarket(currency, forceRefresh),
      ]);

      setCoins(marketRes.coins);
      setGlobalMetrics(globalRes.global);
      setDataStatus({
        source: marketRes.source,
        updatedAt: marketRes.updatedAt,
        isLoading: false,
        isRefreshing: false,
        rateLimited: marketRes.rateLimited,
      });
    },
    [currency]
  );

  // Instant SWR hydrate on currency change + 60s background refresh
  useEffect(() => {
    const cached = getCachedMarketSnapshot(currency);
    const cachedGlobal = getCachedGlobalSnapshot(currency);
    if (cached) {
      setCoins(cached.coins);
      if (cachedGlobal) setGlobalMetrics(cachedGlobal.global);
    }
    loadData(false);
    const interval = setInterval(() => loadData(true), 60000);
    return () => clearInterval(interval);
  }, [currency, loadData]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleWatchlist = useCallback((coinId) => {
    setWatchlist((prev) =>
      prev.includes(coinId) ? prev.filter((id) => id !== coinId) : [...prev, coinId]
    );
  }, []);

  const addOrUpdateHolding = useCallback(
    ({ id, coinId, quantity, avgBuyPriceInCurrency }) => {
      const rate = FX_RATES_FROM_USD[currency] || 1;
      const avgBuyPriceUsd =
        avgBuyPriceInCurrency && avgBuyPriceInCurrency > 0
          ? avgBuyPriceInCurrency / rate
          : 0;

      setHoldings((prev) => {
        if (id) {
          return prev.map((item) =>
            item.id === id
              ? { ...item, coinId, quantity, avgBuyPriceUsd, updatedAt: Date.now() }
              : item
          );
        }
        const existing = prev.find((item) => item.coinId === coinId);
        if (existing) {
          const totalQty = existing.quantity + quantity;
          const weightedUsd =
            totalQty > 0
              ? (existing.quantity * existing.avgBuyPriceUsd + quantity * avgBuyPriceUsd) /
                totalQty
              : avgBuyPriceUsd;
          return prev.map((item) =>
            item.id === existing.id
              ? {
                  ...item,
                  quantity: totalQty,
                  avgBuyPriceUsd: weightedUsd,
                  updatedAt: Date.now(),
                }
              : item
          );
        }
        return [
          ...prev,
          {
            id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            coinId,
            quantity,
            avgBuyPriceUsd,
            updatedAt: Date.now(),
          },
        ];
      });
    },
    [currency]
  );

  const removeHolding = useCallback((holdingId) => {
    setHoldings((prev) => prev.filter((item) => item.id !== holdingId));
  }, []);

  const loadSamplePortfolio = useCallback(() => {
    setHoldings(SAMPLE_HOLDINGS);
  }, []);

  const openHoldingModal = useCallback((holding = null, coinId = null) => {
    setEditingHolding(holding);
    setPrefilledCoinId(coinId);
    setIsHoldingModalOpen(true);
  }, []);

  const closeHoldingModal = useCallback(() => {
    setIsHoldingModalOpen(false);
    setEditingHolding(null);
    setPrefilledCoinId(null);
  }, []);

  const coinsById = useMemo(() => {
    const map = new Map();
    coins.forEach((c) => map.set(c.id, c));
    return map;
  }, [coins]);

  const selectedCoin = useMemo(
    () => (selectedCoinId ? coinsById.get(selectedCoinId) || null : null),
    [selectedCoinId, coinsById]
  );

  const value = {
    theme,
    toggleTheme,
    currency,
    setCurrency,
    activeTab,
    setActiveTab,
    viewMode,
    setViewMode,
    watchlist,
    toggleWatchlist,
    holdings,
    addOrUpdateHolding,
    removeHolding,
    loadSamplePortfolio,
    coins,
    coinsById,
    globalMetrics,
    dataStatus,
    refreshData: () => loadData(true),
    selectedCoin,
    selectedCoinId,
    openCoinDrawer: (id) => setSelectedCoinId(id),
    closeCoinDrawer: () => setSelectedCoinId(null),
    isHoldingModalOpen,
    editingHolding,
    prefilledCoinId,
    openHoldingModal,
    closeHoldingModal,
    isAboutOpen,
    setIsAboutOpen,
  };

  return (
    <TerminalContext.Provider value={value}>{children}</TerminalContext.Provider>
  );
}

export function useTerminal() {
  const ctx = useContext(TerminalContext);
  if (!ctx) throw new Error('useTerminal must be used within TerminalProvider');
  return ctx;
}
