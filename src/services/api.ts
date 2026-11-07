import { Product, Order, OrderStatus, StockAdjustmentLog } from '../types';
import { CreateOrderParams } from './store';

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
}

export interface SystemStatus {
  mongo: {
    connected: boolean;
    databaseName?: string;
    activeUriMasked?: string;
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

export async function fetchServerStatus(): Promise<ServerStatus> {
  try {
    const res = await fetch('/api/status');
    if (!res.ok) throw new Error('Status endpoint failed');
    return await res.json();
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
      activeUriMasked: server.mongodb.activeUriMasked || (server.mongodb.host ? `mongodb+srv://****@${server.mongodb.host}` : undefined)
    },
    cloudinary: {
      configured: server.cloudinary.configured,
      cloudName: server.cloudinary.cloudName
    }
  };
}

export async function reconnectMongo(): Promise<{ success: boolean; message: string }> {
  try {
    const res = await fetch('/api/reconnect-mongodb', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return { success: false, message: err.message || 'Failed to reconnect' };
    }
    return await res.json();
  } catch (err: any) {
    return { success: false, message: err?.message || 'Reconnect failed' };
  }
}

export async function fetchProductsApi(): Promise<Product[]> {
  try {
    const res = await fetch('/api/products');
    if (!res.ok) throw new Error('Failed to fetch products');
    const data = await res.json();
    return data.products;
  } catch (err) {
    console.warn('API fetchProductsApi fallback to local:', err);
    throw err;
  }
}

export async function saveProductApi(product: Product): Promise<{ success: boolean; product: Product; mongodbSynced: boolean }> {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(product)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to save product to database');
  }
  return await res.json();
}

export async function deleteProductApi(id: string): Promise<{ success: boolean; mongodbSynced: boolean }> {
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to delete product from database');
  }
  return await res.json();
}

export async function adjustStockApi(
  productId: string, 
  changeAmount: number, 
  reason: StockAdjustmentLog['reason'], 
  note?: string
): Promise<{ success: boolean; newStock: number; log: StockAdjustmentLog; mongodbSynced: boolean }> {
  const res = await fetch('/api/inventory/adjust', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, changeAmount, reason, note })
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to record stock adjustment');
  }
  return await res.json();
}

export async function updateThresholdApi(
  productId: string, 
  lowStockThreshold: number
): Promise<{ success: boolean; mongodbSynced: boolean }> {
  const res = await fetch('/api/inventory/threshold', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, lowStockThreshold })
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to update threshold');
  }
  return await res.json();
}

export async function fetchStockLogsApi(): Promise<StockAdjustmentLog[]> {
  const res = await fetch('/api/inventory/logs');
  if (!res.ok) throw new Error('Failed to fetch stock logs');
  const data = await res.json();
  return data.logs;
}

export async function fetchOrdersApi(): Promise<Order[]> {
  const res = await fetch('/api/orders');
  if (!res.ok) throw new Error('Failed to fetch orders');
  const data = await res.json();
  return data.orders;
}

export async function createOrderApi(params: CreateOrderParams): Promise<{ success: boolean; order: Order; mongodbSynced: boolean }> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to create order');
  }
  return await res.json();
}

export async function updateOrderStatusApi(
  orderId: string, 
  status: OrderStatus, 
  trackingNumber?: string
): Promise<{ success: boolean; order: Order; mongodbSynced: boolean }> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, trackingNumber })
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to update order status');
  }
  return await res.json();
}

export async function uploadImageToCloudinary(
  base64DataUrl: string, 
  folder: string = 'himalluxe/products'
): Promise<CloudinaryUploadResult> {
  const res = await fetch('/api/upload-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64DataUrl, folder })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.error || 'Cloudinary upload failed');
  }
  return data;
}

export async function testMongoConnection(uri: string): Promise<{ success: boolean; message: string; database?: string; productsCount?: number }> {
  const res = await fetch('/api/config/test-mongodb', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uri })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.error || 'Failed to test MongoDB connection');
  }
  return data;
}

export async function syncAllToMongoDB(): Promise<{ success: boolean; message: string; counts: { products: number; orders: number; stockLogs: number } }> {
  const res = await fetch('/api/config/sync-to-mongodb', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Sync failed');
  }
  return data;
}
