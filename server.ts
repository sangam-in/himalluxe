import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import dotenv from 'dotenv';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';
import type { Db } from 'mongodb';
import { v2 as cloudinary } from 'cloudinary';
import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_STOCK_ADJUSTMENTS,
  INITIAL_DISCOUNTS,
  PREVIOUS_DEFAULT_PRODUCT_PRICES
} from './src/services/initialData.ts';
import type { OrderStatus } from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = parseInt(process.env.PORT || '3000', 10);
const LOCAL_FALLBACK_MONGO_URI = 'mongodb://localhost:27017/himalluxe';
const PRODUCT_CATALOG_REVISION = 'product-prices-v2';
const VALID_ORDER_STATUSES: ReadonlySet<OrderStatus> = new Set([
  'Pending',
  'Confirmed',
  'Processing',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
]);

const CLOUDINARY_PLACEHOLDERS = new Set([
  'your_cloud_name',
  'your_api_key',
  'your_api_secret',
  'YOUR_CLOUD_NAME',
  'YOUR_CLOUDINARY_API_KEY',
  'YOUR_CLOUDINARY_API_SECRET'
]);

function hasConfiguredCloudinary(): boolean {
  const name = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const key = process.env.CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();
  return Boolean(
    name &&
    key &&
    secret &&
    !CLOUDINARY_PLACEHOLDERS.has(name) &&
    !CLOUDINARY_PLACEHOLDERS.has(key) &&
    !CLOUDINARY_PLACEHOLDERS.has(secret)
  );
}

if (hasConfiguredCloudinary()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
  console.log(`[Cloudinary] Configured for cloud: ${process.env.CLOUDINARY_CLOUD_NAME}`);
} else {
  console.log('[Cloudinary] Not configured; local image fallback active.');
}

// ----------------- GMAIL SMTP NOTIFICATION MANAGER -----------------
const GMAIL_PLACEHOLDERS = new Set([
  'your_gmail@gmail.com',
  'your-email@gmail.com',
  'your_app_password',
  'YOUR_GMAIL_USER',
  'YOUR_GMAIL_APP_PASSWORD'
]);

let gmailTransporter: Transporter | null = null;

function getGmailCredentials(): { user: string; pass: string; adminNotifyEmail: string } | null {
  const user = process.env.GMAIL_USER?.trim();
  const rawPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '').trim();
  if (!user || !rawPass || GMAIL_PLACEHOLDERS.has(user) || GMAIL_PLACEHOLDERS.has(rawPass)) {
    return null;
  }
  const adminNotifyEmail = process.env.ADMIN_NOTIFY_EMAIL?.trim() || user;
  return { user, pass: rawPass, adminNotifyEmail };
}

function getGmailTransporter(): { transporter: Transporter; user: string; adminNotifyEmail: string } | null {
  const creds = getGmailCredentials();
  if (!creds) return null;
  if (!gmailTransporter) {
    gmailTransporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: creds.user, pass: creds.pass }
    });
  }
  return { transporter: gmailTransporter, ...creds };
}

if (getGmailCredentials()) {
  console.log(`[Gmail] Order notifications enabled via ${getGmailCredentials()!.user}`);
} else {
  console.log('[Gmail] Not configured; set GMAIL_USER and GMAIL_APP_PASSWORD to enable order emails.');
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(email: unknown): email is string {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function buildOrderEmailHtml(order: any, isOwnerAlert: boolean): string {
  const itemsRows = (order.items || [])
    .map(
      (item: any) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #EAE6DF;">${escapeHtml(item.productName)} <span style="color:#7A8074;">(${escapeHtml(item.variantName)})</span></td>
          <td style="padding:8px 12px;border-bottom:1px solid #EAE6DF;text-align:center;">${Number(item.quantity) || 1}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #EAE6DF;text-align:right;">Rs. ${(Number(item.totalPrice) || 0).toLocaleString()}</td>
        </tr>`
    )
    .join('');

  const paymentLabel =
    order.paymentMethod === 'online_payment'
      ? 'Online Payment (Fonepay / eSewa / WhatsApp)'
      : 'Cash on Delivery';

  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#FBF9F5;border:1px solid #EAE6DF;border-radius:12px;overflow:hidden;color:#1C1E1B;">
      <div style="background:#1C3F30;color:#FBF9F5;padding:20px 24px;">
        <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C89B53;">HIMALLUXE DISPENSARY</div>
        <h2 style="margin:6px 0 0;font-size:20px;font-weight:600;">
          ${isOwnerAlert ? `New Order Received: ${escapeHtml(order.id)}` : `Order Confirmed: ${escapeHtml(order.id)}`}
        </h2>
      </div>
      <div style="padding:20px 24px;font-size:13px;line-height:1.5;">
        <p style="margin-top:0;">
          ${
            isOwnerAlert
              ? `A new order was placed by <strong>${escapeHtml(order.customer?.name)}</strong>.`
              : `Namaste <strong>${escapeHtml(order.customer?.name)}</strong>, thank you for ordering from Himalluxe.`
          }
        </p>
        <div style="background:#FFFFFF;border:1px solid #EAE6DF;border-radius:8px;padding:12px 16px;margin-bottom:16px;">
          <div><strong>Order ID:</strong> ${escapeHtml(order.id)}</div>
          <div><strong>Customer:</strong> ${escapeHtml(order.customer?.name)} (${escapeHtml(order.customer?.phone)})</div>
          ${order.customer?.email ? `<div><strong>Email:</strong> ${escapeHtml(order.customer.email)}</div>` : ''}
          <div><strong>Delivery Address:</strong> ${escapeHtml(order.customer?.address)}, ${escapeHtml(order.customer?.city)}</div>
          ${order.customer?.notes ? `<div><strong>Notes:</strong> ${escapeHtml(order.customer.notes)}</div>` : ''}
          <div><strong>Payment:</strong> ${escapeHtml(paymentLabel)}</div>
        </div>
        <table style="width:100%;border-collapse:collapse;background:#FFFFFF;border:1px solid #EAE6DF;border-radius:8px;overflow:hidden;">
          <thead>
            <tr style="background:#F4F1EA;text-align:left;font-size:11px;text-transform:uppercase;color:#7A8074;">
              <th style="padding:8px 12px;">Item</th>
              <th style="padding:8px 12px;text-align:center;">Qty</th>
              <th style="padding:8px 12px;text-align:right;">Price</th>
            </tr>
          </thead>
          <tbody>${itemsRows}</tbody>
        </table>
        <div style="margin-top:12px;text-align:right;font-size:14px;">
          ${order.discountAmount > 0 ? `<div style="color:#1C3F30;">Discount (${escapeHtml(order.discountCode || '')}): - Rs. ${Number(order.discountAmount).toLocaleString()}</div>` : ''}
          <div>Shipping: ${order.shippingFee === 0 ? 'Complimentary' : `Rs. ${Number(order.shippingFee).toLocaleString()}`}</div>
          <div style="font-size:16px;font-weight:700;color:#1C3F30;margin-top:4px;">Total: Rs. ${Number(order.totalAmount).toLocaleString()}</div>
        </div>
      </div>
    </div>
  `;
}

async function sendOrderEmails(
  order: any,
  notificationConfig?: { adminEmail?: string; notifyOnNewOrder?: boolean; autoOrderConfirm?: boolean }
) {
  const mailer = getGmailTransporter();
  if (!mailer) return;

  const ownerTarget =
    process.env.ADMIN_NOTIFY_EMAIL?.trim() ||
    (isValidEmail(notificationConfig?.adminEmail) ? notificationConfig!.adminEmail.trim() : mailer.adminNotifyEmail);

  const tasks: Promise<unknown>[] = [];

  if (notificationConfig?.notifyOnNewOrder !== false && isValidEmail(ownerTarget)) {
    const itemsSummary = (order.items || [])
      .map((i: any) => `- ${i.quantity}x ${i.productName} (${i.variantName}): Rs. ${i.totalPrice}`)
      .join('\n');

    tasks.push(
      mailer.transporter
        .sendMail({
          from: `"Himalluxe Orders" <${mailer.user}>`,
          to: ownerTarget,
          ...(isValidEmail(order.customer?.email) ? { replyTo: order.customer.email.trim() } : {}),
          subject: `New Order ${order.id} — Rs. ${Number(order.totalAmount).toLocaleString()} (${order.customer?.name || 'Customer'})`,
          text: `New Himalluxe Order ${order.id}\nCustomer: ${order.customer?.name} (${order.customer?.phone})\nAddress: ${order.customer?.address}, ${order.customer?.city}\n\nItems:\n${itemsSummary}\n\nTotal: Rs. ${order.totalAmount}`,
          html: buildOrderEmailHtml(order, true)
        })
        .then(() => console.log(`[Gmail] Owner notification sent to ${ownerTarget} for order ${order.id}`))
        .catch((err) => console.error(`[Gmail] Owner notification failed for ${order.id}:`, err?.message || err))
    );
  }

  if (notificationConfig?.autoOrderConfirm !== false && isValidEmail(order.customer?.email)) {
    tasks.push(
      mailer.transporter
        .sendMail({
          from: `"Himalluxe Nepal" <${mailer.user}>`,
          to: order.customer.email.trim(),
          subject: `Himalluxe Order Confirmed (${order.id})`,
          text: `Namaste ${order.customer.name},\n\nThank you for your Himalluxe order ${order.id}. Total Payable: Rs. ${order.totalAmount}.\nDelivery Address: ${order.customer.address}, ${order.customer.city}.`,
          html: buildOrderEmailHtml(order, false)
        })
        .then(() => console.log(`[Gmail] Customer confirmation sent to ${order.customer.email} for order ${order.id}`))
        .catch((err) => console.error(`[Gmail] Customer email failed for ${order.id}:`, err?.message || err))
    );
  }

  await Promise.allSettled(tasks);
}

// ----------------- MONGODB CONNECTION & MANAGER -----------------
let mongoClient: MongoClient | null = null;
let mongoDb: Db | null = null;
let isMongoConnecting = false;
let mongoConnectionError: string | null = null;
let activeMongoUri: string | undefined;

// Deep-cloned in-memory fallback state so INITIAL_* seeds are never mutated
let localProducts = structuredClone(INITIAL_PRODUCTS);
let localOrders = structuredClone(INITIAL_ORDERS);
let localStockAdjustments = structuredClone(INITIAL_STOCK_ADJUSTMENTS);

function cleanMongoUri(raw?: string): string | undefined {
  if (!raw) return undefined;
  let cleaned = raw.trim();
  cleaned = cleaned.replace(/^MONGODB_URI[:=\s]+/i, '');
  cleaned = cleaned.replace(/^['"](.*)['"]$/, '$1').trim();
  return cleaned || undefined;
}

function parseMongoConnectionInfo(rawUri?: string): { maskedUri?: string; host?: string; label: string } {
  if (!rawUri) return { label: 'MongoDB' };
  const maskedUri = rawUri.replace(/:([^@/:]+)@/, ':****@');
  const isLocal = /^mongodb:\/\/(localhost|127\.0\.0\.1|\[::1\])/i.test(rawUri);
  let host: string | undefined;
  try {
    const normalized = rawUri.replace(/^mongodb(\+srv)?:\/\//i, 'http://');
    host = new URL(normalized).host || undefined;
  } catch {
    host = rawUri.includes('@') ? rawUri.split('@')[1]?.split('/')[0] : undefined;
  }
  return {
    maskedUri,
    host,
    label: isLocal ? 'Local MongoDB' : 'MongoDB Atlas'
  };
}

function stripMongoFields<T = Record<string, any>>(doc: Record<string, any>): T {
  const { _id, _syncedAt, _catalogRevision, _updatedAt, ...rest } = doc;
  return rest as T;
}

async function ensureMongoIndexes(db: Db) {
  const indexTasks = [
    db.collection('products').createIndex({ id: 1 }, { unique: true }),
    db.collection('orders').createIndex({ id: 1 }, { unique: true }),
    db.collection('orders').createIndex({ date: -1 }),
    db.collection('stock_adjustments').createIndex({ id: 1 }, { unique: true }),
    db.collection('stock_adjustments').createIndex({ timestamp: -1 }),
    db.collection('discounts').createIndex({ id: 1 }, { unique: true })
  ];
  await Promise.allSettled(indexTasks);
}

async function initMongoDB(uri?: string): Promise<boolean> {
  const connectionUri = cleanMongoUri(uri || process.env.MONGODB_URI) || LOCAL_FALLBACK_MONGO_URI;
  const info = parseMongoConnectionInfo(connectionUri);

  try {
    isMongoConnecting = true;
    mongoConnectionError = null;

    if (mongoClient) {
      await mongoClient.close().catch(() => {});
      mongoClient = null;
      mongoDb = null;
    }

    console.log(`[MongoDB] Connecting to ${info.label}...`);
    const nextClient = new MongoClient(connectionUri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 10000,
      maxPoolSize: 10
    });

    await nextClient.connect();
    const nextDb = nextClient.db();
    await nextDb.command({ ping: 1 });

    mongoClient = nextClient;
    mongoDb = nextDb;
    activeMongoUri = connectionUri;
    console.log(`[MongoDB] Connected successfully to database: ${mongoDb.databaseName}`);

    await ensureMongoIndexes(mongoDb);
    await seedMongoIfEmpty();
    await synchronizeProductCatalog();
    await pullFromMongo();

    isMongoConnecting = false;
    return true;
  } catch (err: any) {
    isMongoConnecting = false;
    const rawMsg = err?.message || `Failed to connect to ${info.label}`;
    if (
      rawMsg.includes('SSL alert number 80') ||
      rawMsg.includes('alert internal error') ||
      rawMsg.includes('ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR')
    ) {
      mongoConnectionError =
        'IP Access Denied (SSL Alert 80): In MongoDB Atlas -> Network Access, add IP Address 0.0.0.0/0 (Allow Access from Anywhere) to permit cloud connections.';
    } else {
      mongoConnectionError = rawMsg;
    }
    console.log(`[MongoDB] Connection notice: ${mongoConnectionError}`);
    return false;
  }
}

async function seedMongoIfEmpty() {
  if (!mongoDb) return;
  try {
    const now = new Date().toISOString();
    const collections = [
      { name: 'products', data: INITIAL_PRODUCTS },
      { name: 'orders', data: INITIAL_ORDERS },
      { name: 'stock_adjustments', data: INITIAL_STOCK_ADJUSTMENTS },
      { name: 'discounts', data: INITIAL_DISCOUNTS }
    ] as const;

    await Promise.all(
      collections.map(async ({ name, data }) => {
        const coll = mongoDb!.collection(name);
        if ((await coll.countDocuments()) === 0 && data.length > 0) {
          console.log(`[MongoDB] Seeding initial ${name}...`);
          await coll.insertMany(data.map((item) => ({ ...item, _syncedAt: now })));
        }
      })
    );
  } catch (seedErr) {
    console.warn('[MongoDB] Seeding check error:', seedErr);
  }
}

async function synchronizeProductCatalog() {
  if (!mongoDb) return;

  const productsColl = mongoDb.collection('products');
  const existingDocs = await productsColl
    .find(
      { id: { $in: INITIAL_PRODUCTS.map((p) => p.id) } },
      { projection: { id: 1, _catalogRevision: 1, image: 1, images: 1, basePrice: 1, salePrice: 1 } }
    )
    .toArray();
  const existingMap = new Map(existingDocs.map((doc: any) => [doc.id, doc]));

  for (const product of INITIAL_PRODUCTS) {
    const existing = existingMap.get(product.id);
    if (
      existing?._catalogRevision === PRODUCT_CATALOG_REVISION &&
      Array.isArray(existing.images) &&
      existing.images.length > 0
    ) {
      continue;
    }

    const previousDefaultPrices = PREVIOUS_DEFAULT_PRODUCT_PRICES[product.id];
    const hasPreviousDefaultPrices =
      previousDefaultPrices &&
      existing?.basePrice === previousDefaultPrices.basePrice &&
      existing?.salePrice === previousDefaultPrices.salePrice;

    const updateFields = {
      name: product.name,
      subtitle: product.subtitle,
      description: product.description,
      category: product.category,
      image: existing?.image || product.image,
      images: existing?.images?.length
        ? existing.images
        : product.images?.length
          ? product.images
          : [product.image],
      origin: product.origin,
      benefits: product.benefits,
      ritual: product.ritual,
      ingredients: product.ingredients,
      labTested: product.labTested,
      ...(hasPreviousDefaultPrices
        ? {
            basePrice: product.basePrice,
            ...(product.salePrice !== undefined ? { salePrice: product.salePrice } : {})
          }
        : {}),
      _catalogRevision: PRODUCT_CATALOG_REVISION,
      _updatedAt: new Date().toISOString()
    };

    const update = {
      $set: updateFields,
      $unset: {
        altitude: '',
        purityGrade: '',
        harvestSeason: '',
        ...(hasPreviousDefaultPrices && product.salePrice === undefined ? { salePrice: '' } : {})
      }
    };

    const picturedSizeVariant =
      product.id === 'prod-pollen-03'
        ? product.variants.find((variant) => variant.id === 'var-pol-150g')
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
    const [prods, ords, logs] = await Promise.all([
      mongoDb.collection('products').find({}).toArray(),
      mongoDb.collection('orders').find({}).sort({ date: -1 }).toArray(),
      mongoDb.collection('stock_adjustments').find({}).sort({ timestamp: -1 }).toArray()
    ]);

    if (prods.length > 0) {
      localProducts = prods.map((doc: any) => stripMongoFields(doc));
    }
    if (ords.length > 0) {
      localOrders = ords.map((doc: any) => stripMongoFields(doc));
    }
    if (logs.length > 0) {
      localStockAdjustments = logs.map((doc: any) => stripMongoFields(doc));
    }
  } catch (err) {
    console.warn('[MongoDB] Pull data error:', err);
  }
}

function generateOrderId(): string {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `HL-${new Date().getFullYear()}-${randomSuffix}`;
}

// ----------------- EXPRESS APPLICATION SETUP -----------------
async function createAppServer() {
  const app = express();
  const httpServer = createHttpServer(app);

  app.disable('x-powered-by');
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Allow larger payloads only on the image upload route; keep standard routes lean
  app.use('/api/upload-image', express.json({ limit: '15mb' }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  initMongoDB().catch(() => {});

  // ----------------- API ENDPOINTS -----------------

  // Lightweight health check for uptime monitoring
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  // 1. Health & Connection Status
  app.get('/api/status', async (_req: Request, res: Response) => {
    let mongoConnected = false;
    const counts = {
      products: localProducts.length,
      orders: localOrders.length,
      stockLogs: localStockAdjustments.length
    };

    if (mongoDb) {
      try {
        await mongoDb.command({ ping: 1 });
        mongoConnected = true;
        const [productsCount, ordersCount, stockLogsCount] = await Promise.all([
          mongoDb.collection('products').countDocuments(),
          mongoDb.collection('orders').countDocuments(),
          mongoDb.collection('stock_adjustments').countDocuments()
        ]);
        counts.products = productsCount;
        counts.orders = ordersCount;
        counts.stockLogs = stockLogsCount;
      } catch (e: any) {
        mongoConnected = false;
        mongoConnectionError = e?.message || 'Ping failed';
      }
    }

    const effectiveUri = activeMongoUri || cleanMongoUri(process.env.MONGODB_URI) || LOCAL_FALLBACK_MONGO_URI;
    const uriInfo = parseMongoConnectionInfo(effectiveUri);
    const cloudinaryConfigured = hasConfiguredCloudinary();
    const gmailCreds = getGmailCredentials();

    res.json({
      status: 'ok',
      mongodb: {
        connected: mongoConnected,
        state: mongoConnected ? 'connected' : isMongoConnecting ? 'connecting' : 'disconnected',
        database: mongoDb?.databaseName || undefined,
        host: uriInfo.host,
        activeUriMasked: uriInfo.maskedUri,
        productsCount: counts.products,
        ordersCount: counts.orders,
        stockLogsCount: counts.stockLogs,
        message: mongoConnected
          ? `Connected to ${uriInfo.label} (${mongoDb?.databaseName})`
          : (mongoConnectionError || 'MongoDB disconnected')
      },
      cloudinary: {
        configured: cloudinaryConfigured,
        cloudName: cloudinaryConfigured ? process.env.CLOUDINARY_CLOUD_NAME : undefined,
        message: cloudinaryConfigured
          ? `Cloudinary active for cloud: ${process.env.CLOUDINARY_CLOUD_NAME}`
          : 'CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET not set in environment.'
      },
      gmail: {
        configured: Boolean(gmailCreds),
        senderEmail: gmailCreds?.user,
        notifyEmail: gmailCreds?.adminNotifyEmail,
        message: gmailCreds
          ? `Gmail SMTP active via ${gmailCreds.user}`
          : 'GMAIL_USER and GMAIL_APP_PASSWORD not set in environment.'
      }
    });
  });

  // Test Gmail SMTP configuration
  app.post('/api/notifications/test-email', async (req: Request, res: Response) => {
    const mailer = getGmailTransporter();
    if (!mailer) {
      return res.status(400).json({
        success: false,
        message: 'Gmail not configured. Add GMAIL_USER and GMAIL_APP_PASSWORD in .env or host environment variables.'
      });
    }

    const recipient = isValidEmail(req.body?.to) ? req.body.to.trim() : mailer.adminNotifyEmail;
    try {
      await mailer.transporter.sendMail({
        from: `"Himalluxe Dispensary" <${mailer.user}>`,
        to: recipient,
        subject: 'Himalluxe Gmail Order Notification Test',
        text: `Success! Your Himalluxe store is ready to send automatic Gmail notifications to ${recipient} whenever orders are placed.`,
        html: `<div style="font-family:Arial,sans-serif;padding:20px;background:#FBF9F5;border:1px solid #EAE6DF;border-radius:10px;"><h3 style="color:#1C3F30;margin-top:0;">Himalluxe Gmail Notifications Active</h3><p>Your store is connected via <strong>${escapeHtml(mailer.user)}</strong> and will notify <strong>${escapeHtml(recipient)}</strong> when new orders arrive.</p></div>`
      });
      return res.json({
        success: true,
        message: `Test notification sent to ${recipient}! Check your inbox.`
      });
    } catch (err: any) {
      console.error('[Gmail] Test email failed:', err);
      return res.status(500).json({
        success: false,
        message: err?.message || 'Failed to send test email via Gmail SMTP'
      });
    }
  });

  // Reconnect to MongoDB
  app.post('/api/reconnect-mongodb', async (_req: Request, res: Response) => {
    try {
      const success = await initMongoDB();
      const info = parseMongoConnectionInfo(activeMongoUri || cleanMongoUri(process.env.MONGODB_URI));
      return res.json({
        success,
        message: success
          ? `Successfully reconnected to ${info.label} (${mongoDb?.databaseName})`
          : (mongoConnectionError || 'Could not connect to MongoDB')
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
      const { image, folder } = req.body ?? {};
      if (typeof image !== 'string' || !image.trim()) {
        return res.status(400).json({ error: 'Image data is required (base64 Data URL or remote URL)' });
      }
      if (!/^(data:image\/[a-zA-Z0-9+.-]+;base64,|https?:\/\/)/i.test(image.trim())) {
        return res.status(400).json({ error: 'Unsupported image format. Provide a base64 image Data URL or HTTP(S) URL.' });
      }

      if (!hasConfiguredCloudinary()) {
        return res.status(200).json({
          success: true,
          url: image,
          fallback: true,
          message:
            'Cloudinary environment variables not detected. Saved image directly. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to enable Cloudinary CDN.'
        });
      }

      const safeFolder =
        typeof folder === 'string' && /^[a-zA-Z0-9/_-]+$/.test(folder)
          ? folder
          : 'himalluxe/products';

      const uploadResponse = await cloudinary.uploader.upload(image, {
        folder: safeFolder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }]
      });

      console.log(`[Cloudinary] Uploaded image: ${uploadResponse.secure_url}`);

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

  // 3. Products Endpoints
  app.get('/api/products', async (_req: Request, res: Response) => {
    try {
      if (mongoDb) {
        const docs = await mongoDb.collection('products').find({}).toArray();
        if (docs.length > 0) {
          const prods = docs.map((doc: any) => stripMongoFields(doc));
          localProducts = prods as typeof localProducts;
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
      const raw = req.body;
      if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !raw.id.trim() || typeof raw.name !== 'string' || !raw.name.trim()) {
        return res.status(400).json({ error: 'Valid product id and name are required' });
      }

      const cleanProduct = stripMongoFields(raw);
      cleanProduct.id = raw.id.trim();
      cleanProduct.name = raw.name.trim();
      cleanProduct.basePrice = Math.max(0, Number(raw.basePrice) || 0);
      if (raw.salePrice !== undefined && raw.salePrice !== null && raw.salePrice !== '') {
        cleanProduct.salePrice = Math.max(0, Number(raw.salePrice) || 0);
      } else {
        delete cleanProduct.salePrice;
      }
      cleanProduct.stock = Math.max(0, Math.floor(Number(raw.stock) || 0));
      cleanProduct.lowStockThreshold = Math.max(1, Math.floor(Number(raw.lowStockThreshold) || 1));
      cleanProduct.status = raw.status === 'draft' ? 'draft' : 'active';

      const idx = localProducts.findIndex((p) => p.id === cleanProduct.id);
      if (idx >= 0) {
        localProducts[idx] = cleanProduct as any;
      } else {
        localProducts.unshift(cleanProduct as any);
      }

      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await mongoDb.collection('products').updateOne(
            { id: cleanProduct.id },
            { $set: { ...cleanProduct, _updatedAt: new Date().toISOString() } },
            { upsert: true }
          );
          mongodbSynced = true;
        } catch (dbErr) {
          console.error('[MongoDB] Product sync error:', dbErr);
        }
      }

      return res.json({
        success: true,
        product: cleanProduct,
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
      if (!id) return res.status(400).json({ error: 'Product id is required' });

      localProducts = localProducts.filter((p) => p.id !== id);

      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await mongoDb.collection('products').deleteOne({ id });
          mongodbSynced = true;
        } catch (dbErr) {
          console.error('[MongoDB] Product delete error:', dbErr);
        }
      }

      return res.json({ success: true, mongodbSynced });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Failed to delete product' });
    }
  });

  // 4. Inventory Stock Adjustments
  app.post('/api/inventory/adjust', async (req: Request, res: Response) => {
    try {
      const { id, timestamp, productId, changeAmount, reason, note } = req.body ?? {};
      if (!productId || typeof changeAmount !== 'number' || !Number.isFinite(changeAmount)) {
        return res.status(400).json({ error: 'productId and finite numeric changeAmount are required' });
      }

      const product = localProducts.find((p) => p.id === productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const delta = Math.trunc(changeAmount);
      const newStock = Math.max(0, product.stock + delta);
      product.stock = newStock;

      const log = {
        id: typeof id === 'string' && id.trim() ? id.trim() : `adj-${Date.now()}`,
        productId,
        productName: product.name,
        changeAmount: delta,
        newStock,
        reason: reason || 'Manual Audit',
        timestamp: typeof timestamp === 'string' && timestamp ? timestamp : new Date().toISOString(),
        ...(note ? { note: String(note) } : {})
      };
      localStockAdjustments.unshift(log as any);

      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await Promise.all([
            mongoDb.collection('products').updateOne(
              { id: productId },
              { $set: { stock: newStock, _updatedAt: new Date().toISOString() } }
            ),
            mongoDb.collection('stock_adjustments').updateOne(
              { id: log.id },
              { $setOnInsert: log },
              { upsert: true }
            )
          ]);
          mongodbSynced = true;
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
      const { productId, lowStockThreshold } = req.body ?? {};
      const parsedThreshold = Math.floor(Number(lowStockThreshold));
      if (!productId || !Number.isFinite(parsedThreshold) || parsedThreshold < 1) {
        return res.status(400).json({ error: 'Valid productId and lowStockThreshold (>= 1) are required' });
      }

      const product = localProducts.find((p) => p.id === productId);
      if (!product) return res.status(404).json({ error: 'Product not found' });

      product.lowStockThreshold = parsedThreshold;

      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await mongoDb.collection('products').updateOne(
            { id: productId },
            { $set: { lowStockThreshold: parsedThreshold, _updatedAt: new Date().toISOString() } }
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

  app.get('/api/inventory/logs', async (_req: Request, res: Response) => {
    try {
      if (mongoDb) {
        const docs = await mongoDb.collection('stock_adjustments').find({}).sort({ timestamp: -1 }).toArray();
        if (docs.length > 0) {
          localStockAdjustments = docs.map((d: any) => stripMongoFields(d)) as typeof localStockAdjustments;
        }
      }
      return res.json({ logs: localStockAdjustments });
    } catch {
      return res.json({ logs: localStockAdjustments });
    }
  });

  // 5. Orders Endpoints
  app.get('/api/orders', async (_req: Request, res: Response) => {
    try {
      if (mongoDb) {
        const docs = await mongoDb.collection('orders').find({}).sort({ date: -1 }).toArray();
        if (docs.length > 0) {
          localOrders = docs.map((d: any) => stripMongoFields(d)) as typeof localOrders;
        }
      }
      return res.json({ orders: localOrders });
    } catch {
      return res.json({ orders: localOrders });
    }
  });

  app.post('/api/orders', async (req: Request, res: Response) => {
    try {
      const params = req.body ?? {};
      if (
        !params.customer ||
        typeof params.customer.name !== 'string' ||
        !params.customer.name.trim() ||
        typeof params.customer.phone !== 'string' ||
        !params.customer.phone.trim() ||
        typeof params.customer.address !== 'string' ||
        !params.customer.address.trim() ||
        !Array.isArray(params.items) ||
        params.items.length === 0
      ) {
        return res.status(400).json({ error: 'Valid customer details and at least one order item are required' });
      }

      let orderId =
        typeof params.id === 'string' && /^HL-\d{4}-\d{4,}$/i.test(params.id.trim())
          ? params.id.trim()
          : generateOrderId();
      while (localOrders.some((o) => o.id === orderId)) {
        orderId = generateOrderId();
      }

      const orderDate = typeof params.date === 'string' && params.date ? params.date : new Date().toISOString();
      const paymentMethod = params.paymentMethod || 'cash_on_delivery';

      const newOrder = {
        id: orderId,
        date: orderDate,
        customer: params.customer,
        items: params.items,
        subtotal: Math.max(0, Number(params.subtotal) || 0),
        discountAmount: Math.max(0, Number(params.discountAmount) || 0),
        ...(params.discountCode ? { discountCode: String(params.discountCode) } : {}),
        shippingFee: Math.max(0, Number(params.shippingFee) || 0),
        totalAmount: Math.max(0, Number(params.totalAmount) || 0),
        paymentMethod,
        paymentStatus: paymentMethod === 'cash_on_delivery' ? 'pending' : 'paid',
        status: 'Pending' as OrderStatus,
        timeline: [
          {
            status: 'Pending' as OrderStatus,
            timestamp: orderDate,
            note: 'Order submitted online by customer'
          }
        ]
      };

      localOrders.unshift(newOrder as any);

      for (const item of params.items) {
        const qty = Math.max(0, Math.floor(Number(item.quantity) || 0));
        const prod = localProducts.find((p) => p.id === item.productId);
        if (prod && qty > 0) {
          prod.stock = Math.max(0, prod.stock - qty);
        }
      }

      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await mongoDb.collection('orders').insertOne({ ...newOrder });
          await Promise.all(
            params.items
              .filter((item: any) => item.productId && Number(item.quantity) > 0)
              .map((item: any) => {
                const qty = Math.floor(Number(item.quantity));
                return mongoDb!.collection('products').updateOne(
                  { id: item.productId },
                  [{ $set: { stock: { $max: [0, { $subtract: ['$stock', qty] }] } } }]
                );
              })
          );
          mongodbSynced = true;
          console.log(`[MongoDB] New customer order ${orderId} saved`);
        } catch (dbErr) {
          console.error('[MongoDB] Order save error:', dbErr);
        }
      }

      // Send Gmail order alerts asynchronously without delaying checkout
      void sendOrderEmails(newOrder, params.notificationConfig);

      return res.json({
        success: true,
        order: newOrder,
        mongodbSynced,
        emailQueued: Boolean(getGmailCredentials())
      });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Failed to create order' });
    }
  });

  app.put('/api/orders/:id/status', async (req: Request, res: Response) => {
    try {
      const orderId = req.params.id;
      const { status, trackingNumber, note } = req.body ?? {};
      if (!VALID_ORDER_STATUSES.has(status)) {
        return res.status(400).json({ error: 'Invalid order status' });
      }

      const order = localOrders.find((o) => o.id === orderId);
      if (!order) return res.status(404).json({ error: 'Order not found' });

      order.status = status;
      if (trackingNumber) order.trackingNumber = String(trackingNumber);
      if (status === 'Delivered') order.paymentStatus = 'paid';

      order.timeline.push({
        status,
        timestamp: new Date().toISOString(),
        note: typeof note === 'string' && note.trim() ? note.trim() : `Dispensary updated status to ${status}`
      });

      let mongodbSynced = false;
      if (mongoDb) {
        try {
          await mongoDb.collection('orders').updateOne(
            { id: orderId },
            {
              $set: {
                status,
                trackingNumber: order.trackingNumber,
                paymentStatus: order.paymentStatus,
                timeline: order.timeline
              }
            }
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

  // 6. Test & Sync MongoDB Connection Dynamically
  app.post('/api/config/test-mongodb', async (req: Request, res: Response) => {
    const cleanedUri = cleanMongoUri(req.body?.uri);
    if (!cleanedUri || !/^mongodb(\+srv)?:\/\//i.test(cleanedUri)) {
      return res.status(400).json({
        success: false,
        error: 'Valid MongoDB URI starting with mongodb:// or mongodb+srv:// is required'
      });
    }

    try {
      const success = await initMongoDB(cleanedUri);
      if (success && mongoDb) {
        const productsCount = await mongoDb.collection('products').countDocuments();
        const info = parseMongoConnectionInfo(cleanedUri);
        return res.json({
          success: true,
          message: `Successfully connected to ${info.label}! Database: ${mongoDb.databaseName}`,
          database: mongoDb.databaseName,
          productsCount
        });
      }
      return res.status(400).json({
        success: false,
        error: mongoConnectionError || 'Could not connect to MongoDB'
      });
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        error: err?.message || 'Connection test failed'
      });
    }
  });

  app.post('/api/config/sync-to-mongodb', async (_req: Request, res: Response) => {
    if (!mongoDb) {
      return res.status(400).json({ error: 'MongoDB is not currently connected' });
    }

    try {
      const now = new Date().toISOString();
      const bulkUpsert = async (collName: string, items: any[]) => {
        if (items.length === 0) return;
        const ops = items.map((item) => ({
          updateOne: {
            filter: { id: item.id },
            update: { $set: { ...stripMongoFields(item), _syncedAt: now } },
            upsert: true
          }
        }));
        await mongoDb!.collection(collName).bulkWrite(ops, { ordered: false });
      };

      await Promise.all([
        bulkUpsert('products', localProducts),
        bulkUpsert('stock_adjustments', localStockAdjustments),
        bulkUpsert('orders', localOrders)
      ]);

      return res.json({
        success: true,
        message: 'Successfully synced all local store items to MongoDB collections!',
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

  // Return JSON 404 for unknown API endpoints instead of falling through to SPA HTML
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // ----------------- VITE MIDDLEWARE (DEV) / STATIC (PROD) -----------------
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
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

  const shutdown = async () => {
    httpServer.close();
    if (mongoClient) {
      await mongoClient.close().catch(() => {});
    }
    process.exit(0);
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Himalluxe frontend running at http://localhost:${PORT}`);
    console.log(`Himalluxe backend API running at http://localhost:${PORT}/api`);
  });
}

createAppServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
