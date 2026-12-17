import {
  Product,
  Order,
  OrderStatus,
  Customer,
  Discount,
  FAQ,
  NotificationLog,
  NotificationSettings,
  StockAdjustmentLog,
  OrderItem,
  OrderCustomer
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_CUSTOMERS,
  INITIAL_DISCOUNTS,
  INITIAL_FAQS,
  INITIAL_NOTIFICATIONS,
  INITIAL_NOTIFICATION_SETTINGS,
  INITIAL_STOCK_ADJUSTMENTS,
  PREVIOUS_DEFAULT_PRODUCT_PRICES
} from './initialData';
import {
  fetchProductsApi,
  saveProductApi,
  deleteProductApi,
  adjustStockApi,
  createOrderApi,
  updateOrderStatusApi,
  fetchOrdersApi,
  fetchStockLogsApi,
  updateThresholdApi
} from './api';
import { normalizeImagePath } from './images';
import { normalizeProductCategory } from './categories';

const STORAGE_KEYS = {
  PRODUCTS: 'himalluxe_products_v1',
  PRODUCT_CATALOG_REVISION: 'himalluxe_product_catalog_revision',
  ORDERS: 'himalluxe_orders_v1',
  CUSTOMERS: 'himalluxe_customers_v1',
  DISCOUNTS: 'himalluxe_discounts_v1',
  FAQS: 'himalluxe_faqs_v1',
  NOTIFICATIONS: 'himalluxe_notifications_v1',
  SETTINGS: 'himalluxe_settings_v1',
  STOCK_ADJUSTMENTS: 'himalluxe_stock_adj_v1',
  ADMIN_AUTH: 'himalluxe_admin_authed'
};

// Simple event subscriber system for reactive updates
type Listener = () => void;
const listeners: Set<Listener> = new Set();
const PRODUCT_CATALOG_REVISION = 'product-prices-v2';

function notifyListeners() {
  listeners.forEach(fn => fn());
}

export function subscribeToStore(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getStored<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(defaultValue);
    return JSON.parse(raw);
  } catch (e) {
    console.error(`Error reading ${key} from storage:`, e);
    return structuredClone(defaultValue);
  }
}

function setStored<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    notifyListeners();
  } catch (e) {
    console.error(`Error writing ${key} to storage:`, e);
  }
}

// ---------------- LIVE MONGODB ATLAS SYNC ----------------
export async function syncWithMongoDB(): Promise<{ productsCount: number; ordersCount: number }> {
  try {
    const [remoteProducts, remoteOrders, remoteLogs] = await Promise.all([
      fetchProductsApi().catch(() => null),
      fetchOrdersApi().catch(() => null),
      fetchStockLogsApi().catch(() => null)
    ]);

    let prodCount = 0;
    let ordCount = 0;

    if (remoteProducts && Array.isArray(remoteProducts) && remoteProducts.length > 0) {
      setStored(STORAGE_KEYS.PRODUCTS, remoteProducts);
      prodCount = remoteProducts.length;
    }

    if (remoteOrders && Array.isArray(remoteOrders) && remoteOrders.length > 0) {
      setStored(STORAGE_KEYS.ORDERS, remoteOrders);
      ordCount = remoteOrders.length;
    }

    if (remoteLogs && Array.isArray(remoteLogs) && remoteLogs.length > 0) {
      setStored(STORAGE_KEYS.STOCK_ADJUSTMENTS, remoteLogs);
    }

    return { productsCount: prodCount, ordersCount: ordCount };
  } catch (syncErr) {
    console.warn('[Store] MongoDB Atlas auto-pull notice:', syncErr);
    return { productsCount: 0, ordersCount: 0 };
  }
}

// ---------------- PRODUCTS ----------------

export function getProducts(): Product[] {
  const items = getStored<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  const currentProducts = items.filter(p => p.id !== 'prod-honey-02');
  let catalogRevision: string | null = null;

  try {
    catalogRevision = localStorage.getItem(STORAGE_KEYS.PRODUCT_CATALOG_REVISION);
  } catch (error) {
    console.error('[Store] Could not read the product catalog revision from local storage:', error);
  }

  const products = catalogRevision === PRODUCT_CATALOG_REVISION
    ? currentProducts
    : currentProducts.map(product => {
        const catalogProduct = INITIAL_PRODUCTS.find(item => item.id === product.id);
        if (!catalogProduct) return product;

        const {
          altitude: _altitude,
          purityGrade: _purityGrade,
          harvestSeason: _harvestSeason,
          ...existingProduct
        } = product;
        const catalogVariantNames = new Map(
          catalogProduct.variants.map(variant => [variant.id, variant.name])
        );
        const previousDefaultPrices = PREVIOUS_DEFAULT_PRODUCT_PRICES[product.id];
        const hasPreviousDefaultPrices = previousDefaultPrices
          && product.basePrice === previousDefaultPrices.basePrice
          && product.salePrice === previousDefaultPrices.salePrice;

        return {
          ...existingProduct,
          ...(hasPreviousDefaultPrices
            ? { basePrice: catalogProduct.basePrice, salePrice: catalogProduct.salePrice }
            : {}),
          name: catalogProduct.name,
          subtitle: catalogProduct.subtitle,
          description: catalogProduct.description,
          category: catalogProduct.category,
          image: catalogProduct.image,
          origin: catalogProduct.origin,
          benefits: catalogProduct.benefits,
          ritual: catalogProduct.ritual,
          ingredients: catalogProduct.ingredients,
          labTested: catalogProduct.labTested,
          variants: product.variants.map(variant => ({
            ...variant,
            name: catalogVariantNames.get(variant.id) ?? variant.name
          }))
        };
      });

  if (catalogRevision !== PRODUCT_CATALOG_REVISION || currentProducts.length !== items.length) {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
      localStorage.setItem(STORAGE_KEYS.PRODUCT_CATALOG_REVISION, PRODUCT_CATALOG_REVISION);
    } catch (error) {
      console.error('[Store] Could not migrate the product catalog in local storage:', error);
    }
  }

  return products.map(p => {
    const catalogImages = INITIAL_PRODUCTS.find(item => item.id === p.id)?.images;
    const images = p.images?.length ? p.images : catalogImages?.length ? catalogImages : [p.image];
    const normalizedImages = [...new Set(images.map(normalizeImagePath))];

    return {
      ...p,
      category: normalizeProductCategory(p.category),
      image: normalizeImagePath(p.image || normalizedImages[0]),
      images: normalizedImages
    };
  });
}

export function getProductById(id: string): Product | undefined {
  return getProducts().find(p => p.id === id);
}

export function saveProduct(product: Product): void {
  const products = getProducts();
  const index = products.findIndex(p => p.id === product.id);
  if (index >= 0) {
    products[index] = product;
  } else {
    products.unshift(product);
  }
  setStored(STORAGE_KEYS.PRODUCTS, products);

  // Directly sync with MongoDB Atlas via server API
  saveProductApi(product).catch(err => {
    console.warn('[Store] MongoDB Atlas product sync queued/error:', err);
  });
}

export function deleteProduct(id: string): void {
  const products = getProducts().filter(p => p.id !== id);
  setStored(STORAGE_KEYS.PRODUCTS, products);

  // Directly delete from MongoDB Atlas via server API
  deleteProductApi(id).catch(err => {
    console.warn('[Store] MongoDB Atlas product delete queued/error:', err);
  });
}

// ---------------- INVENTORY / STOCK ----------------

export function adjustStock(productId: string, changeAmount: number, reason: StockAdjustmentLog['reason'], note?: string): boolean {
  const products = getProducts();
  const product = products.find(p => p.id === productId);
  if (!product) return false;

  const newStock = Math.max(0, product.stock + changeAmount);
  product.stock = newStock;
  setStored(STORAGE_KEYS.PRODUCTS, products);

  // Record stock adjustment log
  const adjustments = getStockAdjustments();
  const log: StockAdjustmentLog = {
    id: 'adj-' + Date.now(),
    productId,
    productName: product.name,
    changeAmount,
    newStock,
    reason,
    timestamp: new Date().toISOString(),
    note
  };
  adjustments.unshift(log);
  setStored(STORAGE_KEYS.STOCK_ADJUSTMENTS, adjustments);

  // Directly sync stock adjustment with MongoDB via server API
  adjustStockApi(productId, changeAmount, reason, note, log.id, log.timestamp).catch(err => {
    console.warn('[Store] MongoDB inventory adjust queued/error:', err);
  });

  // Check low stock trigger
  if (newStock <= product.lowStockThreshold) {
    createNotification({
      title: `Low Stock Alert: ${product.name}`,
      message: `Current stock has fallen to ${newStock} units (threshold: ${product.lowStockThreshold}).`,
      type: 'stock'
    });
  }

  return true;
}

export function updateLowStockThreshold(productId: string, threshold: number): void {
  const safeThreshold = Math.max(1, Math.floor(Number(threshold) || 1));
  const products = getProducts();
  const product = products.find(p => p.id === productId);
  if (!product) return;

  product.lowStockThreshold = safeThreshold;
  setStored(STORAGE_KEYS.PRODUCTS, products);

  updateThresholdApi(productId, safeThreshold).catch(err => {
    console.warn('[Store] MongoDB threshold update queued/error:', err);
  });
}

export function getStockAdjustments(): StockAdjustmentLog[] {
  return getStored<StockAdjustmentLog[]>(STORAGE_KEYS.STOCK_ADJUSTMENTS, INITIAL_STOCK_ADJUSTMENTS);
}

// ---------------- ORDERS ----------------

export function getOrders(): Order[] {
  const items = getStored<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
  return items.map(o => ({
    ...o,
    items: o.items.map(it => ({
      ...it,
      image: normalizeImagePath(it.image)
    }))
  }));
}

export function getOrderById(id: string): Order | undefined {
  return getOrders().find(o => o.id.toLowerCase() === id.trim().toLowerCase());
}

export interface CreateOrderParams {
  customer: OrderCustomer;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  discountCode?: string;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: Order['paymentMethod'];
}

export function createOrder(params: CreateOrderParams): Order {
  const orders = getOrders();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const newOrderId = `HL-${new Date().getFullYear()}-${randomSuffix}`;

  const newOrder: Order = {
    id: newOrderId,
    date: new Date().toISOString(),
    customer: params.customer,
    items: params.items,
    subtotal: params.subtotal,
    discountAmount: params.discountAmount,
    discountCode: params.discountCode,
    shippingFee: params.shippingFee,
    totalAmount: params.totalAmount,
    paymentMethod: params.paymentMethod,
    paymentStatus: params.paymentMethod === 'cash_on_delivery' ? 'pending' : 'paid',
    status: 'Pending',
    timeline: [
      {
        status: 'Pending',
        timestamp: new Date().toISOString(),
        note: `Order registered via Himalluxe web storefront with ${params.paymentMethod.replace(/_/g, ' ').toUpperCase()}`
      }
    ]
  };

  orders.unshift(newOrder);
  setStored(STORAGE_KEYS.ORDERS, orders);

  // Deduct inventory for each item
  const products = getProducts();
  params.items.forEach(item => {
    const prod = products.find(p => p.id === item.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.quantity);
      // If low stock, log notification
      if (prod.stock <= prod.lowStockThreshold) {
        createNotification({
          title: `Low Stock Alert: ${prod.name}`,
          message: `Inventory reduced to ${prod.stock} units following order ${newOrderId}.`,
          type: 'stock',
          orderId: newOrderId
        });
      }
    }
  });
  setStored(STORAGE_KEYS.PRODUCTS, products);

  // Update or create Customer record
  updateCustomerOnOrder(newOrder);

  // Update discount usage if applicable
  if (params.discountCode) {
    incrementDiscountUsage(params.discountCode);
  }

  // Create notification for store owner
  createNotification({
    title: `New Order #${newOrderId}`,
    message: `${params.customer.name} placed an order for Rs. ${params.totalAmount.toLocaleString()} (${params.paymentMethod.replace(/_/g, ' ')}).`,
    type: 'order',
    orderId: newOrderId
  });

  const notifSettings = getNotificationSettings();

  // Sync order to MongoDB & send Gmail notifications via server API
  createOrderApi({
    ...params,
    id: newOrder.id,
    date: newOrder.date,
    notificationConfig: {
      adminEmail: notifSettings.adminEmail,
      notifyOnNewOrder: notifSettings.notifyOnNewOrder,
      autoOrderConfirm: notifSettings.autoOrderConfirm
    }
  }).catch(err => {
    console.warn('[Store] MongoDB createOrder queued/error:', err);
  });

  return newOrder;
}

export function updateOrderStatus(orderId: string, newStatus: OrderStatus, note?: string): boolean {
  const orders = getOrders();
  const order = orders.find(o => o.id === orderId);
  if (!order) return false;

  order.status = newStatus;
  if (newStatus === 'Delivered') {
    order.paymentStatus = 'paid';
  }

  const defaultNote = {
    'Pending': 'Order registered and awaiting review',
    'Confirmed': 'Order verified and confirmed by Himalluxe dispensary',
    'Processing': 'Handcrafted packaging and quality inspection in progress',
    'Out for Delivery': 'Handed over to carrier for local delivery',
    'Delivered': 'Shipment delivered to customer',
    'Cancelled': 'Order cancelled by customer or administrator'
  }[newStatus];

  order.timeline.push({
    status: newStatus,
    timestamp: new Date().toISOString(),
    note: note || defaultNote
  });

  setStored(STORAGE_KEYS.ORDERS, orders);

  // Sync status to MongoDB
  updateOrderStatusApi(orderId, newStatus, order.trackingNumber, note).catch(err => {
    console.warn('[Store] MongoDB status update queued/error:', err);
  });

  // Notify owner and log
  createNotification({
    title: `Order #${orderId} Updated to ${newStatus}`,
    message: `Status transitioned to ${newStatus}. Note: ${note || defaultNote}`,
    type: 'order',
    orderId
  });

  return true;
}

// ---------------- CUSTOMERS ----------------

export function getCustomers(): Customer[] {
  return getStored<Customer[]>(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS);
}

function updateCustomerOnOrder(order: Order) {
  const customers = getCustomers();
  const emailOrPhone = order.customer.email.toLowerCase().trim();
  let customer = customers.find(c => c.email.toLowerCase().trim() === emailOrPhone || c.phone === order.customer.phone);

  const today = new Date().toISOString().split('T')[0];

  if (customer) {
    customer.ordersCount += 1;
    customer.totalSpent += order.totalAmount;
    customer.lastOrderDate = today;
    customer.address = order.customer.address;
    customer.city = order.customer.city;
    customer.name = order.customer.name;
    customer.phone = order.customer.phone;
  } else {
    customer = {
      id: 'cust-' + Date.now(),
      name: order.customer.name,
      email: order.customer.email,
      phone: order.customer.phone,
      address: order.customer.address,
      city: order.customer.city,
      ordersCount: 1,
      totalSpent: order.totalAmount,
      firstOrderDate: today,
      lastOrderDate: today
    };
    customers.unshift(customer);
  }

  setStored(STORAGE_KEYS.CUSTOMERS, customers);
}

// ---------------- DISCOUNTS ----------------

export function getDiscounts(): Discount[] {
  return getStored<Discount[]>(STORAGE_KEYS.DISCOUNTS, INITIAL_DISCOUNTS);
}

export function saveDiscount(discount: Discount): void {
  const discounts = getDiscounts();
  const idx = discounts.findIndex(d => d.id === discount.id);
  if (idx >= 0) {
    discounts[idx] = discount;
  } else {
    discounts.unshift(discount);
  }
  setStored(STORAGE_KEYS.DISCOUNTS, discounts);
}

export function deleteDiscount(id: string): void {
  const discounts = getDiscounts().filter(d => d.id !== id);
  setStored(STORAGE_KEYS.DISCOUNTS, discounts);
}

function incrementDiscountUsage(code: string) {
  const discounts = getDiscounts();
  const d = discounts.find(item => item.code.toUpperCase() === code.toUpperCase());
  if (d) {
    d.usageCount = (d.usageCount || 0) + 1;
    setStored(STORAGE_KEYS.DISCOUNTS, discounts);
  }
}

export function validatePromoCode(code: string, subtotal: number): { valid: boolean; discountAmount: number; message: string; discount?: Discount } {
  const cleanCode = code.trim().toUpperCase();
  const discounts = getDiscounts();
  const found = discounts.find(d => d.code.toUpperCase() === cleanCode);

  if (!found) {
    return { valid: false, discountAmount: 0, message: 'Invalid promotional code.' };
  }

  if (!found.active) {
    return { valid: false, discountAmount: 0, message: 'This promotional code is no longer active.' };
  }

  if (subtotal < found.minOrderAmount) {
    return {
      valid: false,
      discountAmount: 0,
      message: `Minimum order of Rs. ${found.minOrderAmount.toLocaleString()} required for code ${found.code}.`
    };
  }

  let discountAmount = 0;
  if (found.type === 'percentage') {
    discountAmount = Math.round((subtotal * found.value) / 100);
  } else {
    discountAmount = Math.min(found.value, subtotal);
  }

  return {
    valid: true,
    discountAmount,
    message: `Promo applied: ${found.code} (Rs. ${discountAmount.toLocaleString()} saved)`,
    discount: found
  };
}

// ---------------- FAQS ----------------

export function getFAQs(): FAQ[] {
  const faqs = getStored<FAQ[]>(STORAGE_KEYS.FAQS, INITIAL_FAQS);
  const outdatedDefaultQuestions: Record<string, string> = {
    'faq-01': 'How do I verify the authenticity and grade of Himalluxe Shilajit?',
    'faq-02': 'What is the recommended daily ritual for taking Shilajit?',
    'faq-03': 'Why is Himalluxe Mountain Honey different from supermarket honey?'
  };
  let didUpdate = false;
  const updatedFaqs = faqs.map(faq => {
    if (faq.question !== outdatedDefaultQuestions[faq.id]) return faq;
    const replacement = INITIAL_FAQS.find(item => item.id === faq.id);
    if (!replacement) return faq;
    didUpdate = true;
    return replacement;
  });

  if (didUpdate) setStored(STORAGE_KEYS.FAQS, updatedFaqs);
  return updatedFaqs;
}

export function saveFAQ(faq: FAQ): void {
  const faqs = getFAQs();
  const idx = faqs.findIndex(f => f.id === faq.id);
  if (idx >= 0) {
    faqs[idx] = faq;
  } else {
    faqs.push(faq);
  }
  setStored(STORAGE_KEYS.FAQS, faqs);
}

export function deleteFAQ(id: string): void {
  const faqs = getFAQs().filter(f => f.id !== id);
  setStored(STORAGE_KEYS.FAQS, faqs);
}

// ---------------- NOTIFICATIONS ----------------

export function getNotifications(): NotificationLog[] {
  return getStored<NotificationLog[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
}

export function createNotification(params: Omit<NotificationLog, 'id' | 'read' | 'timestamp'>): void {
  const notifs = getNotifications();
  const newNotif: NotificationLog = {
    id: 'notif-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    title: params.title,
    message: params.message,
    type: params.type,
    read: false,
    timestamp: new Date().toISOString(),
    orderId: params.orderId
  };
  notifs.unshift(newNotif);
  // Keep last 50
  if (notifs.length > 50) notifs.pop();
  setStored(STORAGE_KEYS.NOTIFICATIONS, notifs);
}

export function markNotificationRead(id: string): void {
  const notifs = getNotifications();
  const target = notifs.find(n => n.id === id);
  if (target) {
    target.read = true;
    setStored(STORAGE_KEYS.NOTIFICATIONS, notifs);
  }
}

export function markAllNotificationsRead(): void {
  const notifs = getNotifications().map(n => ({ ...n, read: true }));
  setStored(STORAGE_KEYS.NOTIFICATIONS, notifs);
}

// ---------------- SETTINGS ----------------

export function getNotificationSettings(): NotificationSettings {
  return getStored<NotificationSettings>(STORAGE_KEYS.SETTINGS, INITIAL_NOTIFICATION_SETTINGS);
}

export function saveNotificationSettings(settings: NotificationSettings): void {
  setStored(STORAGE_KEYS.SETTINGS, settings);
}

// ---------------- ADMIN AUTH ----------------

export function isAdminAuthenticated(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(authed: boolean): void {
  try {
    if (authed) {
      sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
    } else {
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
    }
    notifyListeners();
  } catch {
    // ignore
  }
}

// ---------------- RESET STORE ----------------

export function resetStoreToDefaults(): void {
  localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
  localStorage.removeItem(STORAGE_KEYS.PRODUCT_CATALOG_REVISION);
  localStorage.removeItem(STORAGE_KEYS.ORDERS);
  localStorage.removeItem(STORAGE_KEYS.CUSTOMERS);
  localStorage.removeItem(STORAGE_KEYS.DISCOUNTS);
  localStorage.removeItem(STORAGE_KEYS.FAQS);
  localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
  localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  localStorage.removeItem(STORAGE_KEYS.STOCK_ADJUSTMENTS);
  notifyListeners();
}
