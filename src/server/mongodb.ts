import { MongoClient, Db, Collection } from 'mongodb';
import { Product, Order, StockAdjustmentLog, OrderTimelineEvent } from '../types';
import { INITIAL_PRODUCTS, INITIAL_ORDERS, INITIAL_STOCK_ADJUSTMENTS } from '../services/initialData';

let client: MongoClient | null = null;
let db: Db | null = null;
let isConnected = false;
let lastError: string | null = null;
let activeUri: string | null = null;

// In-memory fallback if Mongo Atlas is not yet connected
let fallbackProducts: Product[] = JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
let fallbackOrders: Order[] = JSON.parse(JSON.stringify(INITIAL_ORDERS));
let fallbackStockLogs: StockAdjustmentLog[] = JSON.parse(JSON.stringify(INITIAL_STOCK_ADJUSTMENTS));

function cleanMongoUri(raw?: string): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim();
  cleaned = cleaned.replace(/^MONGODB_URI[:=\s]+/i, '');
  cleaned = cleaned.replace(/^['"](.*)['"]$/, '$1').trim();
  return cleaned;
}

export async function connectToMongo(): Promise<boolean> {
  const uri = cleanMongoUri(process.env.MONGODB_URI);
  const dbName = process.env.MONGODB_DB_NAME || 'himalluxe';

  if (!uri || uri.includes('username:password')) {
    lastError = 'MONGODB_URI is not set or using placeholder credentials.';
    isConnected = false;
    return false;
  }

  try {
    if (client && isConnected && activeUri === uri) {
      return true;
    }

    client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000
    });

    await client.connect();
    db = client.db(dbName);
    isConnected = true;
    lastError = null;
    activeUri = uri;
    console.log(`[MongoDB Atlas] Successfully connected to database: ${dbName}`);

    // Auto-seed if collections are empty
    await seedInitialDataIfEmpty(db);

    return true;
  } catch (err: any) {
    const rawMsg = err?.message || 'Failed to connect to MongoDB Atlas';
    if (rawMsg.includes('SSL alert number 80') || rawMsg.includes('alert internal error') || rawMsg.includes('ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR')) {
      lastError = 'IP Access Denied (SSL Alert 80): In MongoDB Atlas -> Network Access, add IP Address 0.0.0.0/0 (Allow Access from Anywhere).';
    } else {
      lastError = rawMsg;
    }
    console.log(`[MongoDB Atlas] Notice: ${lastError}`);
    isConnected = false;
    return false;
  }
}

async function seedInitialDataIfEmpty(database: Db) {
  try {
    const productsCol = database.collection<Product>('products');
    const productCount = await productsCol.countDocuments();
    if (productCount === 0) {
      console.log('[MongoDB Atlas] Seeding initial Himalayan botanical products...');
      await productsCol.insertMany(INITIAL_PRODUCTS);
    }

    const ordersCol = database.collection<Order>('orders');
    const orderCount = await ordersCol.countDocuments();
    if (orderCount === 0) {
      console.log('[MongoDB Atlas] Seeding initial Himalayan orders...');
      await ordersCol.insertMany(INITIAL_ORDERS);
    }

    const stockCol = database.collection<StockAdjustmentLog>('stock_adjustments');
    const stockCount = await stockCol.countDocuments();
    if (stockCount === 0) {
      await stockCol.insertMany(INITIAL_STOCK_ADJUSTMENTS);
    }
  } catch (err) {
    console.error('[MongoDB Atlas] Error seeding initial data:', err);
  }
}

export function isMongoConnected(): boolean {
  return isConnected;
}

export function getMongoStatus() {
  const uri = process.env.MONGODB_URI;
  const hasUri = Boolean(uri && !uri.includes('username:password'));
  return {
    connected: isConnected,
    hasUri,
    databaseName: process.env.MONGODB_DB_NAME || 'himalluxe',
    lastError,
    activeUriMasked: hasUri && uri ? uri.replace(/:([^@]+)@/, ':****@') : null
  };
}

// ---------------- PRODUCTS ----------------

export async function getProductsFromDb(): Promise<Product[]> {
  if (isConnected && db) {
    try {
      const items = await db.collection<Product>('products').find({}).toArray();
      // Remove mongo _id from objects to match clean Product type
      return items.map(({ _id, ...rest }: any) => rest as Product);
    } catch (e) {
      console.error('[MongoDB Atlas] Error getting products:', e);
    }
  }
  return fallbackProducts;
}

export async function saveProductToDb(product: Product): Promise<Product> {
  if (isConnected && db) {
    try {
      const col = db.collection('products');
      const { _id, ...cleanProduct } = product as any;
      await col.updateOne(
        { id: product.id },
        { $set: cleanProduct },
        { upsert: true }
      );
      return cleanProduct as Product;
    } catch (e) {
      console.error('[MongoDB Atlas] Error saving product:', e);
    }
  }

  // Fallback update
  const idx = fallbackProducts.findIndex(p => p.id === product.id);
  if (idx >= 0) {
    fallbackProducts[idx] = product;
  } else {
    fallbackProducts.unshift(product);
  }
  return product;
}

export async function deleteProductFromDb(id: string): Promise<boolean> {
  if (isConnected && db) {
    try {
      await db.collection('products').deleteOne({ id });
      return true;
    } catch (e) {
      console.error('[MongoDB Atlas] Error deleting product:', e);
      return false;
    }
  }

  fallbackProducts = fallbackProducts.filter(p => p.id !== id);
  return true;
}

// ---------------- INVENTORY / STOCK ADJUSTMENT ----------------

export async function adjustStockInDb(
  productId: string, 
  delta: number, 
  reason: StockAdjustmentLog['reason'], 
  note?: string
): Promise<{ success: boolean; newStock: number; log?: StockAdjustmentLog }> {
  let product: Product | null = null;

  if (isConnected && db) {
    try {
      const productsCol = db.collection<Product>('products');
      const found = await productsCol.findOne({ id: productId });
      if (!found) {
        return { success: false, newStock: 0 };
      }

      const newStock = Math.max(0, found.stock + delta);
      
      // Update variants if available
      const updatedVariants = (found.variants || []).map(v => ({
        ...v,
        stock: Math.max(0, v.stock + delta)
      }));

      await productsCol.updateOne(
        { id: productId },
        { 
          $set: { 
            stock: newStock,
            variants: updatedVariants
          } 
        }
      );

      // Create stock adjustment audit log
      const log: StockAdjustmentLog = {
        id: 'adj-' + Date.now(),
        productId,
        productName: found.name,
        changeAmount: delta,
        newStock,
        reason,
        timestamp: new Date().toISOString(),
        note
      };

      await db.collection('stock_adjustments').insertOne(log as any);

      return { success: true, newStock, log };
    } catch (e) {
      console.error('[MongoDB Atlas] Stock adjustment failed:', e);
    }
  }

  // Fallback update
  const localProd = fallbackProducts.find(p => p.id === productId);
  if (!localProd) return { success: false, newStock: 0 };

  const newStock = Math.max(0, localProd.stock + delta);
  localProd.stock = newStock;
  if (localProd.variants) {
    localProd.variants = localProd.variants.map(v => ({
      ...v,
      stock: Math.max(0, v.stock + delta)
    }));
  }

  const log: StockAdjustmentLog = {
    id: 'adj-' + Date.now(),
    productId,
    productName: localProd.name,
    changeAmount: delta,
    newStock,
    reason,
    timestamp: new Date().toISOString(),
    note
  };
  fallbackStockLogs.unshift(log);

  return { success: true, newStock, log };
}

// ---------------- ORDERS ----------------

export async function getOrdersFromDb(): Promise<Order[]> {
  if (isConnected && db) {
    try {
      const items = await db.collection<Order>('orders').find({}).sort({ date: -1 }).toArray();
      return items.map(({ _id, ...rest }: any) => rest as Order);
    } catch (e) {
      console.error('[MongoDB Atlas] Error getting orders:', e);
    }
  }
  return fallbackOrders;
}

export async function createOrderInDb(order: Order): Promise<Order> {
  if (isConnected && db) {
    try {
      const col = db.collection('orders');
      const { _id, ...cleanOrder } = order as any;
      await col.insertOne(cleanOrder);

      // Deduct stock in MongoDB Atlas
      for (const item of order.items) {
        await adjustStockInDb(
          item.productId, 
          -item.quantity, 
          'Customer Order', 
          `Auto-deducted for placed Order #${order.id}`
        );
      }

      return cleanOrder as Order;
    } catch (e) {
      console.error('[MongoDB Atlas] Error creating order:', e);
    }
  }

  fallbackOrders.unshift(order);
  return order;
}

export async function updateOrderStatusInDb(orderId: string, status: Order['status']): Promise<boolean> {
  const now = new Date().toISOString();
  const timelineEvent: OrderTimelineEvent = {
    status,
    timestamp: now,
    note: `Status updated to ${status} at Himalluxe Dispatch Center, Patan`
  };

  if (isConnected && db) {
    try {
      await db.collection('orders').updateOne(
        { id: orderId },
        { 
          $set: { status },
          $push: { timeline: timelineEvent as any }
        }
      );
      return true;
    } catch (e) {
      console.error('[MongoDB Atlas] Error updating order status:', e);
      return false;
    }
  }

  const order = fallbackOrders.find(o => o.id === orderId);
  if (order) {
    order.status = status;
    order.timeline.push(timelineEvent);
    return true;
  }
  return false;
}

export async function getStockLogsFromDb(): Promise<StockAdjustmentLog[]> {
  if (isConnected && db) {
    try {
      const items = await db.collection<StockAdjustmentLog>('stock_adjustments').find({}).sort({ timestamp: -1 }).toArray();
      return items.map(({ _id, ...rest }: any) => rest as StockAdjustmentLog);
    } catch (e) {
      console.error('[MongoDB Atlas] Error getting stock logs:', e);
    }
  }
  return fallbackStockLogs;
}
