import React, { useState, useEffect } from 'react';
import { X, Search, CheckCircle2, Clock, Truck, Package, XCircle, ArrowRight } from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { getOrders, getOrderById } from '../services/store';

interface OrderTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialOrderId?: string;
}

const STATUS_STEPS: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Out for Delivery',
  'Delivered'
];

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  isOpen,
  onClose,
  initialOrderId
}) => {
  if (!isOpen) return null;

  const [query, setQuery] = useState(initialOrderId || '');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (initialOrderId) {
      const found = getOrderById(initialOrderId);
      if (found) {
        setSelectedOrder(found);
      }
    }
  }, [initialOrderId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!query.trim()) return;

    const trimmed = query.trim().toLowerCase();
    const orders = getOrders();
    // Search by exact or partial ID, or phone number, or email
    const match = orders.find(
      o => o.id.toLowerCase() === trimmed || 
           o.customer.phone.replace(/[\s\+\-]/g, '').includes(trimmed.replace(/[\s\+\-]/g, '')) ||
           o.customer.email.toLowerCase() === trimmed
    );

    if (match) {
      setSelectedOrder(match);
    } else {
      setSelectedOrder(null);
      setErrorMessage(`No order found matching "${query}". Please check your order ID or phone number.`);
    }
  };

  const getStepState = (step: OrderStatus, currentStatus: OrderStatus) => {
    if (currentStatus === 'Cancelled') {
      return 'cancelled';
    }
    const currentIndex = STATUS_STEPS.indexOf(currentStatus);
    const stepIndex = STATUS_STEPS.indexOf(step);

    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'upcoming';
  };

  // Sample order IDs for convenience
  const sampleOrders = getOrders().slice(0, 3);

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div 
        className="bg-[#FBF9F5] w-full max-w-3xl rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden my-6 transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE6DF] bg-white">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-[#1C3F30]" />
              <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1C3F30]">
                Track Your Himalayan Order
              </h2>
            </div>
            <p className="text-[11px] text-[#7A8074]">
              No login required. Track instantly with your contact phone number or Order Reference ID.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#52574E] hover:text-[#1C1E1B] hover:bg-[#F4F1EA] transition-colors"
            aria-label="Close tracker"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Search Form */}
          <form onSubmit={handleSearch} className="space-y-2">
            <label className="block text-xs font-semibold text-[#52574E]">
              Enter Order ID or Customer Phone Number
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#7A8074] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. HL-2026-9812 or 9841234567"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-white border border-[#EAE6DF] rounded-xl focus:outline-none focus:border-[#1C3F30]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold text-[#FBF9F5] bg-[#1C3F30] hover:bg-[#142C22] rounded-xl transition-colors whitespace-nowrap"
              >
                Track Status
              </button>
            </div>

            {/* Quick Demo Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#7A8074]">
              <span>Demo Lookups:</span>
              {sampleOrders.map(sample => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setQuery(sample.id);
                    setSelectedOrder(sample);
                    setErrorMessage(null);
                  }}
                  className="font-mono text-[11px] px-2 py-0.5 rounded bg-white border border-[#EAE6DF] hover:border-[#1C3F30] text-[#1C3F30] transition-colors"
                >
                  {sample.id} ({sample.status})
                </button>
              ))}
            </div>
          </form>

          {errorMessage && (
            <div className="p-4 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              {errorMessage}
            </div>
          )}

          {/* Active Order Details View */}
          {selectedOrder && (
            <div className="space-y-6 pt-2">
              
              {/* Status Header */}
              <div className="p-5 bg-white rounded-xl border border-[#EAE6DF] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-base text-[#1C3F30]">{selectedOrder.id}</span>
                    <span className="text-xs text-[#7A8074]">· Placed {new Date(selectedOrder.date).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-[#52574E] mt-1">
                    Recipient: <strong className="text-[#1C1E1B]">{selectedOrder.customer.name}</strong> ({selectedOrder.customer.city})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 text-xs font-semibold rounded-lg uppercase tracking-wider ${
                    selectedOrder.status === 'Delivered'
                      ? 'bg-emerald-100 text-emerald-800'
                      : selectedOrder.status === 'Cancelled'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}>
                    {selectedOrder.status}
                  </span>
                </div>
              </div>

              {/* Progress Stepper Timeline */}
              {selectedOrder.status === 'Cancelled' ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-xs text-red-800">
                  <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <div>
                    <strong className="block">Order Was Cancelled</strong>
                    <span>This order has been voided. Any pending payment has been scheduled for reverse or COD release.</span>
                  </div>
                </div>
              ) : (
                <div className="p-5 bg-white rounded-xl border border-[#EAE6DF]">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8074] block mb-4">
                    Fulfillment Milestones
                  </span>
                  
                  <div className="relative flex justify-between items-center">
                    {/* Connecting Bar */}
                    <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-[#EAE6DF] -translate-y-1/2 z-0" />
                    
                    {STATUS_STEPS.map((step) => {
                      const state = getStepState(step, selectedOrder.status);
                      return (
                        <div key={step} className="relative z-10 flex flex-col items-center text-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                            state === 'completed'
                              ? 'bg-[#1C3F30] text-white shadow-xs'
                              : state === 'current'
                              ? 'bg-[#C89B53] text-white ring-4 ring-[#C89B53]/20 shadow-xs'
                              : 'bg-white border-2 border-[#D8D2C5] text-[#9BA195]'
                          }`}>
                            {state === 'completed' ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <span>•</span>
                            )}
                          </div>
                          <span className={`text-[11px] mt-2 font-medium max-w-[4.5rem] leading-tight ${
                            state === 'current' ? 'text-[#1C3F30] font-semibold' : 'text-[#7A8074]'
                          }`}>
                            {step}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Detailed Activity Log Timeline */}
              <div className="p-5 bg-white rounded-xl border border-[#EAE6DF] space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8074] block">
                  Status History &amp; Dispatch Log
                </span>

                <div className="space-y-3 text-xs">
                  {selectedOrder.timeline.map((evt, idx) => (
                    <div key={idx} className="flex items-start gap-3 border-l-2 border-[#1C3F30]/30 pl-3 py-0.5">
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-[#1C3F30]">{evt.status}</span>
                          <span className="text-[11px] text-[#7A8074] font-mono">
                            {new Date(evt.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[#52574E] mt-0.5">{evt.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Items in this order */}
              <div className="p-5 bg-white rounded-xl border border-[#EAE6DF] space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8074] block">
                  Order Manifest ({selectedOrder.items.length} items · Rs. {selectedOrder.totalAmount.toLocaleString()})
                </span>

                <div className="divide-y divide-[#EAE6DF] text-xs">
                  {selectedOrder.items.map((it, idx) => (
                    <div key={idx} className="py-2 flex items-center justify-between first:pt-0 last:pb-0">
                      <div>
                        <span className="font-medium text-[#1C1E1B]">{it.productName}</span>
                        <span className="text-[#7A8074] block text-[11px]">{it.variantName} (Qty: {it.quantity})</span>
                      </div>
                      <span className="font-semibold tabular-nums text-[#1C1E1B]">
                        Rs. {it.totalPrice.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};
