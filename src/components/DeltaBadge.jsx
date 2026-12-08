import React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { formatPercent } from '../services/coingecko';

export default function DeltaBadge({ value, className = '', showIcon = true }) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return (
      <span className={`font-mono tabular-nums text-slate-400 dark:text-slate-500 ${className}`}>
        —
      </span>
    );
  }

  const isPositive = value > 0;
  const isNegative = value < 0;

  const colorClass = isPositive
    ? 'text-emerald-600 dark:text-emerald-400'
    : isNegative
    ? 'text-rose-600 dark:text-rose-400'
    : 'text-slate-500 dark:text-slate-400';

  return (
    <span
      className={`inline-flex items-center justify-end gap-0.5 font-mono tabular-nums font-medium whitespace-nowrap ${colorClass} ${className}`}
    >
      {showIcon && isPositive && <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {showIcon && isNegative && <ArrowDownRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {showIcon && !isPositive && !isNegative && (
        <Minus className="w-3 h-3 shrink-0" aria-hidden="true" />
      )}
      <span>{formatPercent(value)}</span>
    </span>
  );
}
