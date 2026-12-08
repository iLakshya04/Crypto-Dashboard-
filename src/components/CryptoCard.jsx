import React from 'react';
import { Star } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts';
import { useTerminal } from '../context/TerminalContext';
import { formatCompactCurrency, formatPrice } from '../services/coingecko';
import CoinIcon from './CoinIcon';
import DeltaBadge from './DeltaBadge';

export default function CryptoCard({ coin }) {
  const { currency, watchlist, toggleWatchlist, openCoinDrawer } = useTerminal();
  const isStarred = watchlist.includes(coin.id);

  const rawPrices = coin.sparkline_in_7d?.price || [];
  const step = Math.max(1, Math.floor(rawPrices.length / 28));
  const chartData = [];
  for (let i = 0; i < rawPrices.length; i += step) {
    chartData.push({ time: i, price: rawPrices[i] });
  }
  if (rawPrices.length > 0 && chartData[chartData.length - 1]?.time !== rawPrices.length - 1) {
    chartData.push({ time: rawPrices.length - 1, price: rawPrices[rawPrices.length - 1] });
  }

  const isPositive = (coin.price_change_percentage_24h ?? 0) >= 0;

  return (
    <article
      onClick={() => openCoinDrawer(coin.id)}
      className="group cursor-pointer rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 hover:border-emerald-500/50 dark:hover:border-emerald-500/40 p-4 flex flex-col justify-between transition-colors duration-150"
    >
      <div>
        {/* Quiet unboxed kicker metadata */}
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
          <span className="font-mono tabular-nums">
            #{coin.market_cap_rank ?? '—'} · {coin.sector}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWatchlist(coin.id);
            }}
            aria-label={isStarred ? `Remove ${coin.name} from watchlist` : `Add ${coin.name} to watchlist`}
            className="p-1 -mr-1 rounded hover:bg-slate-100 dark:hover:bg-obsidian-800 transition-colors"
          >
            <Star
              className={`w-3.5 h-3.5 ${
                isStarred ? 'fill-amber-400 text-amber-400' : 'text-slate-400 dark:text-slate-600'
              }`}
            />
          </button>
        </div>

        {/* Asset Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <CoinIcon coin={coin} size="md" />
            <div className="min-w-0">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {coin.name}
              </h3>
              <span className="text-xs font-mono uppercase text-slate-500 dark:text-slate-400">
                {coin.symbol}
              </span>
            </div>
          </div>
          <DeltaBadge value={coin.price_change_percentage_24h} className="text-xs" />
        </div>

        {/* Spot Price & Fundamental Row */}
        <div className="mb-3">
          <div className="font-mono tabular-nums text-lg font-semibold text-slate-900 dark:text-slate-50">
            {formatPrice(coin.current_price, currency)}
          </div>
          <div className="mt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>MCap {formatCompactCurrency(coin.market_cap, currency)}</span>
            <span>Vol {formatCompactCurrency(coin.total_volume, currency)}</span>
          </div>
        </div>
      </div>

      {/* Sparkline Chart */}
      <div className="h-16 pt-2 border-t border-slate-100 dark:border-obsidian-800/80">
        {chartData.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <YAxis domain={['dataMin', 'dataMax']} hide />
              <Line
                type="monotone"
                dataKey="price"
                stroke={isPositive ? '#10b981' : '#f43f5e'}
                dot={false}
                strokeWidth={1.75}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-xs text-slate-500">
            Chart unavailable
          </div>
        )}
      </div>
    </article>
  );
}
