import React, { useMemo } from 'react';
import { Edit3, Plus, Sparkles, Trash2 } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { FX_RATES_FROM_USD } from '../data/fallbackMarketData';
import { useTerminal } from '../context/TerminalContext';
import { formatPrice } from '../services/coingecko';
import CoinIcon from './CoinIcon';
import DeltaBadge from './DeltaBadge';

const ALLOCATION_COLORS = [
  '#10b981',
  '#0ea5e9',
  '#f59e0b',
  '#6366f1',
  '#14b8a6',
  '#ec4899',
  '#84cc16',
];

export default function PortfolioView() {
  const {
    holdings,
    coinsById,
    currency,
    openHoldingModal,
    removeHolding,
    loadSamplePortfolio,
    openCoinDrawer,
  } = useTerminal();

  const fxRate = FX_RATES_FROM_USD[currency] || 1;

  const summary = useMemo(() => {
    let totalValue = 0;
    let totalCost = 0;
    let change24hAbs = 0;

    const rows = holdings
      .map((item) => {
        const coin = coinsById.get(item.coinId);
        if (!coin) return null;
        const currentValue = item.quantity * coin.current_price;
        const avgEntry =
          item.avgBuyPriceUsd > 0 ? item.avgBuyPriceUsd * fxRate : coin.current_price;
        const costBasis = item.quantity * avgEntry;
        const pnl = currentValue - costBasis;
        const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;
        const pct24h = coin.price_change_percentage_24h ?? 0;
        const prevValue = currentValue / (1 + pct24h / 100 || 1);
        const delta24h = currentValue - prevValue;

        totalValue += currentValue;
        totalCost += costBasis;
        change24hAbs += delta24h;

        return {
          ...item,
          coin,
          currentValue,
          avgEntry,
          costBasis,
          pnl,
          pnlPct,
          delta24h,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.currentValue - a.currentValue);

    const enriched = rows.map((row, idx) => ({
      ...row,
      weight: totalValue > 0 ? (row.currentValue / totalValue) * 100 : 0,
      color: ALLOCATION_COLORS[idx % ALLOCATION_COLORS.length],
    }));

    const totalPnl = totalValue - totalCost;
    const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0;
    const prevTotal = totalValue - change24hAbs;
    const change24hPct = prevTotal > 0 ? (change24hAbs / prevTotal) * 100 : 0;

    return {
      rows: enriched,
      totalValue,
      totalCost,
      totalPnl,
      totalPnlPct,
      change24hAbs,
      change24hPct,
      topHolding: enriched[0] || null,
    };
  }, [holdings, coinsById, fxRate]);

  if (holdings.length === 0) {
    return (
      <section aria-label="Portfolio tracker" className="space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Portfolio & Allocation Tracker
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Track real-time net worth, cost basis, unrealized PnL, and asset allocation across currencies.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-10 text-center">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            No Holdings Recorded Yet
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
            Add your own positions to calculate live portfolio returns in {currency.toUpperCase()}, or load a sample multi-asset allocation to inspect the analytics suite immediately.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openHoldingModal(null, null)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add First Holding</span>
            </button>
            <button
              type="button"
              onClick={loadSamplePortfolio}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-obsidian-700 bg-slate-50 dark:bg-obsidian-800 text-slate-700 dark:text-slate-200 hover:border-emerald-500/50 transition-colors"
            >
              <Sparkles className="w-4 h-4 text-emerald-500" aria-hidden="true" />
              <span>Load Sample Quant Portfolio</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Portfolio tracker" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Portfolio & Allocation Tracker
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Live valuations and cost-basis PnL across {summary.rows.length} positions · Persisted locally
          </p>
        </div>
      </div>

      {/* 4-Column Portfolio KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Portfolio Value
          </div>
          <div className="mt-2 font-mono tabular-nums text-2xl font-semibold text-slate-900 dark:text-slate-50">
            {formatPrice(summary.totalValue, currency)}
          </div>
          <div className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Cost basis {formatPrice(summary.totalCost, currency)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            24h Net Change
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono tabular-nums text-xl font-semibold text-slate-900 dark:text-slate-50">
              {summary.change24hAbs >= 0 ? '+' : ''}
              {formatPrice(summary.change24hAbs, currency)}
            </span>
            <DeltaBadge value={summary.change24hPct} className="text-xs" />
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            24h mark-to-market delta
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Unrealized PnL
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span
              className={`font-mono tabular-nums text-xl font-semibold ${
                summary.totalPnl >= 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {summary.totalPnl >= 0 ? '+' : ''}
              {formatPrice(summary.totalPnl, currency)}
            </span>
            <DeltaBadge value={summary.totalPnlPct} className="text-xs" />
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Cumulative vs. entry cost
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Largest Allocation
          </div>
          {summary.topHolding ? (
            <>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 dark:text-slate-50 truncate">
                  {summary.topHolding.coin.name}
                </span>
                <span className="font-mono tabular-nums text-sm font-semibold text-emerald-500">
                  {summary.topHolding.weight.toFixed(1)}%
                </span>
              </div>
              <div className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {formatPrice(summary.topHolding.currentValue, currency)}
              </div>
            </>
          ) : (
            <div className="mt-2 text-sm text-slate-400">—</div>
          )}
        </div>
      </div>

      {/* Main Split: Holdings Table + Allocation Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Holdings Table */}
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-obsidian-700/80 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Active Positions
            </h2>
            <button
              type="button"
              onClick={() => openHoldingModal(null, null)}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              + Add Position
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-obsidian-700/80 bg-slate-50/80 dark:bg-obsidian-950/60 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-4">Asset</th>
                  <th className="py-2.5 px-3 text-right">Qty</th>
                  <th className="py-2.5 px-3 text-right">Avg Entry</th>
                  <th className="py-2.5 px-3 text-right">Spot</th>
                  <th className="py-2.5 px-3 text-right">Value</th>
                  <th className="py-2.5 px-3 text-right">Unrealized PnL</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-obsidian-800/80 text-sm">
                {summary.rows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50 dark:hover:bg-obsidian-850/80 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => openCoinDrawer(row.coin.id)}
                        className="flex items-center gap-2.5 text-left"
                      >
                        <CoinIcon coin={row.coin} size="sm" />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {row.coin.name}
                          </div>
                          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                            {row.coin.symbol.toUpperCase()} · {row.weight.toFixed(1)}%
                          </div>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200">
                      {row.quantity.toLocaleString(undefined, { maximumFractionDigits: 6 })}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                      {formatPrice(row.avgEntry, currency)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200">
                      {formatPrice(row.coin.current_price, currency)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
                      {formatPrice(row.currentValue, currency)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="font-mono tabular-nums text-xs">
                        <div
                          className={
                            row.pnl >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          {row.pnl >= 0 ? '+' : ''}
                          {formatPrice(row.pnl, currency)}
                        </div>
                        <DeltaBadge value={row.pnlPct} className="text-[11px]" />
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openHoldingModal(row, row.coin.id)}
                          aria-label={`Edit ${row.coin.name} holding`}
                          className="p-1.5 rounded hover:bg-slate-200/70 dark:hover:bg-obsidian-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeHolding(row.id)}
                          aria-label={`Remove ${row.coin.name} holding`}
                          className="p-1.5 rounded hover:bg-rose-500/10 text-slate-500 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Allocation Donut Chart */}
        <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-4">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            Asset Allocation
          </h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.rows}
                  dataKey="currentValue"
                  nameKey="coin.name"
                  cx="50%"
                  cy="50%"
                  innerRadius={54}
                  outerRadius={80}
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {summary.rows.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload;
                    return (
                      <div className="rounded-lg border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-950 px-3 py-2 text-xs shadow-lg">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {item.coin.name}
                        </div>
                        <div className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {formatPrice(item.currentValue, currency)} ({item.weight.toFixed(1)}%)
                        </div>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 space-y-2 border-t border-slate-100 dark:border-obsidian-800 pt-3">
            {summary.rows.map((row) => (
              <div key={row.id} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: row.color }}
                    aria-hidden="true"
                  />
                  <span className="text-slate-700 dark:text-slate-200 truncate">
                    {row.coin.name}
                  </span>
                </div>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {row.weight.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
