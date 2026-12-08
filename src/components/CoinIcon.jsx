import React, { useState } from 'react';

const PALETTE = [
  'bg-emerald-500/15 text-emerald-500 border-emerald-500/25',
  'bg-sky-500/15 text-sky-500 border-sky-500/25',
  'bg-amber-500/15 text-amber-500 border-amber-500/25',
  'bg-indigo-500/15 text-indigo-400 border-indigo-500/25',
  'bg-teal-500/15 text-teal-400 border-teal-500/25',
];

export default function CoinIcon({ coin, size = 'md' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const sizeClass =
    size === 'sm'
      ? 'w-6 h-6 text-[10px]'
      : size === 'lg'
      ? 'w-10 h-10 text-xs'
      : 'w-7 h-7 text-[11px]';

  const symbolText = (coin?.symbol || '?').slice(0, 3).toUpperCase();
  const colorIdx =
    (coin?.symbol || '')
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % PALETTE.length;

  if (!coin?.image || imgFailed) {
    return (
      <div
        className={`${sizeClass} rounded-full border flex items-center justify-center font-mono font-semibold shrink-0 select-none ${PALETTE[colorIdx]}`}
        aria-hidden="true"
      >
        {symbolText}
      </div>
    );
  }

  return (
    <img
      src={coin.image}
      alt={coin.name || coin.symbol}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${sizeClass} rounded-full object-cover shrink-0 bg-slate-200 dark:bg-obsidian-800`}
      loading="lazy"
    />
  );
}
