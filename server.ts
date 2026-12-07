import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import { createServer as createHttpServer } from 'node:http';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoClient } from 'mongodb';
import type { Db, Collection } from 'mongodb';
import { v2 as cloudinary } from 'cloudinary';
import { createServer as createViteServer } from 'vite';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '3000', 10);

// Configure Cloudinary
const isCloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME && 
  process.env.CLOUDINARY_API_KEY && 
  process.env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
  console.log(`[Cloudinary] Configured for cloud: ${process.env.CLOUDINARY_CLOUD_NAME}`);
} else {
  console.log('[Cloudinary] Notice: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are not yet set in environment.');
}

// ----------------- MONGODB CONNECTION & MANAGER -----------------
let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let isMongoConnecting = false;
let mongoConnectionError: string | null = null;
const PRODUCT_CATALOG_REVISION = 'product-assets-v1';

// Initial Fallback / Seed Catalog Data (Authentic Himalayan Collection)
import { 
  INITIAL_PRODUCTS, 
  INITIAL_ORDERS, 
  INITIAL_STOCK_ADJUSTMENTS, 
  INITIAL_DISCOUNTS, 
  INITIAL_NOTIFICATIONS 
} from './src/services/initialData.ts';

// In-Memory state mirroring for resilience and instant responsiveness
let localProducts = [...INITIAL_PRODUCTS];
let localOrders = [...INITIAL_ORDERS];
let localStockAdjustments = [...INITIAL_STOCK_ADJUSTMENTS];
let localDiscounts = [...INITIAL_DISCOUNTS];
let localNotifications = [...INITIAL_NOTIFICATIONS];

function cleanMongoUri(raw?: string): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim();
  // Strip accidental key name prefixes if pasted with variable name
  cleaned = cleaned.replace(/^MONGODB_URI[:=\s]+/i, '');
  // Strip surrounding quotes
  cleaned = cleaned.replace(/^['"](.*)['"]$/, '$1').trim();
  return cleaned;
}

async function initMongoDB(uri?: string) {
  let connectionUri = cleanMongoUri(uri || process.env.MONGODB_URI);
  // Fallback to local MongoDB if not provided
  if (!connectionUri) {
    connectionUri = 'mongodb://localhost:27017/himalluxe';
    console.log('[MongoDB] No MONGODB_URI provided, falling back to local MongoDB:', connectionUri);
  }
  if (!connectionUri) {
    mongoConnectionError = 'MONGODB_URI not provided. Add MONGODB_URI in your environment or Admin settings.';
    console.log(`[MongoDB] ${mongoConnectionError}`);
    return false;
  }

  try {
    isMongoConnecting = true;
    mongoConnectionError = null;

    if (mongoClient) {
      try {
        await mongoClient.close();
      } catch (e) {
        // ignore
      }
    }

    console.log('[MongoDB] Connecting to MongoDB Atlas...');
    mongoClient = new MongoClient(connectionUri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 10000,
      maxPoolSize: 10
    });

    await mongoClient.connect();
    mongoDb = mongoClient.db();
    
    // Ping to verify
    await mongoDb.command({ ping: 1 });
    console.log(`[MongoDB] Connected successfully to database: ${mongoDb.databaseName}`);

    // Auto-seed collections if empty
    await seedMongoIfEmpty();
    await synchronizeProductCatalog();

    // Pull initial synced products from MongoDB to local memory
    await pullFromMongo();

    isMongoConnecting = false;
    return true;
  } catch (err: any) {
    isMongoConnecting = false;
    const rawMsg = err?.message || 'Failed to connect to MongoDB Atlas';
    if (rawMsg.includes('SSL alert number 80') || rawMsg.includes('alert internal error') || rawMsg.includes('ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR')) {
      mongoConnectionError = 'IP Access Denied (SSL Alert 80): In MongoDB Atlas -> Network Access, add IP Address 0.0.0.0/0 (Allow Access from Anywhere) to permit cloud connections.';
    } else {
      mongoConnectionError = rawMsg;
    }
    console.log(`[MongoDB] Atlas notice: ${mongoConnectionError}`);
    return false;
  }
}

async function seedMongoIfEmpty() {
  if (!mongoDb) return;
  try {
    const productsColl = mongoDb.collection('products');
    const count = await productsColl.countDocuments();
    if (count === 0) {
      console.log('[MongoDB] Seeding initial Himalayan products to MongoDB Atlas...');
      await productsColl.insertMany(INITIAL_PRODUCTS.map(p => ({
        ...p,
        _syncedAt: new Date().toISOString()
      })));
    }

    const ordersColl = mongoDb.collection('orders');
    const ordersCount = await ordersColl.countDocuments();
    if (ordersCount === 0) {
      await ordersColl.insertMany(INITIAL_ORDERS.map(o => ({
        ...o,
        _syncedAt: new Date().toISOString()
      })));
    }

    const stockColl = mongoDb.collection('stock_adjustments');
    const stockCount = await stockColl.countDocuments();
    if (stockCount === 0) {
      await stockColl.insertMany(INITIAL_STOCK_ADJUSTMENTS.map(s => ({
        ...s,
        _syncedAt: new Date().toISOString()
      })));
    }

    const discountColl = mongoDb.collection('discounts');
    const discCount = await discountColl.countDocuments();
    if (discCount === 0) {
      await discountColl.insertMany(INITIAL_DISCOUNTS.map(d => ({
        ...d,
        _syncedAt: new Date().toISOString()
      })));
    }
  } catch (seedErr) {
    console.warn('[MongoDB] Seeding check error:', seedErr);
  }
}

async function synchronizeProductCatalog() {
  if (!mongoDb) return;

  const productsColl = mongoDb.collection('products');
  for (const product of INITIAL_PRODUCTS) {
    const existing = await productsColl.findOne(
      { id: product.id },
      { projection: { _catalogRevision: 1, image: 1, images: 1 } }
    );
    if (
      existing?._catalogRevision === PRODUCT_CATALOG_REVISION
      && Array.isArray(existing.images)
      && existing.images.length > 0
    ) continue;

    const updateFields = {
      name: product.name,
      subtitle: product.subtitle,
      description: product.description,
      category: product.category,
      image: existing?.image || product.image,
      images: existing?.images?.length
        ? existing.images
        : product.images?.length ? product.images : [product.image],
      origin: product.origin,
      benefits: product.benefits,
      ritual: product.ritual,
      ingredients: product.ingredients,
      labTested: product.labTested,
      _catalogRevision: PRODUCT_CATALOG_REVISION,
      _updatedAt: new Date().toISOString()
    };

    const update = {
      $set: updateFields,
      $unset: {
        altitude: '',
        purityGrade: '',
        harvestSeason: ''
      }
    };

    const picturedSizeVariant = product.id === 'prod-pollen-03'
      ? product.variants.find(variant => variant.id === 'var-pol-150g')
      : undefined;

    if (picturedSizeVariant) {
      await productsColl.updateOne(
        { id: product.id },
        {
          ...update,
          $set: {
            ...updateFields,
            'variants.$[variant].name': picturedSizeVariant.name
          }
        },
        { arrayFilters: [{ 'variant.id': picturedSizeVariant.id }] }
      );
    } else {
      await productsColl.updateOne({ id: product.id }, update);
    }
  }

  const removedHoney = await productsColl.deleteOne({ id: 'prod-honey-02' });
  if (removedHoney.deletedCount > 0) {
    console.log('[MongoDB] Removed discontinued mountain honey product from the catalog.');
  }
}

async function pullFromMongo() {
  if (!mongoDb) return;
  try {
    const prods = await mongoDb.collection('products').find({}).toArray();
    if (prods.length > 0) {
      localProducts = prods.map((doc: any) => {
        const { _id, _syncedAt, _catalogRevision, ...prod } = doc;
        return prod;
      });
    }

    const ords = await mongoDb.collection('orders').find({}).toArray();
    if (ords.length > 0) {
      localOrders = ords.map((doc: any) => {
        const { _id, _syncedAt, ...ord } = doc;
        return ord;
      });
    }

    const logs = await mongoDb.collection('stock_adjustments').find({}).sort({ timestamp: -1 }).toArray();
    if (logs.length > 0) {
      localStockAdjustments = logs.map((doc: any) => {
        const { _id, _syncedAt, ...log } = doc;
        return log;
      });
    }
  } catch (err) {
    console.warn('[MongoDB] Pull data error:', err);
  }
}

// ----------------- EXPRESS APPLICATION SETUP -----------------
async function createServer() {
  const app = express();
  const httpServer = createHttpServer(app);

  // Allow larger payload for high-res images to Cloudinary
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Auto-attempt MongoDB connection on startup if env var exists
  initMongoDB().catch(() => {});

  // ----------------- API ENDPOINTS -----------------

  // 1. Health & Connection Status
  app.get('/api/status', async (req: Request, res: Response) => {
    let mongoConnected = false;
    let counts = {
      products: localProducts.length,
      orders: localOrders.length,
      stockLogs: localStockAdjustments.length
    };

    if (mongoDb) {
      try {
        await mongoDb.command({ ping: 1 });
        mongoConnected = true;
        counts.products = await mongoDb.collection('products').countDocuments();
        counts.orders = await mongoDb.collection('orders').countDocuments();
        counts.stockLogs = await mongoDb.collection('stock_adjustments').countDocuments();
      } catch (e: any) {
        mongoConnected = false;
        mongoConnectionError = e?.message || 'Ping failed';
      }
    }

    const rawUri = cleanMongoUri(process.env.MONGODB_URI);
    const maskedUri = rawUri ? rawUri.replace(/:([^@/:]+)@/, ':****@') : undefined;
    const hostName = rawUri && rawUri.includes('@') ? rawUri.split('@')[1]?.split('/')[0] : undefined;

    res.json({
      status: 'ok',
      mongodb: {
        connected: mongoConnected,
        state: mongoConnected ? 'connected' : isMongoConnecting ? 'connecting' : rawUri ? 'disconnected' : 'not_configured',
        database: mongoDb?.databaseName || undefined,
        host: hostName,
        activeUriMasked: maskedUri,
        productsCount: counts.products,
        ordersCount: counts.orders,
        stockLogsCount: counts.stockLogs,
        message: mongoConnected 
          ? `Connected to MongoDB Atlas (${mongoDb?.databaseName})` 
          : (mongoConnectionError || 'MongoDB URI not configured')
      },
      cloudinary: {
        configured: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET),
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || undefined,
        message: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)
          ? `Cloudinary active for cloud: ${process.env.CLOUDINARY_CLOUD_NAME}`
          : 'CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET not set in environment.'
      }
    });
  });

  // Reconnect to MongoDB
  app.post('/api/reconnect-mongodb', async (req: Request, res: Response) => {
    try {
      const success = await initMongoDB();
      return res.json({
        success,
        message: success 
          ? `Successfully reconnected to MongoDB Atlas (${mongoDb?.databaseName})` 
          : (mongoConnectionError || 'Could not connect to MongoDB Atlas')
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err?.message || 'Reconnect attempt failed'
      });
    }
  });

  // 2. Direct Cloudinary Image Upload
  app.post('/api/upload-image', async (req: Request, res: Response) => {
    try {
      const { image, folder } = req.body;
      if (!image) {
        return res.status(400).json({ error: 'Image data is required (base64 Data URL or remote URL)' });
      }

      // Check if Cloudinary is configured
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
        // Return clear diagnostic response with fallback data URL so UI doesn't break
        return res.status(200).json({
          success: true,
          url: image, // Use image directly as fallback
          fallback: true,
          message: 'Cloudinary environment variables not detected. Saved image directly. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to enable Cloudinary CDN.'
        });
      }

      // Upload to Cloudinary
      const uploadResponse = await cloudinary.uploader.upload(image, {
        folder: folder || 'himalluxe/products',
        resource_type: 'image',
        transformation: [
          { quality: 'auto', fetch_format: 'auto' }
        ]
      });

      console.log(`[Cloudinary] Uploaded image successfully: ${uploadResponse.secure_url}`);

      return res.json({
        success: true,
        url: uploadResponse.secure_url,
        secure_url: uploadResponse.secure_url,
        public_id: uploadResponse.public_id,
        format: uploadResponse.format,
        width: uploadResponse.width,
        height: uploadResponse.height
      });
    } catch (uploadErr: any) {
      console.error('[Cloudinary] Upload error:', uploadErr);
      return res.status(500).json({
        success: false,
        error: uploadErr?.message || 'Failed to upload image to Cloudinary'
      });
    }
  });

  // 3. Products Endpoints (Sync with MongoDB Atlas)
  app.get('/api/products', async (req: Request, res: Response) => {
    try {
      if (mongoDb) {
        const docs = await mongoDb.collection('products').find({}).toArray();
        if (docs.length > 0) {
          const prods = docs.map((doc: any) => {
            const { _id, _syncedAt, _catalogRevision, ...p } = doc;
            return p;
          });
          localProducts = prods;
          return res.json({ products: prods, source: 'mongodb' });
        }
      }
      return res.json({ products: localProducts, source: 'local' });
    } catch (err: any) {
      console.error('[Products] Fetch error:', err);
      return res.json({ products: localProducts, source: 'fallback' });
    }
  });

  app.post('/api/products', async (req: Request, res: Response) => {
    try {
      const product = req.body;
      if (!product || !product.id || !product.name) {
        return res.status(400).json({ error: 'Valid product id and name are required' });
      }

      // 1. Update local memory
      const idx = localProducts.findIndex(p => p.id === product.id);
      if (idx >= 0) {
        localProducts[idx] = product;
      } else {
        localProducts.unshift(product);
      }

      // 2. Sync to MongoDB Atlas
      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await mongoDb.collection('products').updateOne(
            { id: product.id },
            { $set: { ...product, _updatedAt: new Date().toISOString() } },
            { upsert: true }
          );
          mongodbSynced = true;
          console.log(`[MongoDB] Synced product "${product.name}" (${product.id}) to Atlas`);
        } catch (dbErr) {
          console.error('[MongoDB] Product sync error:', dbErr);
        }
      }

      return res.json({
        success: true,
        product,
        mongodbSynced
      });
    } catch (err: any) {
      console.error('[Products] Save error:', err);
      return res.status(500).json({ error: err?.message || 'Failed to save product' });
    }
  });

  app.delete('/api/products/:id', async (req: Request, res: Response) => {
    try {
      const id = req.params.id;
      localProducts = localProducts.filter(p => p.id !== id);

      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await mongoDb.collection('products').deleteOne({ id });
          mongodbSynced = true;
          console.log(`[MongoDB] Deleted product (${id}) from Atlas`);
        } catch (dbErr) {
          console.error('[MongoDB] Product delete error:', dbErr);
        }
      }

      return res.json({ success: true, mongodbSynced });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Failed to delete product' });
    }
  });

  // 4. Inventory Stock Adjustments (Sync with MongoDB Atlas)
  app.post('/api/inventory/adjust', async (req: Request, res: Response) => {
    try {
      const { productId, changeAmount, reason, note } = req.body;
      if (!productId || typeof changeAmount !== 'number') {
        return res.status(400).json({ error: 'productId and changeAmount are required' });
      }

      const product = localProducts.find(p => p.id === productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const newStock = Math.max(0, product.stock + changeAmount);
      product.stock = newStock;

      const log = {
        id: 'adj-' + Date.now(),
        productId,
        productName: product.name,
        changeAmount,
        newStock,
        reason: reason || 'Audit Adjustment',
        timestamp: new Date().toISOString(),
        note
      };
      localStockAdjustments.unshift(log);

      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await mongoDb.collection('products').updateOne(
            { id: productId },
            { $set: { stock: newStock, _updatedAt: new Date().toISOString() } }
          );
          await mongoDb.collection('stock_adjustments').insertOne(log);
          mongodbSynced = true;
          console.log(`[MongoDB] Adjusted stock for "${product.name}": ${newStock} units`);
        } catch (dbErr) {
          console.error('[MongoDB] Stock adjustment error:', dbErr);
        }
      }

      return res.json({
        success: true,
        newStock,
        log,
        mongodbSynced
      });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Stock adjustment failed' });
    }
  });

  app.put('/api/inventory/threshold', async (req: Request, res: Response) => {
    try {
      const { productId, lowStockThreshold } = req.body;
      const product = localProducts.find(p => p.id === productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });

      product.lowStockThreshold = lowStockThreshold;

      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await mongoDb.collection('products').updateOne(
            { id: productId },
            { $set: { lowStockThreshold, _updatedAt: new Date().toISOString() } }
          );
          mongodbSynced = true;
        } catch (dbErr) {
          console.error('[MongoDB] Threshold update error:', dbErr);
        }
      }

      return res.json({ success: true, mongodbSynced });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Threshold update failed' });
    }
  });

  app.get('/api/inventory/logs', async (req: Request, res: Response) => {
    try {
      if (mongoDb) {
        const docs = await mongoDb.collection('stock_adjustments').find({}).sort({ timestamp: -1 }).toArray();
        if (docs.length > 0) {
          localStockAdjustments = docs.map((d: any) => {
            const { _id, ...rest } = d;
            return rest;
          });
        }
      }
      return res.json({ logs: localStockAdjustments });
    } catch (err: any) {
      return res.json({ logs: localStockAdjustments });
    }
  });

  // 5. Orders Endpoints (Sync with MongoDB Atlas)
  app.get('/api/orders', async (req: Request, res: Response) => {
    try {
      if (mongoDb) {
        const docs = await mongoDb.collection('orders').find({}).sort({ date: -1 }).toArray();
        if (docs.length > 0) {
          localOrders = docs.map((d: any) => {
            const { _id, ...rest } = d;
            return rest;
          });
        }
      }
      return res.json({ orders: localOrders });
    } catch (err: any) {
      return res.json({ orders: localOrders });
    }
  });

  app.post('/api/orders', async (req: Request, res: Response) => {
    try {
      const params = req.body;
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const newOrderId = `HL-${new Date().getFullYear()}-${randomSuffix}`;

      const newOrder = {
        id: newOrderId,
        date: new Date().toISOString(),
        customer: params.customer,
        items: params.items,
        subtotal: params.subtotal,
        discountAmount: params.discountAmount || 0,
        discountCode: params.discountCode,
        shippingFee: params.shippingFee || 0,
        totalAmount: params.totalAmount,
        paymentMethod: params.paymentMethod,
        paymentStatus: params.paymentMethod === 'cash_on_delivery' ? 'pending' : 'paid',
        status: 'Pending',
        timeline: [
          {
            status: 'Pending',
            timestamp: new Date().toISOString(),
            note: 'Order submitted online by customer'
          }
        ]
      };

      localOrders.unshift(newOrder as any);

      // Decrement product stocks
      for (const item of (params.items || [])) {
        const prod = localProducts.find(p => p.id === item.productId);
        if (prod) {
          prod.stock = Math.max(0, prod.stock - item.quantity);
        }
      }

      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await mongoDb.collection('orders').insertOne(newOrder);
          // Update stocks in MongoDB
          for (const item of (params.items || [])) {
            await mongoDb.collection('products').updateOne(
              { id: item.productId },
              { $inc: { stock: -item.quantity } }
            );
          }
          mongodbSynced = true;
          console.log(`[MongoDB] New customer order ${newOrderId} saved to Atlas`);
        } catch (dbErr) {
          console.error('[MongoDB] Order save error:', dbErr);
        }
      }

      return res.json({ success: true, order: newOrder, mongodbSynced });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Failed to create order' });
    }
  });

  app.put('/api/orders/:id/status', async (req: Request, res: Response) => {
    try {
      const orderId = req.params.id;
      const { status, trackingNumber } = req.body;
      const order = localOrders.find(o => o.id === orderId);
      if (!order) return res.status(404).json({ error: 'Order not found' });

      order.status = status;
      if (trackingNumber) order.trackingNumber = trackingNumber;
      if (status === 'Delivered') order.paymentStatus = 'paid';

      order.timeline.push({
        status,
        timestamp: new Date().toISOString(),
        note: `Dispensary updated status to ${status}`
      });

      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await mongoDb.collection('orders').updateOne(
            { id: orderId },
            { $set: { status, trackingNumber: order.trackingNumber, paymentStatus: order.paymentStatus, timeline: order.timeline } }
          );
          mongodbSynced = true;
        } catch (dbErr) {
          console.error('[MongoDB] Order status update error:', dbErr);
        }
      }

      return res.json({ success: true, order, mongodbSynced });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Status update failed' });
    }
  });

  // 6. Test & Sync MongoDB Atlas Connection Dynamically
  app.post('/api/config/test-mongodb', async (req: Request, res: Response) => {
    const { uri } = req.body;
    if (!uri) return res.status(400).json({ error: 'MongoDB URI is required' });

    try {
      const success = await initMongoDB(uri);
      if (success && mongoDb) {
        const productsCount = await mongoDb.collection('products').countDocuments();
        return res.json({
          success: true,
          message: `Successfully connected to MongoDB Atlas! Database: ${mongoDb.databaseName}`,
          database: mongoDb.databaseName,
          productsCount
        });
      } else {
        return res.status(400).json({
          success: false,
          error: mongoConnectionError || 'Could not connect to MongoDB Atlas'
        });
      }
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        error: err?.message || 'Connection test failed'
      });
    }
  });

  app.post('/api/config/sync-to-mongodb', async (req: Request, res: Response) => {
    if (!mongoDb) {
      return res.status(400).json({ error: 'MongoDB Atlas is not currently connected' });
    }

    try {
      // Sync products
      const pColl = mongoDb.collection('products');
      for (const p of localProducts) {
        await pColl.updateOne(
          { id: p.id },
          { $set: { ...p, _syncedAt: new Date().toISOString() } },
          { upsert: true }
        );
      }

      // Sync stock adjustments
      const sColl = mongoDb.collection('stock_adjustments');
      for (const s of localStockAdjustments) {
        await sColl.updateOne(
          { id: s.id },
          { $set: { ...s, _syncedAt: new Date().toISOString() } },
          { upsert: true }
        );
      }

      // Sync orders
      const oColl = mongoDb.collection('orders');
      for (const o of localOrders) {
        await oColl.updateOne(
          { id: o.id },
          { $set: { ...o, _syncedAt: new Date().toISOString() } },
          { upsert: true }
        );
      }

      return res.json({
        success: true,
        message: 'Successfully synced all local store items to MongoDB Atlas collections!',
        counts: {
          products: localProducts.length,
          orders: localOrders.length,
          stockLogs: localStockAdjustments.length
        }
      });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Sync failed' });
    }
  });

  // ----------------- VITE MIDDLEWARE (DEV) / STATIC (PROD) -----------------
  if (process.env.NODE_ENV === 'production') {
    // In production, serve built assets from the dist folder
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        allowedHosts: ['.trycloudflare.com']
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  httpServer.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[Server] Port ${PORT} is already in use. Stop the other server or set PORT to an available port.`);
    } else {
      console.error('[Server] Failed to start:', err);
    }
    process.exit(1);
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Himalluxe frontend running at http://localhost:${PORT}`);
    console.log(`Himalluxe backend API running at http://localhost:${PORT}/api`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
});
