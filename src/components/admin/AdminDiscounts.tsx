import React, { useState } from 'react';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import { Discount } from '../../types';
import { useEscapeKey } from '../../utils/useEscapeKey';

interface AdminDiscountsProps {
  discounts: Discount[];
  onSaveDiscount: (discount: Discount) => void;
  onDeleteDiscount: (id: string) => void;
}

export const AdminDiscounts: React.FC<AdminDiscountsProps> = ({
  discounts,
  onSaveDiscount,
  onDeleteDiscount
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentDiscount, setCurrentDiscount] = useState<Discount | null>(null);

  useEscapeKey(isEditing, () => setIsEditing(false));

  const handleStartCreate = () => {
    const newD: Discount = {
      id: 'disc-' + Date.now(),
      code: '',
      type: 'percentage',
      value: 10,
      minOrderAmount: 2000,
      active: true,
      usageCount: 0,
      description: ''
    };
    setCurrentDiscount(newD);
    setIsEditing(true);
  };

  const handleStartEdit = (d: Discount) => {
    setCurrentDiscount({ ...d });
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDiscount || !currentDiscount.code.trim()) return;
    onSaveDiscount({
      ...currentDiscount,
      code: currentDiscount.code.toUpperCase().trim()
    });
    setIsEditing(false);
    setCurrentDiscount(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1C3F30]">
            Promotional Coupons &amp; Vouchers
          </h2>
          <p className="text-xs text-[#7A8074]">
            Manage client incentives, minimum cart thresholds, and monitor campaign redemptions
          </p>
        </div>

        <button
          onClick={handleStartCreate}
          className="px-4 py-2.5 bg-[#1C3F30] hover:bg-[#142C22] text-[#FBF9F5] text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Create Coupon Code</span>
        </button>
      </div>

      {/* Discounts Table */}
      <div className="bg-white rounded-xl border border-[#EAE6DF] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAE6DF] bg-[#FBF9F5] text-[#7A8074] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Coupon Code</th>
                <th className="py-3 px-4">Type &amp; Value</th>
                <th className="py-3 px-4">Min. Order (NPR)</th>
                <th className="py-3 px-4">Redemption Count</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1EA]">
              {discounts.map((disc) => (
                <tr key={disc.id} className="hover:bg-[#FBF9F5] transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-[#1C3F30]">
                    {disc.code}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#1C1E1B]">
                    {disc.type === 'percentage' ? `${disc.value}% OFF` : `Rs. ${disc.value} OFF`}
                  </td>
                  <td className="py-3 px-4 tabular-nums text-[#52574E]">
                    Rs. {disc.minOrderAmount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[#1C3F30]">
                    {disc.usageCount || 0} times
                  </td>
                  <td className="py-3 px-4 text-[#52574E] max-w-xs truncate">
                    {disc.description || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => {
                        onSaveDiscount({ ...disc, active: !disc.active });
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                        disc.active 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {disc.active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleStartEdit(disc)}
                      className="p-1.5 text-[#52574E] hover:text-[#1C3F30] rounded-md hover:bg-[#F4F1EA]"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete coupon ${disc.code}?`)) {
                          onDeleteDiscount(disc.id);
                        }
                      }}
                      className="p-1.5 text-[#9BA195] hover:text-red-600 rounded-md hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Create Modal */}
      {isEditing && currentDiscount && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsEditing(false)}
        >
          <div 
            className="bg-[#FBF9F5] w-full max-w-md rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-medium text-[#1C3F30]">
                {currentDiscount.code ? `Edit Coupon: ${currentDiscount.code}` : 'New Promotional Coupon'}
              </h3>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1 rounded-lg text-[#7A8074] hover:text-[#1C1E1B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#52574E] mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. HIMAL10"
                  value={currentDiscount.code}
                  onChange={(e) => setCurrentDiscount({ ...currentDiscount, code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 bg-white border border-[#EAE6DF] rounded-lg font-mono uppercase focus:outline-none focus:border-[#1C3F30]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#52574E] mb-1">
                    Discount Type
                  </label>
                  <select
                    value={currentDiscount.type}
                    onChange={(e) => setCurrentDiscount({ ...currentDiscount, type: e.target.value as any })}
                    className="w-full px-3 py-2 bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed NPR (Rs.)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#52574E] mb-1">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={currentDiscount.value}
                    onChange={(e) => setCurrentDiscount({ ...currentDiscount, value: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-white border border-[#EAE6DF] rounded-lg font-mono focus:outline-none focus:border-[#1C3F30]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#52574E] mb-1">
                  Minimum Order Threshold (NPR)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={currentDiscount.minOrderAmount}
                  onChange={(e) => setCurrentDiscount({ ...currentDiscount, minOrderAmount: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-white border border-[#EAE6DF] rounded-lg font-mono focus:outline-none focus:border-[#1C3F30]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#52574E] mb-1">
                  Campaign Description
                </label>
                <input
                  type="text"
                  placeholder="e.g. 10% off for all Himalayan resins"
                  value={currentDiscount.description}
                  onChange={(e) => setCurrentDiscount({ ...currentDiscount, description: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={currentDiscount.active}
                  onChange={(e) => setCurrentDiscount({ ...currentDiscount, active: e.target.checked })}
                  className="rounded text-[#1C3F30]"
                />
                <label htmlFor="activeCheck" className="font-medium text-[#1C1E1B] cursor-pointer">
                  Enable and activate immediately for checkout
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-[#EAE6DF]">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 font-medium text-[#52574E]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold text-[#FBF9F5] bg-[#1C3F30] hover:bg-[#142C22] rounded-lg transition-colors"
                >
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
