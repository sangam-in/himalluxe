import React, { useState } from 'react';
import { Search, Eye, X } from 'lucide-react';
import { Customer, Order } from '../../types';
import { useEscapeKey } from '../../utils/useEscapeKey';

interface AdminCustomersProps {
  customers: Customer[];
  orders: Order[];
}

export const AdminCustomers: React.FC<AdminCustomersProps> = ({ customers, orders }) => {
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  useEscapeKey(Boolean(selectedCustomer), () => setSelectedCustomer(null));

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.city.toLowerCase().includes(search.toLowerCase())
  );

  const customerOrders = selectedCustomer 
    ? orders.filter(o => 
        o.customer.email.toLowerCase() === selectedCustomer.email.toLowerCase() ||
        o.customer.phone === selectedCustomer.phone
      )
    : [];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1C3F30]">
            Customer Directory
          </h2>
          <p className="text-xs text-[#7A8074]">
            Clientele profiles, order counts, lifetime investment and contact details
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#7A8074] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search name, phone, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#EAE6DF] rounded-lg focus:outline-none focus:border-[#1C3F30]"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-xl border border-[#EAE6DF] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAE6DF] bg-[#FBF9F5] text-[#7A8074] uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Client Name</th>
                <th className="py-3 px-4">Phone / Contact</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Total Orders</th>
                <th className="py-3 px-4">Lifetime Spend</th>
                <th className="py-3 px-4">Last Order Date</th>
                <th className="py-3 px-4 text-right">Order History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F1EA]">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#7A8074]">
                    No client profiles found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-[#FBF9F5] transition-colors">
                    <td className="py-3 px-4">
                      <span className="font-medium text-[#1C1E1B] block">{cust.name}</span>
                      <span className="text-[11px] text-[#7A8074]">{cust.email}</span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[#52574E] text-[11px]">
                      {cust.phone}
                    </td>
                    <td className="py-3 px-4 text-[#52574E]">
                      {cust.city}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[#1C3F30] font-semibold">
                      {cust.ordersCount} orders
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#1C1E1B] tabular-nums">
                      Rs. {cust.totalSpent.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-[#7A8074]">
                      {cust.lastOrderDate}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedCustomer(cust)}
                        className="px-3 py-1.5 bg-[#1C3F30]/10 hover:bg-[#1C3F30] text-[#1C3F30] hover:text-white rounded-lg transition-colors font-medium flex items-center gap-1.5 ml-auto text-xs"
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

      {/* Customer Detail Drawer */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedCustomer(null)}
        >
          <div 
            className="bg-[#FBF9F5] w-full max-w-2xl rounded-2xl border border-[#EAE6DF] shadow-2xl overflow-hidden p-6 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAE6DF] pb-4">
              <div>
                <h3 className="font-serif text-2xl font-medium text-[#1C3F30]">
                  {selectedCustomer.name}
                </h3>
                <span className="text-xs text-[#7A8074]">Client since {selectedCustomer.firstOrderDate}</span>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-1 rounded-lg text-[#7A8074] hover:text-[#1C1E1B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Info */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 bg-white rounded-xl border border-[#EAE6DF] space-y-1">
                <span className="text-[#7A8074] block">Phone Number</span>
                <span className="font-mono font-medium text-[#1C1E1B]">{selectedCustomer.phone}</span>
              </div>
              <div className="p-3.5 bg-white rounded-xl border border-[#EAE6DF] space-y-1">
                <span className="text-[#7A8074] block">Email</span>
                <span className="font-medium text-[#1C1E1B] truncate block">{selectedCustomer.email}</span>
              </div>
              <div className="p-3.5 bg-white rounded-xl border border-[#EAE6DF] space-y-1 col-span-2">
                <span className="text-[#7A8074] block">Registered Delivery Address</span>
                <span className="font-medium text-[#1C1E1B]">{selectedCustomer.address}, {selectedCustomer.city}</span>
              </div>
            </div>

            {/* Orders by this Customer */}
            <div className="space-y-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7A8074] block">
                Order History ({customerOrders.length} orders)
              </span>

              <div className="divide-y divide-[#EAE6DF] bg-white rounded-xl border border-[#EAE6DF] overflow-hidden text-xs max-h-60 overflow-y-auto">
                {customerOrders.length === 0 ? (
                  <div className="p-4 text-center text-[#7A8074]">No orders logged for this client yet.</div>
                ) : (
                  customerOrders.map(order => (
                    <div key={order.id} className="p-3 flex items-center justify-between">
                      <div>
                        <span className="font-mono font-bold text-[#1C3F30]">{order.id}</span>
                        <span className="text-[#7A8074] block text-[11px]">
                          {new Date(order.date).toLocaleDateString()} · {order.items.length} product(s)
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-semibold tabular-nums text-[#1C1E1B] block">
                          Rs. {order.totalAmount.toLocaleString()}
                        </span>
                        <span className={`text-[10px] font-semibold uppercase ${
                          order.status === 'Delivered' ? 'text-emerald-700' : 'text-amber-700'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
