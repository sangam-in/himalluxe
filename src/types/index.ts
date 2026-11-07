export const PRODUCT_CATEGORIES = [
  'Bee Products',
  'Herbal Teas',
  'Natural Soaps',
  'Shilajit'
] as const;

export type ProductCategory = typeof PRODUCT_CATEGORIES[number];
export type ProductFilterCategory = 'All Products' | ProductCategory;

export interface ProductVariant {
  id: string;
  name: string;
  priceDiff: number;
  stock: number;
  sku: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  basePrice: number; // In NPR
  salePrice?: number;
  stock: number;
  lowStockThreshold: number;
  sku: string;
  status: 'active' | 'draft';
  image: string;
  images?: string[];
  origin: string;
  altitude?: string;
  purityGrade?: string;
  harvestSeason?: string;
  benefits: string[];
  ritual: string;
  ingredients: string[];
  labTested: boolean;
  variants: ProductVariant[];
  featured?: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  product: Product;
}

export type OrderStatus = 
  | 'Pending' 
  | 'Confirmed' 
  | 'Processing' 
  | 'Out for Delivery' 
  | 'Delivered' 
  | 'Cancelled';

export interface OrderCustomer {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  notes?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  image: string;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  date: string;
  customer: OrderCustomer;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  discountCode?: string;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: 'cash_on_delivery' | 'online_payment' | 'esewa_fonepay' | 'bank_transfer';
  paymentStatus: 'pending' | 'verified' | 'paid';
  status: OrderStatus;
  timeline: OrderTimelineEvent[];
  trackingNumber?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  firstOrderDate: string;
  lastOrderDate: string;
}

export interface Discount {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number; // percentage (e.g. 10) or NPR (e.g. 300)
  minOrderAmount: number;
  active: boolean;
  usageCount: number;
  description: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: 'Products' | 'Orders & Delivery' | 'Authenticity' | 'Usage';
}

export interface NotificationLog {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'stock' | 'system' | 'customer';
  read: boolean;
  timestamp: string;
  orderId?: string;
}

export interface NotificationSettings {
  autoOrderConfirm: boolean;
  autoStockAlert: boolean;
  autoStatusUpdates: boolean;
  lowStockThresholdDefault: number;
  adminEmail: string;
  adminPhone: string;
  notifyOnNewOrder: boolean;
}

export interface StockAdjustmentLog {
  id: string;
  productId: string;
  productName: string;
  changeAmount: number;
  newStock: number;
  reason: 'Restock' | 'Manual Audit' | 'Damaged / Expired' | 'Customer Order';
  timestamp: string;
  note?: string;
}
