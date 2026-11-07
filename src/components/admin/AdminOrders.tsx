import React, { useState } from 'react';
import { 
  Search, 
  Eye, 
  Printer, 
  CheckCircle2, 
  Clock, 
  Truck, 
  XCircle, 
  X,
  Filter,
  DollarSign
} from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { DEFAULT_PRODUCT_IMAGE, resolveImageUrl } from '../../services/images';

interface AdminOrdersProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
}

const STATUS_FILTERS: (OrderStatus | 'All')[] = [
  'All',
  'Pending',
  'Confirmed',
  'Processing',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

export const AdminOrders: React.FC<AdminOrdersProps> = ({
  orders,
  onUpdateOrderStatus
}) => {
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | 'All'>('All');
  const [search, setSearch] = useState('');
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [statusNote, setStatusNote] = useState('');

  const filteredOrders = orders.filter(o => {
    const matchStatus = selectedStatus === 'All' || o.status === selectedStatus;
    const matchSearch = search === '' || 
      o.id.toLowerCase().includes(search.toLowerCase()) || 
      o.customer.name.toLowerCase().includes(search.toLowerCase()) || 
      o.customer.phone.includes(search);
    return matchStatus && matchSearch;
  });

  const handleUpdateStatus = (newStatus: OrderStatus) => {
    if (!activeOrder) return;
    onUpdateOrderStatus(activeOrder.id, newStatus, statusNote || undefined);
    // Refresh modal state
    setActiveOrder({
      ...activeOrder,
      status: newStatus,
      timeline: [
        ...activeOrder.timeline,
        {
          status: newStatus,
          timestamp: new Date().toISOString(),
          note: statusNote || `Status updated to ${newStatus} by dispensary admin.`
        }
      ]
    });
    setStatusNote('');
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1C3F30]">
            Dispensary Orders Management
          </h2>
          <p className="text-xs text-[#7A8074]">
            Process customer orders, verify payments, and trigger delivery updates
          </p>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="bg-white p-4 rounded-xl border border-[#EAE6DF] flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-1">
          {STATUS_FILTERS.map(st => {
            const count = st === 'All' ? orders.length : orders.filter(o => o.status === st).length;
            return (
              <button
                key={st}
                onClick={() => setSelectedStatus(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                  selectedStatus === st
                    ? 'bg-[#1C3F30] text-white'
                    : 'text-[#6B7065] hover:bg-[#F4F1EA]'
                }`}
              >
                <span>{st}</span>
                <span className={`text-[10px] tabular-nums font-mono px-1.5 py-0.2 rounded-full ${
                  selectedStatus === st ? 'bg-white/20 text-white' : 'bg-[#EAE6DF] text-[#52574E]'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#7A8074] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Order ID, Client, Phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-[#EAE6DF] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAE6DF] bg-[#FBF9F5] text-[#7A8074] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Order ID &amp; Date</th>
                <th className="py-3 px-4">Customer &amp; Location</th>
                <th className="py-3 px-4">Items Manifest</th>
                <th className="py-3 px-4">Pay Method</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1EA]">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#7A8074]">
                    No orders found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FBF9F5] transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-[#1C3F30] block">
                        {order.id}
                      </span>
                      <span className="text-[11px] text-[#7A8074]">
                        {new Date(order.date).toLocaleDateString()} · {new Date(order.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#1C1E1B]">{order.customer.name}</div>
                      <div className="text-[11px] text-[#52574E]">{order.customer.phone}</div>
                      <div className="text-[11px] text-[#7A8074] truncate max-w-[12rem]">{order.customer.city}, {order.customer.address}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-[#1C1E1B] block">
                        {order.items.length} product(s)
                      </span>
                      <span className="text-[11px] text-[#7A8074] line-clamp-1 max-w-[10rem]">
                        {order.items.map(i => `${i.quantity}x ${i.productName}`).join(', ')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="capitalize text-[#52574E] block">
                        {order.paymentMethod.replace(/_/g, ' ')}
                      </span>
                      <span className={`text-[10px] font-semibold uppercase ${
                        order.paymentStatus === 'paid' ? 'text-emerald-700' : 'text-amber-700'
                      }`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#1C1E1B] tabular-nums">
                      Rs. {order.totalAmount.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider ${
                        order.status === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : order.status === 'Cancelled'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setActiveOrder(order)}
                        className="px-3 py-1.5 bg-[#1C3F30]/10 hover:bg-[#1C3F30] text-[#1C3F30] hover:text-white rounded-lg transition-colors font-medium flex items-center gap-1.5 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail & Status Transition Modal */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="bg-[#FBF9F5] w-full max-w-3xl rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden my-6 transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-white border-b border-[#EAE6DF] flex items-center justify-between">
              <div>
                <span className="font-mono font-bold text-lg text-[#1C3F30]">{activeOrder.id}</span>
                <span className="text-xs text-[#7A8074] ml-2">
                  Placed {new Date(activeOrder.date).toLocaleString()}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="p-1.5 text-[#52574E] hover:text-[#1C3F30] rounded-lg hover:bg-[#F4F1EA] transition-colors"
                  title="Print Packing Slip"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveOrder(null)}
                  className="p-1.5 text-[#7A8074] hover:text-[#1C1E1B] rounded-lg hover:bg-[#F4F1EA]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
              
              {/* Status Transition Control Bar */}
              <div className="p-4 bg-white rounded-xl border border-[#EAE6DF] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8074]">
                    Update Status (Current: {activeOrder.status})
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(['Pending', 'Confirmed', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'] as OrderStatus[]).map(status => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => handleUpdateStatus(status)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                        activeOrder.status === status
                          ? 'bg-[#1C3F30] text-white shadow-xs'
                          : 'bg-[#F4F1EA] hover:bg-[#EAE6DF] text-[#1C1E1B]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <div className="pt-2">
                  <input
                    type="text"
                    placeholder="Optional transition note (e.g. Carrier tracking code, Rider assigned)..."
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FBF9F5] border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
                  />
                </div>
              </div>

              {/* Customer and Delivery info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-white rounded-xl border border-[#EAE6DF] space-y-1">
                  <span className="font-semibold text-[#1C3F30] block uppercase tracking-wider text-[10px]">
                    Customer &amp; Contact
                  </span>
                  <p className="font-medium text-[#1C1E1B] text-sm">{activeOrder.customer.name}</p>
                  <p className="text-[#52574E]">Phone: {activeOrder.customer.phone}</p>
                  <p className="text-[#52574E]">Email: {activeOrder.customer.email || 'None provided'}</p>
                </div>

                <div className="p-4 bg-white rounded-xl border border-[#EAE6DF] space-y-1">
                  <span className="font-semibold text-[#1C3F30] block uppercase tracking-wider text-[10px]">
                    Shipping Destination
                  </span>
                  <p className="font-medium text-[#1C1E1B]">{activeOrder.customer.city}</p>
                  <p className="text-[#52574E]">{activeOrder.customer.address}</p>
                  {activeOrder.customer.notes && (
                    <p className="text-[#7A8074] italic">Instructions: {activeOrder.customer.notes}</p>
                  )}
                </div>
              </div>

              {/* Ordered Items Manifest */}
              <div className="p-4 bg-white rounded-xl border border-[#EAE6DF] space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8074] block">
                  Items Manifest
                </span>
                <div className="divide-y divide-[#EAE6DF] text-xs">
                  {activeOrder.items.map((it, idx) => (
                    <div key={idx} className="py-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(it.image)}
                          alt={it.productName}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = resolveImageUrl(DEFAULT_PRODUCT_IMAGE);
                          }}
                          className="w-10 h-10 rounded-lg object-cover bg-[#F7F5F0] border border-[#EAE6DF]"
                        />
                        <div>
                          <span className="font-medium text-[#1C1E1B] block">{it.productName}</span>
                          <span className="text-[11px] text-[#7A8074]">{it.variantName} · Qty: {it.quantity}</span>
                        </div>
                      </div>
                      <span className="font-semibold text-[#1C1E1B] tabular-nums">
                        Rs. {it.totalPrice.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Financial Summary */}
                <div className="pt-3 border-t border-[#EAE6DF] space-y-1 text-xs text-[#52574E]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="tabular-nums">Rs. {activeOrder.subtotal.toLocaleString()}</span>
                  </div>
                  {activeOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-[#1C3F30]">
                      <span>Discount ({activeOrder.discountCode})</span>
                      <span className="tabular-nums">- Rs. {activeOrder.discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="tabular-nums">
                      {activeOrder.shippingFee === 0 ? 'Complimentary' : `Rs. ${activeOrder.shippingFee}`}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-sm text-[#1C1E1B] pt-1 border-t border-[#F4F1EA]">
                    <span>Total Amount</span>
                    <span className="tabular-nums">Rs. {activeOrder.totalAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Status Timeline History */}
              <div className="p-4 bg-white rounded-xl border border-[#EAE6DF] space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8074] block">
                  Fulfillment Timeline
                </span>
                <div className="space-y-2 text-xs">
                  {activeOrder.timeline.map((evt, idx) => (
                    <div key={idx} className="flex items-start gap-2 border-l-2 border-[#1C3F30] pl-3 py-1">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#1C3F30]">{evt.status}</span>
                          <span className="text-[11px] text-[#7A8074] font-mono">
                            {new Date(evt.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[#52574E] text-[11px] mt-0.5">{evt.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
