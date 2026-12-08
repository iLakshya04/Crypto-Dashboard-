import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Star, X } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTerminal } from '../context/TerminalContext';
import {
  fetchCoinChart,
  formatCompactCurrency,
  formatPrice,
  formatSupply,
} from '../services/coingecko';
import CoinIcon from './CoinIcon';
import DeltaBadge from './DeltaBadge';

const TIMEFRAMES = [
  { id: 1, label: '24H' },
  { id: 7, label: '7D' },
  { id: 30, label: '30D' },
  { id: 90, label: '90D' },
  { id: 365, label: '1Y' },
];

function formatChartTick(timestamp, days) {
  const date = new Date(timestamp);
  if (days === 1) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function AssetDetailDrawer() {
  const {
    selectedCoin,
    closeCoinDrawer,
    currency,
    watchlist,
    toggleWatchlist,
    openHoldingModal,
  } = useTerminal();

  const [days, setDays] = useState(7);
  const [chartPoints, setChartPoints] = useState([]);
  const [chartSource, setChartSource] = useState('live');
  const [loadingChart, setLoadingChart] = useState(false);

  useEffect(() => {
    if (!selectedCoin) return;
    let cancelled = false;
    setLoadingChart(true);
    fetchCoinChart(selectedCoin, currency, days).then((res) => {
      if (!cancelled) {
        setChartPoints(res.points);
        setChartSource(res.source);
        setLoadingChart(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedCoin, currency, days]);

  useEffect(() => {
    if (!selectedCoin) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') closeCoinDrawer();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [selectedCoin, closeCoinDrawer]);

  const periodDelta = useMemo(() => {
    if (chartPoints.length < 2) return selectedCoin?.price_change_percentage_24h ?? 0;
    const first = chartPoints[0]?.price || 0;
    const last = chartPoints[chartPoints.length - 1]?.price || 0;
    if (!first) return 0;
    return ((last - first) / first) * 100;
  }, [chartPoints, selectedCoin]);

  if (!selectedCoin) return null;

  const isStarred = watchlist.includes(selectedCoin.id);
  const isPositivePeriod = periodDelta >= 0;
  const strokeColor = isPositivePeriod ? '#10b981' : '#f43f5e';

  const low24 = selectedCoin.low_24h ?? selectedCoin.current_price * 0.97;
  const high24 = selectedCoin.high_24h ?? selectedCoin.current_price * 1.03;
  const rangeSpan = Math.max(high24 - low24, 1e-12);
  const rangePos = Math.min(
    100,
    Math.max(0, ((selectedCoin.current_price - low24) / rangeSpan) * 100)
  );

  const supplyRatio =
    selectedCoin.max_supply && selectedCoin.max_supply > 0
      ? Math.min(100, (selectedCoin.circulating_supply / selectedCoin.max_supply) * 100)
      : null;

  const volMcapRatio =
    selectedCoin.market_cap > 0
      ? ((selectedCoin.total_volume / selectedCoin.market_cap) * 100).toFixed(2)
      : '—';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      onClick={closeCoinDrawer}
      role="dialog"
      aria-modal="true"
      aria-label={`${selectedCoin.name} market details`}
    >
      <aside
        className="w-full max-w-xl h-full bg-white dark:bg-obsidian-950 border-l border-slate-200 dark:border-obsidian-700 overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-obsidian-700/80 bg-white/95 dark:bg-obsidian-950/95 backdrop-blur-sm">
          <div className="flex items-center gap-3 min-w-0">
            <CoinIcon coin={selectedCoin} size="lg" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                  {selectedCoin.name}
                </h2>
                <span className="font-mono text-xs uppercase text-slate-500 dark:text-slate-400">
                  {selectedCoin.symbol}
                </span>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                Rank #{selectedCoin.market_cap_rank ?? '—'} · {selectedCoin.sector}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleWatchlist(selectedCoin.id)}
              aria-label={isStarred ? 'Remove from watchlist' : 'Add to watchlist'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-obsidian-700 hover:bg-slate-100 dark:hover:bg-obsidian-800 transition-colors"
            >
              <Star
                className={`w-4 h-4 ${
                  isStarred ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => openHoldingModal(null, selectedCoin.id)}
              className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Holding</span>
            </button>
            <button
              type="button"
              onClick={closeCoinDrawer}
              aria-label="Close detail drawer"
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-obsidian-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-6">
          {/* Spot Price & Multi-Horizon Returns */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Spot Price ({currency.toUpperCase()})
              </div>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-mono tabular-nums text-3xl font-bold text-slate-900 dark:text-slate-50">
                  {formatPrice(selectedCoin.current_price, currency)}
                </span>
                <DeltaBadge value={periodDelta} className="text-sm" />
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div>
                <div className="text-slate-500 dark:text-slate-400 mb-0.5">1h</div>
                <DeltaBadge value={selectedCoin.price_change_percentage_1h_in_currency} />
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400 mb-0.5">24h</div>
                <DeltaBadge value={selectedCoin.price_change_percentage_24h} />
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400 mb-0.5">7d</div>
                <DeltaBadge value={selectedCoin.price_change_percentage_7d_in_currency} />
              </div>
            </div>
          </div>

          {/* 24h Trading Range Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-slate-50 dark:bg-obsidian-900 p-3.5">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 mb-2">
              <span>24h Low: {formatPrice(low24, currency)}</span>
              <span>24h High: {formatPrice(high24, currency)}</span>
            </div>
            <div className="relative h-2 rounded-full bg-slate-200 dark:bg-obsidian-800 overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-emerald-500/80 rounded-full"
                style={{ width: `${rangePos}%` }}
              />
            </div>
          </div>

          {/* Interactive Recharts Multi-Timeframe Price & Volume Chart */}
          <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Historical Price & Volume ·{' '}
                <span className="font-mono">
                  {chartSource === 'live'
                    ? 'Live API'
                    : chartSource === 'cache'
                    ? 'Cached'
                    : 'Interpolated'}
                </span>
              </div>
              <div
                role="group"
                aria-label="Chart timeframe"
                className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-obsidian-800"
              >
                {TIMEFRAMES.map((tf) => (
                  <button
                    key={tf.id}
                    type="button"
                    onClick={() => setDays(tf.id)}
                    className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors ${
                      days === tf.id
                        ? 'bg-white dark:bg-obsidian-950 text-slate-900 dark:text-emerald-400 shadow-sm'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>

            {loadingChart ? (
              <div className="h-64 rounded-lg bg-slate-100 dark:bg-obsidian-800/50 animate-pulse" />
            ) : (
              <div className="space-y-3">
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartPoints} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={strokeColor} stopOpacity={0.28} />
                          <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="rgba(148,163,184,0.14)"
                      />
                      <XAxis
                        dataKey="timestamp"
                        tickFormatter={(val) => formatChartTick(val, days)}
                        tick={{ fontSize: 10, fill: '#94a3b8' }}
                        axisLine={false}
                        tickLine={false}
                        minTickGap={32}
                      />
                      <YAxis
                        domain={['auto', 'auto']}
                        tickFormatter={(val) => formatCompactCurrency(val, currency)}
                        tick={{ fontSize: 10, fill: '#94a3b8' }}
                        axisLine={false}
                        tickLine={false}
                        width={62}
                      />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null;
                          const pt = payload[0].payload;
                          return (
                            <div className="rounded-lg border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-950 px-3 py-2 text-xs shadow-lg">
                              <div className="text-slate-500 dark:text-slate-400 mb-1">
                                {new Date(pt.timestamp).toLocaleString([], {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </div>
                              <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                                Price: {formatPrice(pt.price, currency)}
                              </div>
                              <div className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                Vol: {formatCompactCurrency(pt.volume, currency)}
                              </div>
                            </div>
                          );
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="price"
                        stroke={strokeColor}
                        strokeWidth={2}
                        fill="url(#priceGradient)"
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Volume Histogram */}
                <div className="h-16 pt-2 border-t border-slate-100 dark:border-obsidian-800/80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartPoints} margin={{ top: 0, right: 6, left: 62, bottom: 0 }}>
                      <Bar dataKey="volume" fill="#475569" opacity={0.45} radius={[2, 2, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Quantitative Fundamentals Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Market Cap</div>
              <div className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                {formatCompactCurrency(selectedCoin.market_cap, currency)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Fully Diluted Val.</div>
              <div className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                {selectedCoin.fully_diluted_valuation
                  ? formatCompactCurrency(selectedCoin.fully_diluted_valuation, currency)
                  : '—'}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">24h Volume</div>
              <div className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                {formatCompactCurrency(selectedCoin.total_volume, currency)}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">Vol / Market Cap</div>
              <div className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                {volMcapRatio}%
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">All-Time High</div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {formatPrice(selectedCoin.ath, currency)}
                </span>
                <DeltaBadge value={selectedCoin.ath_change_percentage} className="text-xs" showIcon={false} />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">All-Time Low</div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {formatPrice(selectedCoin.atl, currency)}
                </span>
                <DeltaBadge value={selectedCoin.atl_change_percentage} className="text-xs" showIcon={false} />
              </div>
            </div>
          </div>

          {/* Circulating vs Max Supply Bar */}
          <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-4">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-500 dark:text-slate-400">Circulating Supply</span>
              <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                {formatSupply(selectedCoin.circulating_supply, selectedCoin.symbol)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span className="text-slate-500 dark:text-slate-400">Max Supply</span>
              <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                {selectedCoin.max_supply
                  ? formatSupply(selectedCoin.max_supply, selectedCoin.symbol)
                  : 'Uncapped'}
              </span>
            </div>
            {supplyRatio !== null && (
              <div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-obsidian-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${supplyRatio}%` }}
                  />
                </div>
                <div className="mt-1.5 text-right font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                  {supplyRatio.toFixed(1)}% issued
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
