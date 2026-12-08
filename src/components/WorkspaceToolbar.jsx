import React, { useEffect, useRef } from 'react';
import { LayoutGrid, Moon, RefreshCw, Search, Sun, Table2, X } from 'lucide-react';
import { CURRENCY_CONFIG } from '../data/fallbackMarketData';
import { useTerminal } from '../context/TerminalContext';

export const MARKET_FILTERS = [
  { id: 'all', label: 'All Assets' },
  { id: 'gainers', label: 'Top Gainers' },
  { id: 'losers', label: 'Top Losers' },
  { id: 'layer1', label: 'Layer 1' },
  { id: 'defi', label: 'DeFi' },
  { id: 'ai', label: 'AI & Compute' },
  { id: 'layer2', label: 'Layer 2' },
  { id: 'stablecoin', label: 'Stablecoins' },
];

export default function WorkspaceToolbar({
  searchQuery,
  onSearchChange,
  sectorFilter,
  onSectorFilterChange,
  showMarketControls = true,
}) {
  const {
    currency,
    setCurrency,
    viewMode,
    setViewMode,
    theme,
    toggleTheme,
    dataStatus,
    refreshData,
  } = useTerminal();

  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleKey = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <section
      aria-label="Workspace controls"
      className="flex flex-col gap-3 border-b border-slate-200 dark:border-obsidian-700/80 pb-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Search bar */}
        {showMarketControls ? (
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search 120 coins by name or ticker (press /)"
              aria-label="Search cryptocurrencies"
              className="w-full h-10 pl-9 pr-9 text-sm rounded-lg border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="text-sm text-slate-600 dark:text-slate-400">
            Live portfolio valuations converted automatically to your active currency.
          </div>
        )}

        {/* Right utility controls: Currency, View Mode, Refresh, Theme */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Currency segmented control */}
          <div
            role="group"
            aria-label="Display currency"
            className="inline-flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-obsidian-700 bg-slate-100 dark:bg-obsidian-900"
          >
            {Object.values(CURRENCY_CONFIG).map((cfg) => {
              const key = cfg.code.toLowerCase();
              const active = currency === key;
              return (
                <button
                  key={cfg.code}
                  type="button"
                  onClick={() => setCurrency(key)}
                  className={`px-2.5 py-1.5 text-xs font-mono font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white dark:bg-obsidian-800 text-slate-900 dark:text-emerald-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {cfg.code}
                </button>
              );
            })}
          </div>

          {showMarketControls && (
            <div
              role="group"
              aria-label="Layout view mode"
              className="inline-flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-obsidian-700 bg-slate-100 dark:bg-obsidian-900"
            >
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  viewMode === 'table'
                    ? 'bg-white dark:bg-obsidian-800 text-slate-900 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Table</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-label="Card grid view"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  viewMode === 'cards'
                    ? 'bg-white dark:bg-obsidian-800 text-slate-900 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cards</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={refreshData}
            disabled={dataStatus.isRefreshing}
            aria-label="Refresh market data"
            className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-obsidian-600 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${dataStatus.isRefreshing ? 'animate-spin text-emerald-500' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-obsidian-600 transition-colors shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Category & momentum filter strip */}
      {showMarketControls && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {MARKET_FILTERS.map((filter) => {
            const active = sectorFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => onSectorFilterChange(filter.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-600 text-white dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-1 dark:ring-emerald-500/30'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-obsidian-800 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
