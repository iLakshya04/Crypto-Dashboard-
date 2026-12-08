import React, { useDeferredValue, useMemo, useState } from 'react';
import AboutProjectModal from './components/AboutProjectModal';
import AssetDetailDrawer from './components/AssetDetailDrawer';
import CryptoCard from './components/CryptoCard';
import Footer from './components/Footer';
import HoldingModal from './components/HoldingModal';
import MarketPulseStrip from './components/MarketPulseStrip';
import MarketTable from './components/MarketTable';
import PortfolioView from './components/PortfolioView';
import TopBar from './components/TopBar';
import WorkspaceToolbar from './components/WorkspaceToolbar';
import { TerminalProvider, useTerminal } from './context/TerminalContext';

function TerminalWorkspace() {
  const { activeTab, setActiveTab, viewMode, coins, watchlist } = useTerminal();

  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({
    key: 'market_cap_rank',
    direction: 'asc',
  });
  const [pageSize, setPageSize] = useState(50);

  const deferredSearch = useDeferredValue(searchQuery);

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      const defaultDir = key === 'market_cap_rank' || key === 'name' ? 'asc' : 'desc';
      return { key, direction: defaultDir };
    });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSectorFilter('all');
    setSortConfig({ key: 'market_cap_rank', direction: 'asc' });
  };

  const filteredAndSortedCoins = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    const watchlistSet = activeTab === 'watchlist' ? new Set(watchlist) : null;

    const filtered = coins.filter((coin) => {
      if (watchlistSet && !watchlistSet.has(coin.id)) return false;

      if (query) {
        const matchName = coin.name?.toLowerCase().includes(query);
        const matchSymbol = coin.symbol?.toLowerCase().includes(query);
        if (!matchName && !matchSymbol) return false;
      }

      const sector = (coin.sector || '').toLowerCase();
      switch (sectorFilter) {
        case 'gainers':
          return (coin.price_change_percentage_24h ?? 0) > 0;
        case 'losers':
          return (coin.price_change_percentage_24h ?? 0) < 0;
        case 'layer1':
          return sector.includes('layer 1') || sector.includes('modular l1');
        case 'defi':
          return (
            sector.includes('defi') ||
            sector.includes('liquid staking') ||
            sector.includes('restaking')
          );
        case 'ai':
          return sector.includes('ai');
        case 'layer2':
          return sector.includes('layer 2') || sector.includes('bitcoin l2');
        case 'stablecoin':
          return sector === 'stablecoin';
        default:
          return true;
      }
    });

    const sorted = [...filtered].sort((a, b) => {
      const { key, direction } = sortConfig;
      const mult = direction === 'asc' ? 1 : -1;
      if (key === 'name') {
        return a.name.localeCompare(b.name) * mult;
      }
      const valA = a[key] ?? (direction === 'asc' ? Number.MAX_SAFE_INTEGER : -Number.MAX_SAFE_INTEGER);
      const valB = b[key] ?? (direction === 'asc' ? Number.MAX_SAFE_INTEGER : -Number.MAX_SAFE_INTEGER);
      return (valA - valB) * mult;
    });

    return sorted;
  }, [coins, watchlist, activeTab, deferredSearch, sectorFilter, sortConfig]);

  const cardCoins =
    pageSize === 'all'
      ? filteredAndSortedCoins
      : filteredAndSortedCoins.slice(0, pageSize);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-obsidian-950 dark:text-slate-100 transition-colors duration-150">
      <TopBar />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {activeTab === 'markets' && <MarketPulseStrip />}

        {activeTab === 'watchlist' && (
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                Asset Watchlist
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Tracking {watchlist.length} starred cryptocurrencies · Saved locally in your browser
              </p>
            </div>
          </div>
        )}

        <WorkspaceToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sectorFilter={sectorFilter}
          onSectorFilterChange={setSectorFilter}
          showMarketControls={activeTab !== 'portfolio'}
        />

        {activeTab === 'portfolio' ? (
          <PortfolioView />
        ) : viewMode === 'table' ? (
          <MarketTable
            coins={filteredAndSortedCoins}
            sortConfig={sortConfig}
            onSort={handleSort}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
            onResetFilters={handleResetFilters}
            isWatchlistView={activeTab === 'watchlist'}
          />
        ) : cardCoins.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 p-10 text-center">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {activeTab === 'watchlist' ? 'Your Watchlist is Empty' : 'No Matching Assets Found'}
            </h3>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {activeTab === 'watchlist'
                ? 'Star any cryptocurrency in Markets to monitor its live performance here.'
                : 'Try adjusting your search query or clearing active category filters.'}
            </p>
            <div className="mt-4">
              {activeTab === 'watchlist' ? (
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
                  onClick={handleResetFilters}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {cardCoins.map((coin) => (
                <CryptoCard key={coin.id} coin={coin} />
              ))}
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                Showing {cardCoins.length} of {filteredAndSortedCoins.length} assets
              </span>
              <div className="flex items-center gap-1.5">
                <span>Cards:</span>
                {[25, 50, 'all'].map((size) => (
                  <button
                    key={String(size)}
                    type="button"
                    onClick={() => setPageSize(size)}
                    className={`px-2.5 py-1 rounded font-mono transition-colors ${
                      pageSize === size
                        ? 'bg-emerald-600 text-white dark:bg-emerald-500/20 dark:text-emerald-400'
                        : 'hover:bg-slate-100 dark:hover:bg-obsidian-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {size === 'all' ? `All (${filteredAndSortedCoins.length})` : size}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
      <AssetDetailDrawer />
      <HoldingModal />
      <AboutProjectModal />
    </div>
  );
}

export default function App() {
  return (
    <TerminalProvider>
      <TerminalWorkspace />
    </TerminalProvider>
  );
}
