import React from 'react';
import { Plus } from 'lucide-react';
import { useTerminal } from '../context/TerminalContext';

export default function TopBar() {
  const { activeTab, setActiveTab, openHoldingModal, setIsAboutOpen, watchlist, holdings } =
    useTerminal();

  const navItems = [
    { id: 'markets', label: 'Markets', onClick: () => setActiveTab('markets') },
    {
      id: 'watchlist',
      label: `Watchlist (${watchlist.length})`,
      onClick: () => setActiveTab('watchlist'),
    },
    {
      id: 'portfolio',
      label: holdings.length > 0 ? `Portfolio (${holdings.length})` : 'Portfolio',
      onClick: () => setActiveTab('portfolio'),
    },
    {
      id: 'about',
      label: 'About Project',
      onClick: () => setIsAboutOpen(true),
    },
  ];

  return (
    <header className="border-b border-slate-200 dark:border-obsidian-700/80 bg-white/95 dark:bg-obsidian-950/95 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab('markets')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
        >
          QuantPulse
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`relative py-4 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded ${
                  isActive
                    ? 'text-slate-900 dark:text-emerald-400 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 bg-emerald-500" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => openHoldingModal(null, null)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-obsidian-950"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Holding</span>
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-4 px-4 pb-2 overflow-x-auto text-xs font-medium border-t border-slate-100 dark:border-obsidian-800/60"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-emerald-500 text-slate-900 dark:text-emerald-400 font-semibold'
                  : 'border-transparent text-slate-500 dark:text-slate-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
