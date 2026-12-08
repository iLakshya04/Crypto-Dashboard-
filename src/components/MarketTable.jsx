import React from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Star } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';
import { useTerminal } from '../context/TerminalContext';
import { formatCompactCurrency, formatPrice } from '../services/coingecko';
import CoinIcon from './CoinIcon';
import DeltaBadge from './DeltaBadge';

function SparklineCell({ prices, isPositive }) {
  if (!prices || prices.length < 2) {
    return <span className="text-xs text-slate-500 font-mono">—</span>;
  }
  // Downsample to 24 points for crisp fast table rendering
  const step = Math.max(1, Math.floor(prices.length / 24));
  const data = [];
  for (let i = 0; i < prices.length; i += step) {
    data.push({ idx: i, price: prices[i] });
  }
  if (data[data.length - 1]?.idx !== prices.length - 1) {
    data.push({ idx: prices.length - 1, price: prices[prices.length - 1] });
  }

  return (
    <div className="w-24 h-8 ml-auto">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <YAxis domain={['dataMin', 'dataMax']} hide />
          <Line
            type="monotone"
            dataKey="price"
            stroke={isPositive ? '#10b981' : '#f43f5e'}
            strokeWidth={1.75}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

const COLUMNS = [
  { key: 'market_cap_rank', label: '#', align: 'left' },
  { key: 'name', label: 'Asset', align: 'left' },
  { key: 'current_price', label: 'Price', align: 'right' },
  { key: 'price_change_percentage_1h_in_currency', label: '1h %', align: 'right' },
  { key: 'price_change_percentage_24h', label: '24h %', align: 'right' },
  { key: 'price_change_percentage_7d_in_currency', label: '7d %', align: 'right' },
  { key: 'total_volume', label: '24h Volume', align: 'right' },
  { key: 'market_cap', label: 'Market Cap', align: 'right' },
];

export default function MarketTable({
  coins,
  sortConfig,
  onSort,
  pageSize,
  onPageSizeChange,
  onResetFilters,
  isWatchlistView = false,
}) {
  const { currency, watchlist, toggleWatchlist, openCoinDrawer, dataStatus, setActiveTab } =
    useTerminal();

  const visibleCoins = pageSize === 'all' ? coins : coins.slice(0, pageSize);

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown className="w-3 h-3 opacity-35" aria-hidden="true" />;
    }
    return sortConfig.direction === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-emerald-500" aria-hidden="true" />
    ) : (
      <ArrowDown className="w-3 h-3 text-emerald-500" aria-hidden="true" />
    );
  };

  if (dataStatus.isLoading && coins.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 overflow-hidden">
        <div className="divide-y divide-slate-100 dark:divide-obsidian-800">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="h-12 px-4 flex items-center justify-between gap-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded bg-slate-200 dark:bg-obsidian-800" />
                <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-obsidian-800" />
                <div className="w-28 h-4 rounded bg-slate-200 dark:bg-obsidian-800" />
              </div>
              <div className="w-20 h-4 rounded bg-slate-200 dark:bg-obsidian-800" />
              <div className="w-16 h-4 rounded bg-slate-200 dark:bg-obsidian-800 hidden sm:block" />
              <div className="w-24 h-6 rounded bg-slate-200 dark:bg-obsidian-800 hidden md:block" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (coins.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-10 text-center">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          {isWatchlistView ? 'Your Watchlist is Empty' : 'No Matching Assets Found'}
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          {isWatchlistView
            ? 'Star any cryptocurrency from the Markets screen to track its live price, volume, and 7-day curve here.'
            : 'No cryptocurrencies matched your current search query or sector filter.'}
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          {isWatchlistView ? (
            <button
              type="button"
              onClick={() => setActiveTab('markets')}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              Explore Markets
            </button>
          ) : (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-obsidian-700/80 bg-slate-50/80 dark:bg-obsidian-950/60 text-xs font-medium text-slate-500 dark:text-slate-400">
              <th className="w-10 py-3 pl-4 pr-2" aria-label="Watchlist toggle" />
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  className={`py-3 px-3 whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSort(col.key)}
                    className={`inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 transition-colors ${
                      col.align === 'right' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <span>{col.label}</span>
                    {renderSortIcon(col.key)}
                  </button>
                </th>
              ))}
              <th className="py-3 pl-3 pr-4 text-right whitespace-nowrap">7D Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-obsidian-800/80 text-sm">
            {visibleCoins.map((coin) => {
              const isStarred = watchlist.includes(coin.id);
              const isPositive7d = (coin.price_change_percentage_7d_in_currency ?? coin.price_change_percentage_24h ?? 0) >= 0;

              return (
                <tr
                  key={coin.id}
                  onClick={() => openCoinDrawer(coin.id)}
                  className="h-12 cursor-pointer hover:bg-slate-50 dark:hover:bg-obsidian-850/90 transition-colors duration-100"
                >
                  <td
                    className="py-2 pl-4 pr-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWatchlist(coin.id);
                    }}
                  >
                    <button
                      type="button"
                      aria-label={isStarred ? `Remove ${coin.name} from watchlist` : `Add ${coin.name} to watchlist`}
                      className="p-1 rounded hover:bg-slate-200/70 dark:hover:bg-obsidian-700/60 transition-colors"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          isStarred
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-400 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  </td>
                  <td className="py-2 px-3 font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                    {coin.market_cap_rank ?? '—'}
                  </td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2.5 min-w-[165px]">
                      <CoinIcon coin={coin} size="md" />
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[160px]">
                          {coin.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                          <span>{coin.symbol.toUpperCase()}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-sans">{coin.sector}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {formatPrice(coin.current_price, currency)}
                  </td>
                  <td className="py-2 px-3 text-right text-xs">
                    <DeltaBadge value={coin.price_change_percentage_1h_in_currency} />
                  </td>
                  <td className="py-2 px-3 text-right text-xs">
                    <DeltaBadge value={coin.price_change_percentage_24h} />
                  </td>
                  <td className="py-2 px-3 text-right text-xs">
                    <DeltaBadge value={coin.price_change_percentage_7d_in_currency} />
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {formatCompactCurrency(coin.total_volume, currency)}
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200 whitespace-nowrap">
                    {formatCompactCurrency(coin.market_cap, currency)}
                  </td>
                  <td className="py-1.5 pl-3 pr-4 text-right">
                    <SparklineCell
                      prices={coin.sparkline_in_7d?.price}
                      isPositive={isPositive7d}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Table Footer / Row Density Control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 border-t border-slate-200 dark:border-obsidian-700/80 text-xs text-slate-500 dark:text-slate-400">
        <div className="font-mono tabular-nums">
          Showing {visibleCoins.length} of {coins.length} assets
        </div>
        <div className="flex items-center gap-1.5">
          <span>Rows:</span>
          {[25, 50, 'all'].map((size) => (
            <button
              key={String(size)}
              type="button"
              onClick={() => onPageSizeChange(size)}
              className={`px-2.5 py-1 rounded font-mono transition-colors ${
                pageSize === size
                  ? 'bg-emerald-600 text-white dark:bg-emerald-500/20 dark:text-emerald-400'
                  : 'hover:bg-slate-100 dark:hover:bg-obsidian-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {size === 'all' ? `All (${coins.length})` : size}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
