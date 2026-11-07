import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ArrowUpDown, 
  Sparkles, 
  Check, 
  ShieldCheck, 
  ShoppingBag,
  SlidersHorizontal
} from 'lucide-react';
import { 
  Product, 
  ProductVariant, 
  CartItem, 
  Order, 
  OrderStatus, 
  ProductFilterCategory,
  PRODUCT_CATEGORIES,
  StockAdjustmentLog,
  NotificationLog
} from './types';
import { 
  getProducts, 
  getOrders, 
  getCustomers, 
  getDiscounts, 
  getFAQs, 
  getNotifications, 
  getNotificationSettings, 
  getStockAdjustments, 
  subscribeToStore, 
  saveProduct, 
  deleteProduct, 
  adjustStock, 
  updateOrderStatus, 
  saveDiscount, 
  deleteDiscount, 
  saveFAQ, 
  deleteFAQ, 
  saveNotificationSettings, 
  resetStoreToDefaults, 
  markNotificationRead, 
  markAllNotificationsRead,
  isAdminAuthenticated,
  setAdminAuthenticated,
  syncWithMongoDB
} from './services/store';

// Customer Components
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { PhilosophySection } from './components/PhilosophySection';
import { FAQSection } from './components/FAQSection';
import { ContactModal } from './components/ContactModal';
import { Footer } from './components/Footer';

// Admin Components
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminLoginModal } from './components/admin/AdminLoginModal';

const CATEGORIES: ProductFilterCategory[] = ['All Products', ...PRODUCT_CATEGORIES];

export default function App() {
  // Store reactive state
  const [products, setProducts] = useState<Product[]>(getProducts);
  const [orders, setOrders] = useState<Order[]>(getOrders);
  const [customers, setCustomers] = useState(getCustomers);
  const [discounts, setDiscounts] = useState(getDiscounts);
  const [faqs, setFaqs] = useState(getFAQs);
  const [notifications, setNotifications] = useState<NotificationLog[]>(getNotifications);
  const [settings, setSettings] = useState(getNotificationSettings);
  const [stockLogs, setStockLogs] = useState<StockAdjustmentLog[]>(getStockAdjustments);

  // View state: 'store' vs 'admin'
  const [viewMode, setViewMode] = useState<'store' | 'admin'>('store');
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(isAdminAuthenticated);

  // Customer Catalog Filters
  const [selectedCategory, setSelectedCategory] = useState<ProductFilterCategory>('All Products');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogSort, setCatalogSort] = useState<'featured' | 'price-asc' | 'price-desc' | 'name'>('featured');

  // Interactive Modals
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem('himalluxe_cart_v1');
      const items: CartItem[] = stored ? JSON.parse(stored) : [];
      return items.filter(item => item.productId !== 'prod-honey-02');
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [appliedDiscountCode, setAppliedDiscountCode] = useState('');
  const [appliedDiscountAmount, setAppliedDiscountAmount] = useState(0);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string | undefined>();
  const [isContactOpen, setIsContactOpen] = useState(false);

  // Sync cart to storage
  useEffect(() => {
    localStorage.setItem('himalluxe_cart_v1', JSON.stringify(cart));
  }, [cart]);

  // Subscribe to store changes across components
  useEffect(() => {
    const unsubscribe = subscribeToStore(() => {
      setProducts(getProducts());
      setOrders(getOrders());
      setCustomers(getCustomers());
      setDiscounts(getDiscounts());
      setFaqs(getFAQs());
      setNotifications(getNotifications());
      setSettings(getNotificationSettings());
      setStockLogs(getStockAdjustments());
      setIsAdmin(isAdminAuthenticated());
    });

    // Pull latest data directly from MongoDB Atlas
    syncWithMongoDB().catch(() => {});

    return unsubscribe;
  }, []);

  // Listen to browser URL path if it starts with /admin or #admin
  useEffect(() => {
    const checkAdminRoute = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      if (path === '/admin' || path.startsWith('/admin') || hash === '#admin' || hash === '#/admin') {
        if (isAdminAuthenticated()) {
          setViewMode('admin');
        } else {
          setIsAdminLoginOpen(true);
        }
      }
    };

    checkAdminRoute();
    window.addEventListener('popstate', checkAdminRoute);
    window.addEventListener('hashchange', checkAdminRoute);

    // Convenience keyboard shortcut for owner: Ctrl+Shift+A or Cmd+Shift+A
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        if (isAdminAuthenticated()) {
          setViewMode(prev => prev === 'admin' ? 'store' : 'admin');
        } else {
          setIsAdminLoginOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('popstate', checkAdminRoute);
      window.removeEventListener('hashchange', checkAdminRoute);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Cart operations
  const handleAddToCart = (product: Product, variant: ProductVariant, quantity: number) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(
        i => i.productId === product.id && i.variantId === variant.id
      );
      const unitPrice = (product.salePrice || product.basePrice) + variant.priceDiff;

      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex].quantity = Math.min(
          variant.stock, 
          updated[existingIndex].quantity + quantity
        );
        return updated;
      } else {
        return [
          ...prev,
          {
            productId: product.id,
            variantId: variant.id,
            variantName: variant.name,
            quantity: Math.min(variant.stock, quantity),
            unitPrice,
            product
          }
        ];
      }
    });
    setIsCartOpen(true);
  };

  const handleQuickAdd = (product: Product) => {
    const defaultVariant = product.variants[0] || {
      id: 'default',
      name: 'Standard Unit',
      priceDiff: 0,
      stock: product.stock,
      sku: product.sku
    };

    setCart(prev => {
      const existingIndex = prev.findIndex(
        i => i.productId === product.id && i.variantId === defaultVariant.id
      );
      const unitPrice = (product.salePrice || product.basePrice) + defaultVariant.priceDiff;

      if (existingIndex >= 0) {
        // Quick add defaults to exactly 1 quantity at a time
        const updated = [...prev];
        updated[existingIndex].quantity = 1;
        return updated;
      } else {
        return [
          ...prev,
          {
            productId: product.id,
            variantId: defaultVariant.id,
            variantName: defaultVariant.name,
            quantity: 1,
            unitPrice,
            product
          }
        ];
      }
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (productId: string, variantId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveItem(productId, variantId);
      return;
    }
    setCart(prev => 
      prev.map(item => {
        if (item.productId === productId && item.variantId === variantId) {
          return { ...item, quantity };
        }
        return item;
      })
    );
  };

  const handleRemoveItem = (productId: string, variantId: string) => {
    setCart(prev => prev.filter(i => !(i.productId === productId && i.variantId === variantId)));
  };

  const handleProceedToCheckout = (code: string, amount: number) => {
    setAppliedDiscountCode(code);
    setAppliedDiscountAmount(amount);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderSuccess = (order: Order) => {
    setIsCheckoutOpen(false);
    setCart([]);
    setAppliedDiscountCode('');
    setAppliedDiscountAmount(0);
    setSuccessOrder(order);
  };

  // Switch to admin
  const handleSwitchToAdmin = () => {
    if (isAdminAuthenticated()) {
      setViewMode('admin');
    } else {
      setIsAdminLoginOpen(true);
    }
  };

  const handleAdminLoginSuccess = () => {
    setIsAdmin(true);
    setIsAdminLoginOpen(false);
    setViewMode('admin');
    if (window.location.hash !== '#admin' && window.location.pathname !== '/admin') {
      window.history.pushState(null, '', '#admin');
    }
  };

  const handleAdminLogout = () => {
    setAdminAuthenticated(false);
    setIsAdmin(false);
    setViewMode('store');
    if (window.location.hash === '#admin' || window.location.hash === '#/admin') {
      window.history.pushState(null, '', window.location.pathname);
    } else if (window.location.pathname === '/admin') {
      window.history.pushState(null, '', '/');
    }
  };

  const handleBackToStore = () => {
    setViewMode('store');
    if (window.location.hash === '#admin' || window.location.hash === '#/admin') {
      window.history.pushState(null, '', window.location.pathname);
    } else if (window.location.pathname === '/admin') {
      window.history.pushState(null, '', '/');
    }
  };

  const handleScrollToSection = (sectionId: string) => {
    if (viewMode === 'admin') {
      handleBackToStore();
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Filter & sort active catalog items
  const activeProducts = products.filter(p => p.status === 'active');
  const filteredProducts = activeProducts.filter(p => {
    const matchCat = selectedCategory === 'All Products' || p.category === selectedCategory;
    const matchSearch = catalogSearch === '' || 
      p.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      p.subtitle.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      p.origin.toLowerCase().includes(catalogSearch.toLowerCase());
    return matchCat && matchSearch;
  }).sort((a, b) => {
    const priceA = a.salePrice || a.basePrice;
    const priceB = b.salePrice || b.basePrice;
    if (catalogSort === 'price-asc') return priceA - priceB;
    if (catalogSort === 'price-desc') return priceB - priceA;
    if (catalogSort === 'name') return a.name.localeCompare(b.name);
    return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
  });

  // Render Admin Mode if selected
  if (viewMode === 'admin' && isAdmin) {
    return (
      <AdminLayout
        products={products}
        orders={orders}
        customers={customers}
        discounts={discounts}
        faqs={faqs}
        notifications={notifications}
        settings={settings}
        stockLogs={stockLogs}
        onBackToStore={handleBackToStore}
        onLogout={handleAdminLogout}
        onSaveProduct={saveProduct}
        onDeleteProduct={deleteProduct}
        onAdjustStock={adjustStock}
        onUpdateThreshold={(id, th) => {
          const prod = products.find(p => p.id === id);
          if (prod) {
            saveProduct({ ...prod, lowStockThreshold: th });
          }
        }}
        onUpdateOrderStatus={updateOrderStatus}
        onSaveDiscount={saveDiscount}
        onDeleteDiscount={deleteDiscount}
        onSaveFAQ={saveFAQ}
        onDeleteFAQ={deleteFAQ}
        onSaveSettings={saveNotificationSettings}
        onResetStore={resetStoreToDefaults}
        onMarkNotificationRead={markNotificationRead}
        onMarkAllNotificationsRead={markAllNotificationsRead}
      />
    );
  }

  // Otherwise Render Customer Storefront
  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1C1E1B] flex flex-col selection:bg-[#1C3F30] selection:text-[#FBF9F5]">
      
      {/* Top Quiet Announcement Bar */}
      <aside aria-label="Announcement" className="bg-[#F4F1EA] text-[#4A4E46] px-4 py-2 text-center text-[10px] sm:text-[11px] tracking-[0.12em] sm:tracking-widest leading-relaxed uppercase border-b border-[#EAE6DF]/60">
        Complimentary delivery across Nepal on orders over Rs. 2,500
      </aside>

      {/* Top Navigation */}
      <Navbar
        cart={cart}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTracker={() => setIsTrackerOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
        onScrollToSection={handleScrollToSection}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <Hero
          onExploreClick={() => handleScrollToSection('products')}
          onPhilosophyClick={() => handleScrollToSection('philosophy')}
        />

        {/* Featured Products Catalog Section */}
        <section id="products" className="py-16 sm:py-20 lg:py-24 max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 space-y-8 sm:space-y-10 lg:space-y-12">
          
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 sm:gap-6 border-b border-[#EAE6DF]/80 pb-5 sm:pb-6">
            <div className="space-y-1.5">
              <span className="text-[11px] tracking-[0.3em] uppercase text-[#7A8074] font-medium block">
                The Collection
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#1C3F30] font-normal tracking-tight">
                Himalayan Apothecary
              </h2>
            </div>

            {/* Sort & Search in a sleek minimal row */}
            <div className="flex w-full sm:w-auto flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 text-xs text-[#52574E]">
              <div className="relative w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  className="pl-2 pr-2 py-2 sm:py-1 text-xs bg-transparent border-b border-[#EAE6DF] focus:border-[#1C3F30] focus:outline-none w-full sm:w-44 text-[#1C1E1B]"
                />
              </div>

              <select
                value={catalogSort}
                onChange={(e) => setCatalogSort(e.target.value as any)}
                className="w-full sm:w-auto bg-transparent border-b border-[#EAE6DF] py-2 sm:py-1 text-xs text-[#1C3F30] focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Alphabetical</option>
              </select>
            </div>
          </div>

          {/* Minimalist Category Tabs */}
          <div className="flex flex-wrap gap-x-5 sm:gap-x-8 gap-y-3 text-[10px] sm:text-xs tracking-wider uppercase font-medium border-b border-[#EAE6DF]/40 pb-4">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`transition-colors relative pb-1 ${
                  selectedCategory === category
                    ? 'text-[#1C3F30] font-semibold border-b border-[#1C3F30]'
                    : 'text-[#7A8074] hover:text-[#1C1E1B]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Product Grid: Spacious 3-column desktop */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-20 space-y-3">
              <p className="font-serif text-xl text-[#1C3F30]">No botanicals matched your search</p>
              <button
                onClick={() => {
                  setSelectedCategory('All Products');
                  setCatalogSearch('');
                }}
                className="text-xs uppercase tracking-widest text-[#1C3F30] underline underline-offset-4"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 lg:gap-x-8 gap-y-10 sm:gap-y-12 lg:gap-y-16">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={(p) => setSelectedProduct(p)}
                  onQuickAdd={handleQuickAdd}
                />
              ))}
            </div>
          )}

        </section>

        {/* Philosophy & Provenance Section */}
        <PhilosophySection />

        {/* FAQ Section */}
        <FAQSection
          faqs={faqs}
          onOpenContact={() => setIsContactOpen(true)}
        />
      </main>

      {/* Footer */}
      <Footer
        onScrollToSection={handleScrollToSection}
        onOpenTracker={() => setIsTrackerOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
      />

      {/* Slide-out Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Product Detail PDP Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(prod, variant, qty) => {
          handleAddToCart(prod, variant, qty);
        }}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        discountCode={appliedDiscountCode}
        discountAmount={appliedDiscountAmount}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* Order Success Receipt Modal */}
      <OrderSuccessModal
        order={successOrder}
        onClose={() => setSuccessOrder(null)}
        onTrackOrder={(orderId) => {
          setSuccessOrder(null);
          setTrackingOrderId(orderId);
          setIsTrackerOpen(true);
        }}
      />

      {/* Order Tracker Modal */}
      <OrderTrackerModal
        isOpen={isTrackerOpen}
        onClose={() => {
          setIsTrackerOpen(false);
          setTrackingOrderId(undefined);
        }}
        initialOrderId={trackingOrderId}
      />

      {/* Contact Concierge Modal */}
      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
      />

      {/* Admin Authorization Passcode Modal */}
      <AdminLoginModal
        isOpen={isAdminLoginOpen}
        onClose={() => {
          setIsAdminLoginOpen(false);
          if (window.location.hash === '#admin' || window.location.hash === '#/admin') {
            window.history.pushState(null, '', window.location.pathname);
          } else if (window.location.pathname === '/admin') {
            window.history.pushState(null, '', '/');
          }
        }}
        onLoginSuccess={handleAdminLoginSuccess}
      />

    </div>
  );
}
