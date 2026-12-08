import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { FX_RATES_FROM_USD } from '../data/fallbackMarketData';
import { useTerminal } from '../context/TerminalContext';
import { formatPrice } from '../services/coingecko';

export default function HoldingModal() {
  const {
    isHoldingModalOpen,
    closeHoldingModal,
    editingHolding,
    prefilledCoinId,
    coins,
    coinsById,
    currency,
    addOrUpdateHolding,
    setActiveTab,
  } = useTerminal();

  const [coinSearch, setCoinSearch] = useState('');
  const [selectedCoinId, setSelectedCoinId] = useState('bitcoin');
  const [quantity, setQuantity] = useState('');
  const [avgPrice, setAvgPrice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isHoldingModalOpen) return;
    const fx = FX_RATES_FROM_USD[currency] || 1;
    if (editingHolding) {
      setSelectedCoinId(editingHolding.coinId);
      setQuantity(String(editingHolding.quantity));
      setAvgPrice(
        editingHolding.avgBuyPriceUsd > 0
          ? String(Number((editingHolding.avgBuyPriceUsd * fx).toFixed(4)))
          : ''
      );
    } else {
      const targetId = prefilledCoinId || 'bitcoin';
      setSelectedCoinId(targetId);
      setQuantity('');
      const targetCoin = coinsById.get(targetId);
      setAvgPrice(targetCoin ? String(Number(targetCoin.current_price.toPrecision(6))) : '');
    }
    setCoinSearch('');
    setError('');
  }, [isHoldingModalOpen, editingHolding, prefilledCoinId, coinsById, currency]);

  const filteredCoins = useMemo(() => {
    const q = coinSearch.trim().toLowerCase();
    if (!q) return coins.slice(0, 60);
    return coins.filter(
      (c) => c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q)
    );
  }, [coins, coinSearch]);

  if (!isHoldingModalOpen) return null;

  const selectedCoin = coinsById.get(selectedCoinId) || coins[0];
  const parsedQty = parseFloat(quantity);
  const estimatedValue =
    !Number.isNaN(parsedQty) && parsedQty > 0 && selectedCoin
      ? parsedQty * selectedCoin.current_price
      : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Number.isNaN(parsedQty) || parsedQty <= 0) {
      setError('Enter a positive quantity greater than zero.');
      return;
    }
    const parsedAvg = avgPrice.trim() ? parseFloat(avgPrice) : selectedCoin?.current_price || 0;
    if (avgPrice.trim() && (Number.isNaN(parsedAvg) || parsedAvg < 0)) {
      setError('Average buy price must be zero or positive.');
      return;
    }

    addOrUpdateHolding({
      id: editingHolding?.id || null,
      coinId: selectedCoinId,
      quantity: parsedQty,
      avgBuyPriceInCurrency: parsedAvg,
    });
    closeHoldingModal();
    setActiveTab('portfolio');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[2px]"
      onClick={closeHoldingModal}
      role="dialog"
      aria-modal="true"
      aria-label={editingHolding ? 'Edit portfolio holding' : 'Add portfolio holding'}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-950 p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-obsidian-800">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
            {editingHolding ? 'Edit Portfolio Position' : 'Add Portfolio Holding'}
          </h2>
          <button
            type="button"
            onClick={closeHoldingModal}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {!editingHolding && (
            <div>
              <label
                htmlFor="holding-coin-filter"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                Filter Asset List
              </label>
              <input
                id="holding-coin-filter"
                type="text"
                value={coinSearch}
                onChange={(e) => setCoinSearch(e.target.value)}
                placeholder="Type coin name or symbol..."
                className="w-full h-9 px-3 text-sm rounded-lg border border-slate-200 dark:border-obsidian-700 bg-slate-50 dark:bg-obsidian-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="holding-coin-select"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
            >
              Cryptocurrency
            </label>
            <select
              id="holding-coin-select"
              value={selectedCoinId}
              disabled={Boolean(editingHolding)}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedCoinId(nextId);
                const nextCoin = coinsById.get(nextId);
                if (nextCoin) {
                  setAvgPrice(String(Number(nextCoin.current_price.toPrecision(6))));
                }
              }}
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 disabled:opacity-60"
            >
              {filteredCoins.map((coin) => (
                <option key={coin.id} value={coin.id}>
                  #{coin.market_cap_rank ?? '—'} {coin.name} ({coin.symbol.toUpperCase()}) —{' '}
                  {formatPrice(coin.current_price, currency)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="holding-quantity"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                Quantity
              </label>
              <input
                id="holding-quantity"
                type="number"
                step="any"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g. 0.5"
                required
                className="w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>

            <div>
              <label
                htmlFor="holding-avg-price"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1"
              >
                Avg Entry ({currency.toUpperCase()})
              </label>
              <input
                id="holding-avg-price"
                type="number"
                step="any"
                min="0"
                value={avgPrice}
                onChange={(e) => setAvgPrice(e.target.value)}
                placeholder="Optional"
                className="w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-obsidian-800 bg-slate-50 dark:bg-obsidian-900 px-3.5 py-2.5 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Current Position Value</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
              {formatPrice(estimatedValue, currency)}
            </span>
          </div>

          {error && (
            <p className="text-xs text-rose-500 font-medium" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={closeHoldingModal}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-obsidian-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-obsidian-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
            >
              {editingHolding ? 'Save Changes' : 'Save Holding'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
