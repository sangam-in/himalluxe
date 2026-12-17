import type { Product, Order, OrderStatus, StockAdjustmentLog } from '../types';
import type { CreateOrderParams } from './store';

export interface ServerStatus {
  status: 'ok' | 'error';
  mongodb: {
    connected: boolean;
    state: 'connected' | 'connecting' | 'disconnected' | 'not_configured';
    database?: string;
    host?: string;
    activeUriMasked?: string;
    productsCount?: number;
    ordersCount?: number;
    stockLogsCount?: number;
    message?: string;
  };
  cloudinary: {
    configured: boolean;
    cloudName?: string;
    message?: string;
  };
  gmail?: {
    configured: boolean;
    senderEmail?: string;
    notifyEmail?: string;
    message?: string;
  };
}

export interface SystemStatus {
  mongo: {
    connected: boolean;
    databaseName?: string;
    activeUriMasked?: string;
    message?: string;
  };
  cloudinary: {
    configured: boolean;
    cloudName?: string;
  };
}

export interface CloudinaryUploadResult {
  success: boolean;
  url: string;
  secure_url?: string;
  public_id?: string;
  format?: string;
  width?: number;
  height?: number;
  message?: string;
}

async function requestJson<T>(url: string, options?: RequestInit, fallbackError = 'Request failed'): Promise<T> {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || data.error || fallbackError);
  }
  return data as T;
}

function jsonRequest(method: 'POST' | 'PUT', body?: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  };
}

export async function fetchServerStatus(): Promise<ServerStatus> {
  try {
    return await requestJson<ServerStatus>('/api/status', undefined, 'Status endpoint failed');
  } catch (err: any) {
    return {
      status: 'error',
      mongodb: {
        connected: false,
        state: 'disconnected',
        message: err?.message || 'Server unavailable'
      },
      cloudinary: {
        configured: false,
        message: 'Could not connect to backend'
      }
    };
  }
}

export async function fetchSystemStatus(): Promise<SystemStatus> {
  const server = await fetchServerStatus();
  return {
    mongo: {
      connected: server.mongodb.connected,
      databaseName: server.mongodb.database,
      activeUriMasked: server.mongodb.activeUriMasked,
      message: server.mongodb.message
    },
    cloudinary: {
      configured: server.cloudinary.configured,
      cloudName: server.cloudinary.cloudName
    }
  };
}

export async function reconnectMongo(): Promise<{ success: boolean; message: string }> {
  try {
    return await requestJson<{ success: boolean; message: string }>(
      '/api/reconnect-mongodb',
      jsonRequest('POST'),
      'Failed to reconnect'
    );
  } catch (err: any) {
    return { success: false, message: err?.message || 'Reconnect failed' };
  }
}

export async function fetchProductsApi(): Promise<Product[]> {
  const data = await requestJson<{ products: Product[] }>('/api/products', undefined, 'Failed to fetch products');
  return data.products;
}

export function saveProductApi(product: Product): Promise<{ success: boolean; product: Product; mongodbSynced: boolean }> {
  return requestJson('/api/products', jsonRequest('POST', product), 'Failed to save product to database');
}

export function deleteProductApi(id: string): Promise<{ success: boolean; mongodbSynced: boolean }> {
  return requestJson(`/api/products/${encodeURIComponent(id)}`, { method: 'DELETE' }, 'Failed to delete product from database');
}

export function adjustStockApi(
  productId: string,
  changeAmount: number,
  reason: StockAdjustmentLog['reason'],
  note?: string,
  id?: string,
  timestamp?: string
): Promise<{ success: boolean; newStock: number; log: StockAdjustmentLog; mongodbSynced: boolean }> {
  return requestJson(
    '/api/inventory/adjust',
    jsonRequest('POST', { id, timestamp, productId, changeAmount, reason, note }),
    'Failed to record stock adjustment'
  );
}

export function updateThresholdApi(
  productId: string,
  lowStockThreshold: number
): Promise<{ success: boolean; mongodbSynced: boolean }> {
  return requestJson(
    '/api/inventory/threshold',
    jsonRequest('PUT', { productId, lowStockThreshold }),
    'Failed to update threshold'
  );
}

export async function fetchStockLogsApi(): Promise<StockAdjustmentLog[]> {
  const data = await requestJson<{ logs: StockAdjustmentLog[] }>('/api/inventory/logs', undefined, 'Failed to fetch stock logs');
  return data.logs;
}

export async function fetchOrdersApi(): Promise<Order[]> {
  const data = await requestJson<{ orders: Order[] }>('/api/orders', undefined, 'Failed to fetch orders');
  return data.orders;
}

export function createOrderApi(
  params: CreateOrderParams & {
    id?: string;
    date?: string;
    notificationConfig?: {
      adminEmail?: string;
      notifyOnNewOrder?: boolean;
      autoOrderConfirm?: boolean;
    };
  }
): Promise<{ success: boolean; order: Order; mongodbSynced: boolean; emailQueued?: boolean }> {
  return requestJson('/api/orders', jsonRequest('POST', params), 'Failed to create order');
}

export function testGmailNotification(to?: string): Promise<{ success: boolean; message: string }> {
  return requestJson('/api/notifications/test-email', jsonRequest('POST', { to }), 'Failed to send test email');
}

export function updateOrderStatusApi(
  orderId: string,
  status: OrderStatus,
  trackingNumber?: string,
  note?: string
): Promise<{ success: boolean; order: Order; mongodbSynced: boolean }> {
  return requestJson(
    `/api/orders/${encodeURIComponent(orderId)}/status`,
    jsonRequest('PUT', { status, trackingNumber, note }),
    'Failed to update order status'
  );
}

export function uploadImageToCloudinary(
  base64DataUrl: string,
  folder: string = 'himalluxe/products'
): Promise<CloudinaryUploadResult> {
  return requestJson(
    '/api/upload-image',
    jsonRequest('POST', { image: base64DataUrl, folder }),
    'Cloudinary upload failed'
  );
}

export function testMongoConnection(
  uri: string
): Promise<{ success: boolean; message: string; database?: string; productsCount?: number }> {
  return requestJson(
    '/api/config/test-mongodb',
    jsonRequest('POST', { uri }),
    'Failed to test MongoDB connection'
  );
}

export function syncAllToMongoDB(): Promise<{
  success: boolean;
  message: string;
  counts: { products: number; orders: number; stockLogs: number };
}> {
  return requestJson('/api/config/sync-to-mongodb', jsonRequest('POST'), 'Sync failed');
}
