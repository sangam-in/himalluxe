import React, { useState } from 'react';
import { 
  AlertTriangle, 
  History, 
  Search, 
  X,
  Database
} from 'lucide-react';
import { Product, StockAdjustmentLog } from '../../types';
import { useEscapeKey } from '../../utils/useEscapeKey';

interface AdminInventoryProps {
  products: Product[];
  stockLogs: StockAdjustmentLog[];
  onAdjustStock: (productId: string, delta: number, reason: StockAdjustmentLog['reason'], note?: string) => void;
  onUpdateThreshold: (productId: string, threshold: number) => void;
}

export const AdminInventory: React.FC<AdminInventoryProps> = ({
  products,
  stockLogs,
  onAdjustStock,
  onUpdateThreshold
}) => {
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);
  const [search, setSearch] = useState('');
  
  // Adjustment Modal
  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);
  const [adjustDelta, setAdjustDelta] = useState<number>(10);
  const [adjustReason, setAdjustReason] = useState<StockAdjustmentLog['reason']>('Restock');
  const [adjustNote, setAdjustNote] = useState('');

  useEscapeKey(Boolean(adjustTarget), () => setAdjustTarget(null));

  const filteredProducts = products.filter(p => {
    const isLow = p.stock <= p.lowStockThreshold;
    const matchLow = filterLowStockOnly ? isLow : true;
    const matchSearch = search === '' || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase());
    return matchLow && matchSearch;
  });

  const handlePerformAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    onAdjustStock(adjustTarget.id, adjustDelta, adjustReason, adjustNote);
    setAdjustTarget(null);
    setAdjustNote('');
  };

  return (
    <div className="space-y-8">
      {/* Top Banner & Stats */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1C3F30]">
            Inventory &amp; Stock Ledger
          </h2>
          <p className="text-xs text-[#7A8074]">
            Monitor high-altitude harvest reserves, track batch replenishments, and log manual inventory adjustments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            <span>MongoDB Atlas Synced</span>
          </div>

          <button
            onClick={() => setFilterLowStockOnly(!filterLowStockOnly)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
              filterLowStockOnly
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-white border border-[#EAE6DF] text-[#52574E] hover:border-[#1C3F30]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>Show Low-Stock Only</span>
          </button>
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="bg-white rounded-xl border border-[#EAE6DF] shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-[#EAE6DF] flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8074]">
            Botanical Reserves Manifest
          </span>

          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-[#7A8074] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter by SKU or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAE6DF] bg-[#FBF9F5] text-[#7A8074] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Product / SKU</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4">Alert Threshold</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Quick Stock Adjustment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1EA]">
              {filteredProducts.map((p) => {
                const isLow = p.stock <= p.lowStockThreshold;
                return (
                  <tr key={p.id} className="hover:bg-[#FBF9F5] transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#1C1E1B]">{p.name}</div>
                      <span className="font-mono text-[10px] text-[#7A8074]">{p.sku} · {p.category}</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-sm tabular-nums">
                      <span className={isLow ? 'text-red-700' : 'text-[#1C3F30]'}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          value={p.lowStockThreshold}
                          onChange={(e) => {
                            const val = Math.max(1, Math.floor(Number(e.target.value) || 1));
                            onUpdateThreshold(p.id, val);
                          }}
                          className="w-16 px-2 py-1 text-xs border border-[#EAE6DF] rounded bg-[#FBF9F5] font-mono tabular-nums focus:outline-none focus:border-[#1C3F30]"
                        />
                        <span className="text-[10px] text-[#7A8074]">min units</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {p.stock === 0 ? (
                        <span className="text-[11px] font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded">
                          Out of Stock
                        </span>
                      ) : isLow ? (
                        <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded flex items-center gap-1 w-max">
                          <AlertTriangle className="w-3 h-3" /> Low Stock
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                          Optimal
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setAdjustTarget(p);
                          setAdjustDelta(10);
                          setAdjustReason('Restock');
                        }}
                        className="px-2.5 py-1 text-xs font-semibold text-[#1C3F30] bg-[#1C3F30]/10 hover:bg-[#1C3F30]/20 rounded-md transition-colors"
                      >
                        + Restock
                      </button>
                      <button
                        onClick={() => {
                          setAdjustTarget(p);
                          setAdjustDelta(-1);
                          setAdjustReason('Manual Audit');
                        }}
                        className="px-2 py-1 text-xs text-[#52574E] hover:text-black border border-[#EAE6DF] rounded-md transition-colors"
                      >
                        Manual Audit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Trail: Stock Adjustment Logs */}
      <div className="bg-white rounded-xl border border-[#EAE6DF] shadow-2xs p-6 space-y-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#1C3F30]" />
          <h3 className="font-serif text-lg font-medium text-[#1C3F30]">
            Audit History &amp; Batch Movement Log
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAE6DF] text-[#7A8074] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Product</th>
                <th className="py-2.5 px-3">Change Amount</th>
                <th className="py-2.5 px-3">New Balance</th>
                <th className="py-2.5 px-3">Reason</th>
                <th className="py-2.5 px-3">Audit Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1EA]">
              {stockLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#FBF9F5] transition-colors">
                  <td className="py-2.5 px-3 text-[#7A8074] font-mono text-[11px]">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-[#1C1E1B]">
                    {log.productName}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-semibold tabular-nums">
                    <span className={log.changeAmount > 0 ? 'text-emerald-700' : 'text-red-700'}>
                      {log.changeAmount > 0 ? `+${log.changeAmount}` : log.changeAmount} units
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[#52574E] tabular-nums">
                    {log.newStock} units
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-[#F4F1EA] text-[#52574E] text-[11px]">
                      {log.reason}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[#7A8074] text-[11px] italic">
                    {log.note || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      {adjustTarget && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setAdjustTarget(null)}
        >
          <div 
            className="bg-[#FBF9F5] w-full max-w-md rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-medium text-[#1C3F30]">
                Adjust Inventory: {adjustTarget.name}
              </h3>
              <button
                onClick={() => setAdjustTarget(null)}
                className="p-1 rounded-lg text-[#7A8074] hover:text-[#1C1E1B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#52574E]">
              Current stock: <strong className="font-mono text-[#1C3F30]">{adjustTarget.stock} units</strong>
            </p>

            <form onSubmit={handlePerformAdjustment} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#52574E] mb-1">
                  Stock Change Quantity (+ to add, - to deduct)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    required
                    value={adjustDelta}
                    onChange={(e) => setAdjustDelta(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-[#EAE6DF] bg-white rounded-lg focus:outline-none focus:border-[#1C3F30] font-mono text-sm"
                  />
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setAdjustDelta(10)}
                      className="px-2.5 py-1 bg-white border border-[#EAE6DF] rounded hover:border-[#1C3F30]"
                    >
                      +10
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustDelta(25)}
                      className="px-2.5 py-1 bg-white border border-[#EAE6DF] rounded hover:border-[#1C3F30]"
                    >
                      +25
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjustDelta(-1)}
                      className="px-2.5 py-1 bg-white border border-[#EAE6DF] rounded hover:border-[#1C3F30]"
                    >
                      -1
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#52574E] mb-1">
                  Reason for Adjustment *
                </label>
                <select
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value as any)}
                  className="w-full px-3 py-2 border border-[#EAE6DF] bg-white rounded-lg focus:outline-none focus:border-[#1C3F30]"
                >
                  <option value="Restock">Restock / New Himalayan Batch</option>
                  <option value="Manual Audit">Manual Inventory Audit / Count Correction</option>
                  <option value="Damaged / Expired">Damaged / Expired / Jar Breakage</option>
                  <option value="Customer Order">Customer Order Override</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#52574E] mb-1">
                  Audit Notes / Terroir Batch Code
                </label>
                <input
                  type="text"
                  placeholder="e.g. Batch #DL-2026-09 arrived from Dolpo solar unit"
                  value={adjustNote}
                  onChange={(e) => setAdjustNote(e.target.value)}
                  className="w-full px-3 py-2 border border-[#EAE6DF] bg-white rounded-lg focus:outline-none focus:border-[#1C3F30]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#EAE6DF]">
                <button
                  type="button"
                  onClick={() => setAdjustTarget(null)}
                  className="px-4 py-2 font-medium text-[#52574E]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold text-[#FBF9F5] bg-[#1C3F30] hover:bg-[#142C22] rounded-lg transition-colors"
                >
                  Commit Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
