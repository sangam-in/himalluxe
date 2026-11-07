import React from 'react';
import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  ShoppingBag, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  Users,
  Eye,
  Plus
} from 'lucide-react';
import { Product, Order, Customer, NotificationLog, OrderStatus } from '../../types';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  customers: Customer[];
  notifications: NotificationLog[];
  onNavigateTab: (tab: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onOpenProductModal: (product?: Product) => void;
  onMarkNotificationRead: (id: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  orders,
  customers,
  notifications,
  onNavigateTab,
  onUpdateOrderStatus,
  onOpenProductModal,
  onMarkNotificationRead
}) => {
  const totalRevenue = orders
    .filter(o => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const activeProducts = products.filter(p => p.status === 'active');
  const lowStockProducts = products.filter(p => p.stock <= p.lowStockThreshold);
  const pendingOrders = orders.filter(o => o.status === 'Pending');

  return (
    <div className="space-y-8">
      {/* Top Banner if low stock exists */}
      {lowStockProducts.length > 0 && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between text-xs text-amber-900">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <strong className="block font-semibold">
                Low Inventory Notice: {lowStockProducts.length} item(s) below safety threshold
              </strong>
              <span>
                {lowStockProducts.map(p => `${p.name} (${p.stock} left)`).join(' · ')}
              </span>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('inventory')}
            className="px-3 py-1.5 bg-amber-200 hover:bg-amber-300 text-amber-950 font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            Adjust Stock
          </button>
        </div>
      )}

      {/* KPI Stats Cards - Single Elevation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="p-5 bg-white rounded-xl border border-[#EAE6DF] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs text-[#7A8074]">
            <span>Total Gross Revenue</span>
            <TrendingUp className="w-4 h-4 text-[#1C3F30]" />
          </div>
          <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C3F30] tabular-nums">
            Rs. {totalRevenue.toLocaleString()}
          </div>
          <span className="text-[11px] text-[#7A8074]">From {orders.length} registered orders</span>
        </div>

        {/* KPI 2 */}
        <div className="p-5 bg-white rounded-xl border border-[#EAE6DF] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs text-[#7A8074]">
            <span>Active Orders</span>
            <ShoppingBag className="w-4 h-4 text-[#1C3F30]" />
          </div>
          <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1E1B] tabular-nums">
            {orders.length}
          </div>
          <div className="text-[11px] text-[#7A8074] flex items-center gap-1.5">
            <span className="text-[#C89B53] font-semibold tabular-nums">{pendingOrders.length} pending dispatch</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="p-5 bg-white rounded-xl border border-[#EAE6DF] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs text-[#7A8074]">
            <span>Botanical SKUs</span>
            <Package className="w-4 h-4 text-[#1C3F30]" />
          </div>
          <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1E1B] tabular-nums">
            {activeProducts.length}
          </div>
          <span className="text-[11px] text-[#7A8074]">In active online catalog</span>
        </div>

        {/* KPI 4 */}
        <div className="p-5 bg-white rounded-xl border border-[#EAE6DF] shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs text-[#7A8074]">
            <span>Customer Network</span>
            <Users className="w-4 h-4 text-[#1C3F30]" />
          </div>
          <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1E1B] tabular-nums">
            {customers.length}
          </div>
          <span className="text-[11px] text-[#7A8074]">Direct clientele profiles</span>
        </div>
      </div>

      {/* Main Grid: Recent Orders & Dispensary Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Recent Orders (8 cols) */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-[#EAE6DF] shadow-2xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif text-xl font-medium text-[#1C3F30]">
                Recent Client Orders
              </h3>
              <p className="text-xs text-[#7A8074]">Latest incoming dispensary transactions</p>
            </div>

            <button
              onClick={() => onNavigateTab('orders')}
              className="text-xs font-semibold text-[#1C3F30] hover:underline flex items-center gap-1"
            >
              <span>View All ({orders.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EAE6DF] text-[#7A8074] uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Order ID</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Total</th>
                  <th className="py-2.5 px-3">Payment</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Quick Transition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F1EA]">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-[#FBF9F5] transition-colors">
                    <td className="py-3 px-3 font-mono font-medium text-[#1C3F30]">
                      {order.id}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-[#1C1E1B]">{order.customer.name}</div>
                      <div className="text-[11px] text-[#7A8074]">{order.customer.city}</div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-[#1C1E1B] tabular-nums">
                      Rs. {order.totalAmount.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 capitalize text-[#52574E]">
                      {order.paymentMethod.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider ${
                        order.status === 'Delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : order.status === 'Cancelled'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-900'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <select
                        value={order.status}
                        onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="text-xs bg-[#FBF9F5] border border-[#EAE6DF] rounded-md px-2 py-1 text-[#1C3F30] font-medium focus:outline-none focus:border-[#1C3F30]"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Processing">Processing</option>
                        <option value="Out for Delivery">Out for Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Notifications & Quick Actions (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Quick Actions Card */}
          <div className="bg-white rounded-xl border border-[#EAE6DF] shadow-2xs p-5 space-y-3">
            <h4 className="font-serif text-lg font-medium text-[#1C3F30]">
              Dispensary Actions
            </h4>
            <div className="grid grid-cols-1 gap-2 text-xs">
              <button
                onClick={() => onOpenProductModal()}
                className="w-full py-2.5 px-3 bg-[#1C3F30] hover:bg-[#142C22] text-[#FBF9F5] rounded-lg transition-colors flex items-center justify-between font-semibold"
              >
                <span>Add New Himalayan Botanical</span>
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigateTab('inventory')}
                className="w-full py-2 px-3 border border-[#EAE6DF] hover:border-[#1C3F30] rounded-lg transition-colors flex items-center justify-between text-[#1C1E1B]"
              >
                <span>Manage Stock &amp; Batches</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#7A8074]" />
              </button>
              <button
                onClick={() => onNavigateTab('discounts')}
                className="w-full py-2 px-3 border border-[#EAE6DF] hover:border-[#1C3F30] rounded-lg transition-colors flex items-center justify-between text-[#1C1E1B]"
              >
                <span>Promotional Coupons</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#7A8074]" />
              </button>
            </div>
          </div>

          {/* Activity / Notification Feed */}
          <div className="bg-white rounded-xl border border-[#EAE6DF] shadow-2xs p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-serif text-lg font-medium text-[#1C3F30]">
                Activity Log
              </h4>
              <button
                onClick={() => onNavigateTab('settings')}
                className="text-[11px] text-[#7A8074] hover:text-[#1C3F30] underline"
              >
                History
              </button>
            </div>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {notifications.slice(0, 5).map((notif) => (
                <div
                  key={notif.id}
                  className={`p-3 rounded-lg border text-xs space-y-1 transition-colors ${
                    notif.read ? 'bg-[#FBF9F5] border-[#EAE6DF]' : 'bg-amber-50/50 border-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#1C3F30]">{notif.title}</span>
                    {!notif.read && (
                      <button
                        onClick={() => onMarkNotificationRead(notif.id)}
                        className="text-[10px] text-amber-800 underline"
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                  <p className="text-[#52574E] text-[11px] leading-relaxed">{notif.message}</p>
                  <span className="text-[10px] text-[#7A8074] font-mono block">
                    {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
