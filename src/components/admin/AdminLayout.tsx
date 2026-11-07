import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  Boxes, 
  ShoppingBag, 
  Users, 
  Tag, 
  HelpCircle, 
  Settings, 
  LogOut, 
  ArrowLeft,
  ShieldCheck,
  Bell,
  Database,
  Cloud
} from 'lucide-react';
import { 
  Product, 
  Order, 
  Customer, 
  Discount, 
  FAQ, 
  NotificationLog, 
  NotificationSettings, 
  StockAdjustmentLog,
  OrderStatus 
} from '../../types';
import { AdminDashboard } from './AdminDashboard';
import { AdminProducts } from './AdminProducts';
import { AdminInventory } from './AdminInventory';
import { AdminOrders } from './AdminOrders';
import { AdminCustomers } from './AdminCustomers';
import { AdminDiscounts } from './AdminDiscounts';
import { AdminFAQs } from './AdminFAQs';
import { AdminSettings } from './AdminSettings';
import { DatabaseStatusModal } from './DatabaseStatusModal';

interface AdminLayoutProps {
  products: Product[];
  orders: Order[];
  customers: Customer[];
  discounts: Discount[];
  faqs: FAQ[];
  notifications: NotificationLog[];
  settings: NotificationSettings;
  stockLogs: StockAdjustmentLog[];
  onBackToStore: () => void;
  onLogout: () => void;
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  onAdjustStock: (productId: string, delta: number, reason: StockAdjustmentLog['reason'], note?: string) => void;
  onUpdateThreshold: (productId: string, threshold: number) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;
  onSaveDiscount: (discount: Discount) => void;
  onDeleteDiscount: (id: string) => void;
  onSaveFAQ: (faq: FAQ) => void;
  onDeleteFAQ: (id: string) => void;
  onSaveSettings: (settings: NotificationSettings) => void;
  onResetStore: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
}

export type AdminTab = 
  | 'dashboard' 
  | 'products' 
  | 'inventory' 
  | 'orders' 
  | 'customers' 
  | 'discounts' 
  | 'faqs' 
  | 'settings';

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  products,
  orders,
  customers,
  discounts,
  faqs,
  notifications,
  settings,
  stockLogs,
  onBackToStore,
  onLogout,
  onSaveProduct,
  onDeleteProduct,
  onAdjustStock,
  onUpdateThreshold,
  onUpdateOrderStatus,
  onSaveDiscount,
  onDeleteDiscount,
  onSaveFAQ,
  onDeleteFAQ,
  onSaveSettings,
  onResetStore,
  onMarkNotificationRead,
  onMarkAllNotificationsRead
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read).length;
  const pendingOrders = orders.filter(o => o.status === 'Pending').length;
  const lowStockCount = products.filter(p => p.stock <= p.lowStockThreshold).length;

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { id: 'inventory', label: 'Inventory', icon: <Boxes className="w-4 h-4" />, badge: lowStockCount > 0 ? lowStockCount : undefined },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag className="w-4 h-4" />, badge: pendingOrders > 0 ? pendingOrders : undefined },
    { id: 'customers', label: 'Customers', icon: <Users className="w-4 h-4" /> },
    { id: 'discounts', label: 'Discounts', icon: <Tag className="w-4 h-4" /> },
    { id: 'faqs', label: 'FAQs', icon: <HelpCircle className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" />, badge: unreadNotifs > 0 ? unreadNotifs : undefined },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#1C1E1B] flex flex-col">
      
      {/* Admin Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#1C3F30] text-[#FBF9F5] border-b border-[#142C22] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <span className="font-serif text-xl tracking-[0.2em] font-medium uppercase text-white">
              HIMALLUXE
            </span>
            <span className="text-white/40">|</span>
            <span className="text-xs tracking-wider uppercase text-[#C89B53] font-semibold">
              Dispensary Admin Console
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Cloud Services / MongoDB Atlas & Cloudinary status */}
            <button
              onClick={() => setIsDbModalOpen(true)}
              className="px-3 py-1.5 text-xs font-medium text-emerald-100 hover:text-white bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-500/30 rounded-lg transition-colors flex items-center gap-1.5"
              title="MongoDB Atlas & Cloudinary Live Sync"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <Cloud className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">Cloud Services</span>
            </button>

            {/* Quick link back to customer store */}
            <button
              onClick={onBackToStore}
              className="px-3.5 py-1.5 text-xs font-medium text-white/90 hover:text-white bg-white/10 hover:bg-white/15 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Customer Storefront</span>
            </button>

            {/* Logout */}
            <button
              onClick={onLogout}
              className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              title="Lock Admin Session"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation Strip */}
        <div className="bg-[#163327] border-t border-[#12281F]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto no-scrollbar gap-1 py-1">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#1C3F30] text-[#FBF9F5] shadow-xs'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-[#C89B53] text-[#1C3F30] tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Admin Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <AdminDashboard
            products={products}
            orders={orders}
            customers={customers}
            notifications={notifications}
            onNavigateTab={(tab) => setActiveTab(tab as AdminTab)}
            onUpdateOrderStatus={onUpdateOrderStatus}
            onOpenProductModal={() => setActiveTab('products')}
            onMarkNotificationRead={onMarkNotificationRead}
          />
        )}

        {activeTab === 'products' && (
          <AdminProducts
            products={products}
            onSaveProduct={onSaveProduct}
            onDeleteProduct={onDeleteProduct}
          />
        )}

        {activeTab === 'inventory' && (
          <AdminInventory
            products={products}
            stockLogs={stockLogs}
            onAdjustStock={onAdjustStock}
            onUpdateThreshold={onUpdateThreshold}
          />
        )}

        {activeTab === 'orders' && (
          <AdminOrders
            orders={orders}
            onUpdateOrderStatus={onUpdateOrderStatus}
          />
        )}

        {activeTab === 'customers' && (
          <AdminCustomers
            customers={customers}
            orders={orders}
          />
        )}

        {activeTab === 'discounts' && (
          <AdminDiscounts
            discounts={discounts}
            onSaveDiscount={onSaveDiscount}
            onDeleteDiscount={onDeleteDiscount}
          />
        )}

        {activeTab === 'faqs' && (
          <AdminFAQs
            faqs={faqs}
            onSaveFAQ={onSaveFAQ}
            onDeleteFAQ={onDeleteFAQ}
          />
        )}

        {activeTab === 'settings' && (
          <AdminSettings
            settings={settings}
            notifications={notifications}
            onSaveSettings={onSaveSettings}
            onResetStore={onResetStore}
            onMarkAllRead={onMarkAllNotificationsRead}
          />
        )}
      </main>

      {/* Admin Footer */}
      <footer className="bg-white border-t border-[#EAE6DF] py-4 text-center text-xs text-[#7A8074]">
        Himalluxe Dispensary Management Console · Patan, Lalitpur, Nepal · Secure Admin Session Active
      </footer>

      {/* Cloud Services Status Modal */}
      <DatabaseStatusModal
        isOpen={isDbModalOpen}
        onClose={() => setIsDbModalOpen(false)}
      />

    </div>
  );
};
