import React, { useMemo } from 'react';
import { useTerminal } from '../context/TerminalContext';
import {
  formatCompactCurrency,
  formatPrice,
  formatRelativeTime,
} from '../services/coingecko';
import CoinIcon from './CoinIcon';
import DeltaBadge from './DeltaBadge';

export default function MarketPulseStrip() {
  const { coins, globalMetrics, currency, dataStatus, openCoinDrawer } = useTerminal();

  const movers = useMemo(() => {
    const valid = coins.filter(
      (c) => typeof c.price_change_percentage_24h === 'number' && c.market_cap > 0
    );
    const sorted = [...valid].sort(
      (a, b) => (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0)
    );
    return {
      gainers: sorted.slice(0, 3),
      losers: sorted.slice(-3).reverse(),
      topGainer: sorted[0] || null,
    };
  }, [coins]);

  const liquidityRatio =
    globalMetrics.totalMarketCap > 0
      ? ((globalMetrics.totalVolume24h / globalMetrics.totalMarketCap) * 100).toFixed(2)
      : '0.00';

  const sourceLabel =
    dataStatus.source === 'live'
      ? 'Live CoinGecko stream'
      : dataStatus.rateLimited
      ? 'Cached fallback (API rate limit)'
      : dataStatus.source === 'cache'
      ? 'SWR local cache'
      : 'Offline snapshot';

  return (
    <section aria-label="Market pulse summary" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Digital Asset Market Terminal
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Real-time screening across {coins.length} cryptocurrencies · CoinGecko REST API
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          <span>{sourceLabel}</span>
          <span aria-hidden="true"> · </span>
          <span>Updated {formatRelativeTime(dataStatus.updatedAt)}</span>
        </div>
      </div>

      {/* 4-Column Institutional KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Global Market Cap
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono tabular-nums text-xl font-semibold text-slate-900 dark:text-slate-50">
              {formatCompactCurrency(globalMetrics.totalMarketCap, currency)}
            </span>
            <DeltaBadge value={globalMetrics.marketCapChange24h} className="text-xs" />
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {globalMetrics.activeCryptocurrencies
              ? `${globalMetrics.activeCryptocurrencies.toLocaleString()} active assets`
              : `${coins.length} tracked assets`}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            24h Global Volume
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono tabular-nums text-xl font-semibold text-slate-900 dark:text-slate-50">
              {formatCompactCurrency(globalMetrics.totalVolume24h, currency)}
            </span>
            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
              {liquidityRatio}% MCap
            </span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Aggregate spot & derivative turnover
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Market Dominance
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2 font-mono tabular-nums">
            <span className="text-xl font-semibold text-slate-900 dark:text-slate-50">
              BTC {globalMetrics.btcDominance?.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ETH {globalMetrics.ethDominance?.toFixed(1)}%
            </span>
          </div>
          <div
            className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 dark:bg-obsidian-800 overflow-hidden flex"
            aria-hidden="true"
          >
            <div
              className="h-full bg-emerald-500"
              style={{ width: `${Math.min(100, globalMetrics.btcDominance || 0)}%` }}
            />
            <div
              className="h-full bg-sky-500"
              style={{ width: `${Math.min(100, globalMetrics.ethDominance || 0)}%` }}
            />
          </div>
        </div>

        {movers.topGainer ? (
          <button
            type="button"
            onClick={() => openCoinDrawer(movers.topGainer.id)}
            className="text-left rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 hover:border-emerald-500/50 dark:hover:border-emerald-500/40 p-4 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>24h Top Gainer</span>
              <span className="font-mono uppercase">{movers.topGainer.symbol}</span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <CoinIcon coin={movers.topGainer} size="sm" />
                <span className="font-semibold text-slate-900 dark:text-slate-50 truncate">
                  {movers.topGainer.name}
                </span>
              </div>
              <DeltaBadge value={movers.topGainer.price_change_percentage_24h} className="text-xs" />
            </div>
            <div className="mt-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Spot {formatPrice(movers.topGainer.current_price, currency)} · Inspect chart
            </div>
          </button>
        ) : (
          <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-4" />
        )}
      </div>

      {/* Compact Top Gainers & Top Losers Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              24h Momentum Leaders
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Click to inspect</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {movers.gainers.map((coin) => (
              <button
                key={coin.id}
                type="button"
                onClick={() => openCoinDrawer(coin.id)}
                className="flex flex-col gap-1 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-obsidian-800/80 text-left transition-colors"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <CoinIcon coin={coin} size="sm" />
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {coin.symbol.toUpperCase()}
                  </span>
                </div>
                <DeltaBadge value={coin.price_change_percentage_24h} className="text-xs justify-start" />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              24h Pullbacks
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Click to inspect</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {movers.losers.map((coin) => (
              <button
                key={coin.id}
                type="button"
                onClick={() => openCoinDrawer(coin.id)}
                className="flex flex-col gap-1 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-obsidian-800/80 text-left transition-colors"
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <CoinIcon coin={coin} size="sm" />
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {coin.symbol.toUpperCase()}
                  </span>
                </div>
                <DeltaBadge value={coin.price_change_percentage_24h} className="text-xs justify-start" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
