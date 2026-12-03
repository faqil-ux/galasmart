import { Pool } from 'pg';
import crypto from 'crypto';
import type {
  Product,
  Coupon,
  Order,
  ProductReview,
  PushNotification,
  EmailNotification,
  ChatMessage,
  User,
  UserRole,
  PriceAlertSubscription
} from '../types/index.ts';
import {
  INITIAL_PRODUCTS,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_NOTIFICATIONS,
  INITIAL_EMAILS,
  INITIAL_CHAT,
  SYSTEM_ACCOUNTS
} from '../data/initialData.ts';

declare global {
  var _neonPgPool: Pool | undefined;
  var _neonSchemaInitPromise: Promise<void> | undefined;
}

const getConnectionString = (): string | null => {
  const url = (process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || '').trim();
  if (!url || url === 'MY_DATABASE_URL') {
    return null;
  }
  return url;
};

export const isNeonConfigured = (): boolean => {
  return getConnectionString() !== null;
};

export const getNeonPool = (): Pool => {
  const connectionString = getConnectionString();
  if (!connectionString) {
    throw new Error('Neon DATABASE_URL is not configured.');
  }

  if (!global._neonPgPool) {
    const isLocal =
      connectionString.includes('localhost') ||
      connectionString.includes('127.0.0.1');

    global._neonPgPool = new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: true },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 15000
    });

    global._neonPgPool.on('error', (err) => {
      console.error('Unexpected error on idle Neon PostgreSQL pool client:', err);
    });
  }

  return global._neonPgPool;
};

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derived);
}

// Pre-computed server-side scrypt hashes per role (no plaintext role passwords stored in source)
export const SYSTEM_ROLE_PASSWORD_HASHES: Record<UserRole, string> = {
  customer:
    'fd3bf4fe758253462ee6d0be206f51b3:37d1db3d30f69bfd5494d53d0b38100838296c28fba4a3411d3e77cd085536117d5ae27acaf431ccd903b724ab5cbed7e4f06fb3c56d721f4324136065cc83aa',
  kasir:
    'b5ec4e1b5121513a2f3be12a9e9b87af:350d6d54b07c164827c0d748340c48692a514651457ffbb9482c480976b9116fa04a4216d69e86fef6ce4accbd20d52617cbd63ef534ef140d23eb94e4796b5d',
  staff_gudang:
    'c813f4341a2e3e7635d2249f3c3464b6:c8a84ddddba73470da96edafd21f5593b5b92b7d58e0a816b0b2d8b49adf6759569c243d43b9d15ab25926d81857f5fa2391b77fc6f001f10bb8c553b559b668',
  owner:
    'af8faab958911f386ed0d4baf94a1338:b4a442a9cb4f47ab8d9361965aa611163780c531569db982e5de4980a46aee2c0ed591a6fe7e452681e088fffe7767de1d1437231d3af202570518c9669cc7d5',
  admin:
    '365de9b9c33c2cec5dc727010a5210ac:0fcf83f293c1bee69f800851bb3d45281a4f9af39f3f2ce4aa15e3936e8e06668a10a045a1749344d34a568d1786be67ad0395b5371d27c347a06388cdffa258'
};

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT DEFAULT '',
    role TEXT NOT NULL DEFAULT 'customer',
    address TEXT DEFAULT '',
    password_hash TEXT,
    is_2fa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sku TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    price INTEGER NOT NULL CHECK (price >= 0),
    original_price INTEGER,
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    low_stock_threshold INTEGER NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
    description TEXT DEFAULT '',
    specifications JSONB NOT NULL DEFAULT '{}'::jsonb,
    image TEXT DEFAULT '',
    secondary_image TEXT,
    rating NUMERIC(3, 1) NOT NULL DEFAULT 5.0,
    review_count INTEGER NOT NULL DEFAULT 0,
    sold_count INTEGER NOT NULL DEFAULT 0,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    tags JSONB NOT NULL DEFAULT '[]'::jsonb,
    unit TEXT NOT NULL DEFAULT 'pcs',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS coupons (
    code TEXT PRIMARY KEY,
    discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
    discount_value INTEGER NOT NULL CHECK (discount_value >= 0),
    min_purchase INTEGER NOT NULL DEFAULT 0 CHECK (min_purchase >= 0),
    max_discount INTEGER,
    description TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    order_number TEXT UNIQUE NOT NULL,
    user_id TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT DEFAULT '',
    customer_email TEXT DEFAULT '',
    shipping_address JSONB NOT NULL,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal INTEGER NOT NULL DEFAULT 0,
    discount INTEGER NOT NULL DEFAULT 0,
    shipping_fee INTEGER NOT NULL DEFAULT 0,
    total_amount INTEGER NOT NULL DEFAULT 0,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'unpaid',
    payment_reference TEXT DEFAULT '',
    order_status TEXT NOT NULL DEFAULT 'menunggu_pembayaran',
    created_at TEXT NOT NULL,
    timeline JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_reviewed BOOLEAN NOT NULL DEFAULT FALSE,
    created_ts TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS product_reviews (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL,
    user_name TEXT NOT NULL,
    user_avatar TEXT,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    date TEXT NOT NULL,
    comment TEXT NOT NULL,
    is_verified_buyer BOOLEAN NOT NULL DEFAULT TRUE,
    helpful_count INTEGER NOT NULL DEFAULT 0,
    images JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_ts TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS price_alerts (
    id TEXT PRIMARY KEY,
    product_id TEXT NOT NULL,
    product_title TEXT NOT NULL,
    email TEXT NOT NULL,
    subscribed_at TEXT NOT NULL,
    initial_price INTEGER NOT NULL DEFAULT 0,
    created_ts TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (product_id, email)
  )`,
  `CREATE TABLE IF NOT EXISTS wishlists (
    user_id TEXT NOT NULL,
    product_id TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, product_id)
  )`,
  `CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    type TEXT NOT NULL DEFAULT 'system',
    order_id TEXT,
    created_ts TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS emails (
    id TEXT PRIMARY KEY,
    recipient_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    preview_text TEXT DEFAULT '',
    html_content TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    order_id TEXT DEFAULT '',
    is_opened BOOLEAN NOT NULL DEFAULT FALSE,
    created_ts TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY,
    sender TEXT NOT NULL CHECK (sender IN ('customer', 'support')),
    sender_name TEXT NOT NULL,
    text TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    order_reference TEXT,
    created_ts TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_orders_created_ts ON orders(created_ts DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON product_reviews(product_id)`,
  `CREATE INDEX IF NOT EXISTS idx_price_alerts_product_id ON price_alerts(product_id)`
];

export async function ensureNeonSchemaAndSeed(): Promise<void> {
  if (!isNeonConfigured()) return;

  if (!global._neonSchemaInitPromise) {
    global._neonSchemaInitPromise = (async () => {
      const pool = getNeonPool();
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        for (const stmt of SCHEMA_STATEMENTS) {
          await client.query(stmt);
        }

        // Seed products only if empty
        const prodCountRes = await client.query('SELECT COUNT(*)::int AS cnt FROM products');
        if ((prodCountRes.rows[0]?.cnt ?? 0) === 0) {
          for (const p of INITIAL_PRODUCTS) {
            await client.query(
              `INSERT INTO products (
                id, sku, title, category, price, original_price, stock, low_stock_threshold,
                description, specifications, image, secondary_image, rating, review_count,
                sold_count, is_featured, tags, unit
              ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8,
                $9, $10::jsonb, $11, $12, $13, $14,
                $15, $16, $17::jsonb, $18
              ) ON CONFLICT (id) DO NOTHING`,
              [
                p.id,
                p.sku,
                p.title,
                p.category,
                p.price,
                p.originalPrice ?? null,
                p.stock,
                p.lowStockThreshold,
                p.description,
                JSON.stringify(p.specifications || {}),
                p.image,
                p.secondaryImage ?? null,
                p.rating,
                p.reviewCount,
                p.soldCount,
                Boolean(p.isFeatured),
                JSON.stringify(p.tags || []),
                p.unit
              ]
            );
          }
        }

        // Seed system accounts with per-role scrypt hashes
        const userCountRes = await client.query('SELECT COUNT(*)::int AS cnt FROM users');
        if ((userCountRes.rows[0]?.cnt ?? 0) === 0) {
          for (const acc of SYSTEM_ACCOUNTS) {
            await client.query(
              `INSERT INTO users (id, name, email, phone, role, address, password_hash, is_2fa_enabled)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
               ON CONFLICT (id) DO NOTHING`,
              [
                acc.user.id,
                acc.user.name,
                acc.email,
                acc.user.phone,
                acc.role,
                acc.user.address,
                SYSTEM_ROLE_PASSWORD_HASHES[acc.role],
                Boolean(acc.user.is2FAEnabled)
              ]
            );
          }
          await client.query(
            `INSERT INTO app_meta (key, value) VALUES ('role_passwords_v3', 'true')
             ON CONFLICT (key) DO NOTHING`
          );
        } else {
          // One-time migration: ensure system accounts use dedicated per-role hashes
          const metaRes = await client.query(
            `SELECT value FROM app_meta WHERE key = 'role_passwords_v3'`
          );
          if (metaRes.rows.length === 0) {
            for (const acc of SYSTEM_ACCOUNTS) {
              await client.query(
                `INSERT INTO users (id, name, email, phone, role, address, password_hash, is_2fa_enabled)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                 ON CONFLICT (id) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role`,
                [
                  acc.user.id,
                  acc.user.name,
                  acc.email,
                  acc.user.phone,
                  acc.role,
                  acc.user.address,
                  SYSTEM_ROLE_PASSWORD_HASHES[acc.role],
                  Boolean(acc.user.is2FAEnabled)
                ]
              );
            }
            await client.query(
              `INSERT INTO app_meta (key, value) VALUES ('role_passwords_v3', 'true')
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`
            );
          }
        }

        // Seed coupons
        const couponCountRes = await client.query('SELECT COUNT(*)::int AS cnt FROM coupons');
        if ((couponCountRes.rows[0]?.cnt ?? 0) === 0) {
          for (const c of INITIAL_COUPONS) {
            await client.query(
              `INSERT INTO coupons (code, discount_type, discount_value, min_purchase, max_discount, description)
               VALUES ($1, $2, $3, $4, $5, $6)
               ON CONFLICT (code) DO NOTHING`,
              [c.code, c.discountType, c.discountValue, c.minPurchase, c.maxDiscount ?? null, c.description]
            );
          }
        }

        // Seed orders
        const orderCountRes = await client.query('SELECT COUNT(*)::int AS cnt FROM orders');
        if ((orderCountRes.rows[0]?.cnt ?? 0) === 0) {
          for (const o of INITIAL_ORDERS) {
            await client.query(
              `INSERT INTO orders (
                id, order_number, user_id, customer_name, customer_phone, customer_email,
                shipping_address, items, subtotal, discount, shipping_fee, total_amount,
                payment_method, payment_status, payment_reference, order_status, created_at,
                timeline, is_reviewed
              ) VALUES (
                $1, $2, $3, $4, $5, $6,
                $7::jsonb, $8::jsonb, $9, $10, $11, $12,
                $13, $14, $15, $16, $17,
                $18::jsonb, $19
              ) ON CONFLICT (id) DO NOTHING`,
              [
                o.id,
                o.orderNumber,
                o.userId,
                o.customerName,
                o.customerPhone,
                o.customerEmail,
                JSON.stringify(o.shippingAddress),
                JSON.stringify(o.items),
                o.subtotal,
                o.discount,
                o.shippingFee,
                o.totalAmount,
                o.paymentMethod,
                o.paymentStatus,
                o.paymentReference,
                o.orderStatus,
                o.createdAt,
                JSON.stringify(o.timeline),
                Boolean(o.isReviewed)
              ]
            );
          }
        }

        // Seed reviews
        const revCountRes = await client.query('SELECT COUNT(*)::int AS cnt FROM product_reviews');
        if ((revCountRes.rows[0]?.cnt ?? 0) === 0) {
          for (const [productId, revs] of Object.entries(INITIAL_REVIEWS)) {
            for (const r of revs) {
              await client.query(
                `INSERT INTO product_reviews (
                  id, product_id, user_id, user_name, user_avatar, rating, date,
                  comment, is_verified_buyer, helpful_count, images
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)
                ON CONFLICT (id) DO NOTHING`,
                [
                  r.id,
                  productId,
                  r.userId,
                  r.userName,
                  r.userAvatar ?? null,
                  r.rating,
                  r.date,
                  r.comment,
                  Boolean(r.isVerifiedBuyer),
                  r.helpfulCount,
                  JSON.stringify(r.images || [])
                ]
              );
            }
          }
        }

        // Seed notifications
        const notifCountRes = await client.query('SELECT COUNT(*)::int AS cnt FROM notifications');
        if ((notifCountRes.rows[0]?.cnt ?? 0) === 0) {
          for (const n of INITIAL_NOTIFICATIONS) {
            await client.query(
              `INSERT INTO notifications (id, title, message, timestamp, is_read, type, order_id)
               VALUES ($1, $2, $3, $4, $5, $6, $7)
               ON CONFLICT (id) DO NOTHING`,
              [n.id, n.title, n.message, n.timestamp, Boolean(n.isRead), n.type, n.orderId ?? null]
            );
          }
        }

        // Seed emails
        const emailCountRes = await client.query('SELECT COUNT(*)::int AS cnt FROM emails');
        if ((emailCountRes.rows[0]?.cnt ?? 0) === 0) {
          for (const e of INITIAL_EMAILS) {
            await client.query(
              `INSERT INTO emails (id, recipient_email, subject, preview_text, html_content, timestamp, order_id, is_opened)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
               ON CONFLICT (id) DO NOTHING`,
              [e.id, e.recipientEmail, e.subject, e.previewText, e.htmlContent, e.timestamp, e.orderId, Boolean(e.isOpened)]
            );
          }
        }

        // Seed chat messages
        const chatCountRes = await client.query('SELECT COUNT(*)::int AS cnt FROM chat_messages');
        if ((chatCountRes.rows[0]?.cnt ?? 0) === 0) {
          for (const m of INITIAL_CHAT) {
            await client.query(
              `INSERT INTO chat_messages (id, sender, sender_name, text, timestamp, order_reference)
               VALUES ($1, $2, $3, $4, $5, $6)
               ON CONFLICT (id) DO NOTHING`,
              [m.id, m.sender, m.senderName, m.text, m.timestamp, m.orderReference ?? null]
            );
          }
        }

        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        global._neonSchemaInitPromise = undefined;
        throw err;
      } finally {
        client.release();
      }
    })();
  }

  return global._neonSchemaInitPromise;
}

const mapProductRow = (row: any): Product => ({
  id: row.id,
  sku: row.sku,
  title: row.title,
  category: row.category,
  price: Number(row.price),
  originalPrice: row.original_price !== null && row.original_price !== undefined ? Number(row.original_price) : undefined,
  stock: Number(row.stock),
  lowStockThreshold: Number(row.low_stock_threshold),
  description: row.description || '',
  specifications: row.specifications || {},
  image: row.image || '',
  secondaryImage: row.secondary_image || undefined,
  rating: Number(row.rating),
  reviewCount: Number(row.review_count),
  soldCount: Number(row.sold_count),
  isFeatured: Boolean(row.is_featured),
  tags: Array.isArray(row.tags) ? row.tags : [],
  unit: row.unit || 'pcs'
});

const mapOrderRow = (row: any): Order => ({
  id: row.id,
  orderNumber: row.order_number,
  userId: row.user_id,
  customerName: row.customer_name,
  customerPhone: row.customer_phone || '',
  customerEmail: row.customer_email || '',
  shippingAddress: row.shipping_address,
  items: Array.isArray(row.items) ? row.items : [],
  subtotal: Number(row.subtotal),
  discount: Number(row.discount),
  shippingFee: Number(row.shipping_fee),
  totalAmount: Number(row.total_amount),
  paymentMethod: row.payment_method,
  paymentStatus: row.payment_status,
  paymentReference: row.payment_reference || '',
  orderStatus: row.order_status,
  createdAt: row.created_at,
  timeline: Array.isArray(row.timeline) ? row.timeline : [],
  isReviewed: Boolean(row.is_reviewed)
});

export async function fetchBootstrapState(userId?: string) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();

  const [
    productsRes,
    couponsRes,
    ordersRes,
    reviewsRes,
    alertsRes,
    notifsRes,
    emailsRes,
    chatRes,
    wishlistRes
  ] = await Promise.all([
    pool.query('SELECT * FROM products ORDER BY is_featured DESC, created_at DESC'),
    pool.query('SELECT * FROM coupons ORDER BY created_at DESC'),
    pool.query('SELECT * FROM orders ORDER BY created_ts DESC'),
    pool.query('SELECT * FROM product_reviews ORDER BY created_ts DESC'),
    pool.query('SELECT * FROM price_alerts ORDER BY created_ts DESC'),
    pool.query('SELECT * FROM notifications ORDER BY created_ts DESC LIMIT 50'),
    pool.query('SELECT * FROM emails ORDER BY created_ts DESC LIMIT 50'),
    pool.query('SELECT * FROM chat_messages ORDER BY created_ts ASC LIMIT 100'),
    userId
      ? pool.query('SELECT product_id FROM wishlists WHERE user_id = $1 ORDER BY created_at DESC', [userId])
      : Promise.resolve({ rows: [] as any[] })
  ]);

  const reviewsMap: Record<string, ProductReview[]> = {};
  for (const row of reviewsRes.rows) {
    if (!reviewsMap[row.product_id]) reviewsMap[row.product_id] = [];
    reviewsMap[row.product_id].push({
      id: row.id,
      userId: row.user_id,
      userName: row.user_name,
      userAvatar: row.user_avatar || undefined,
      rating: Number(row.rating),
      date: row.date,
      comment: row.comment,
      isVerifiedBuyer: Boolean(row.is_verified_buyer),
      helpfulCount: Number(row.helpful_count),
      images: Array.isArray(row.images) ? row.images : []
    });
  }

  return {
    products: productsRes.rows.map(mapProductRow),
    coupons: couponsRes.rows.map((r: any): Coupon => ({
      code: r.code,
      discountType: r.discount_type,
      discountValue: Number(r.discount_value),
      minPurchase: Number(r.min_purchase),
      maxDiscount: r.max_discount !== null && r.max_discount !== undefined ? Number(r.max_discount) : undefined,
      description: r.description || ''
    })),
    orders: ordersRes.rows.map(mapOrderRow),
    reviews: reviewsMap,
    priceAlerts: alertsRes.rows.map((r: any): PriceAlertSubscription => ({
      id: r.id,
      productId: r.product_id,
      productTitle: r.product_title,
      email: r.email,
      subscribedAt: r.subscribed_at,
      initialPrice: Number(r.initial_price)
    })),
    notifications: notifsRes.rows.map((r: any): PushNotification => ({
      id: r.id,
      title: r.title,
      message: r.message,
      timestamp: r.timestamp,
      isRead: Boolean(r.is_read),
      type: r.type,
      orderId: r.order_id || undefined
    })),
    emails: emailsRes.rows.map((r: any): EmailNotification => ({
      id: r.id,
      recipientEmail: r.recipient_email,
      subject: r.subject,
      previewText: r.preview_text || '',
      htmlContent: r.html_content,
      timestamp: r.timestamp,
      orderId: r.order_id || '',
      isOpened: Boolean(r.is_opened)
    })),
    chatMessages: chatRes.rows.map((r: any): ChatMessage => ({
      id: r.id,
      sender: r.sender,
      senderName: r.sender_name,
      text: r.text,
      timestamp: r.timestamp,
      orderReference: r.order_reference || undefined
    })),
    wishlistProductIds: wishlistRes.rows.map((r: any) => String(r.product_id))
  };
}

export async function upsertProductInDb(p: Product): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    `INSERT INTO products (
      id, sku, title, category, price, original_price, stock, low_stock_threshold,
      description, specifications, image, secondary_image, rating, review_count,
      sold_count, is_featured, tags, unit, updated_at
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8,
      $9, $10::jsonb, $11, $12, $13, $14,
      $15, $16, $17::jsonb, $18, NOW()
    )
    ON CONFLICT (id) DO UPDATE SET
      sku = EXCLUDED.sku,
      title = EXCLUDED.title,
      category = EXCLUDED.category,
      price = EXCLUDED.price,
      original_price = EXCLUDED.original_price,
      stock = EXCLUDED.stock,
      low_stock_threshold = EXCLUDED.low_stock_threshold,
      description = EXCLUDED.description,
      specifications = EXCLUDED.specifications,
      image = EXCLUDED.image,
      secondary_image = EXCLUDED.secondary_image,
      rating = EXCLUDED.rating,
      review_count = EXCLUDED.review_count,
      sold_count = EXCLUDED.sold_count,
      is_featured = EXCLUDED.is_featured,
      tags = EXCLUDED.tags,
      unit = EXCLUDED.unit,
      updated_at = NOW()`,
    [
      p.id,
      p.sku,
      p.title,
      p.category,
      Math.max(0, Math.round(p.price)),
      p.originalPrice !== undefined ? Math.max(0, Math.round(p.originalPrice)) : null,
      Math.max(0, Math.floor(p.stock)),
      Math.max(0, Math.floor(p.lowStockThreshold)),
      p.description || '',
      JSON.stringify(p.specifications || {}),
      p.image || '',
      p.secondaryImage ?? null,
      p.rating ?? 5.0,
      Math.max(0, Math.floor(p.reviewCount ?? 0)),
      Math.max(0, Math.floor(p.soldCount ?? 0)),
      Boolean(p.isFeatured),
      JSON.stringify(p.tags || []),
      p.unit || 'pcs'
    ]
  );
}

export async function updateProductFieldsInDb(id: string, updates: Partial<Product>): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  const existingRes = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
  if (existingRes.rows.length === 0) return;
  const current = mapProductRow(existingRes.rows[0]);
  await upsertProductInDb({ ...current, ...updates, id });
}

export async function adjustProductStockInDb(id: string, deltaOrSet: { amount?: number; absoluteStock?: number }): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  if (typeof deltaOrSet.absoluteStock === 'number') {
    await pool.query(
      'UPDATE products SET stock = GREATEST(0, $2), updated_at = NOW() WHERE id = $1',
      [id, Math.floor(deltaOrSet.absoluteStock)]
    );
  } else if (typeof deltaOrSet.amount === 'number') {
    await pool.query(
      'UPDATE products SET stock = GREATEST(0, stock + $2), updated_at = NOW() WHERE id = $1',
      [id, Math.trunc(deltaOrSet.amount)]
    );
  }
}

export async function bulkUpdateStockInDb(updates: { id: string; stock: number; mode?: 'set' | 'add' }[]): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const u of updates) {
      if (u.mode === 'add') {
        await client.query(
          'UPDATE products SET stock = GREATEST(0, stock + $2), updated_at = NOW() WHERE id = $1',
          [u.id, Math.trunc(u.stock)]
        );
      } else {
        await client.query(
          'UPDATE products SET stock = GREATEST(0, $2), updated_at = NOW() WHERE id = $1',
          [u.id, Math.max(0, Math.floor(u.stock))]
        );
      }
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function deleteProductFromDb(id: string): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query('DELETE FROM products WHERE id = $1', [id]);
}

export async function upsertOrderInDb(o: Order): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    `INSERT INTO orders (
      id, order_number, user_id, customer_name, customer_phone, customer_email,
      shipping_address, items, subtotal, discount, shipping_fee, total_amount,
      payment_method, payment_status, payment_reference, order_status, created_at,
      timeline, is_reviewed
    ) VALUES (
      $1, $2, $3, $4, $5, $6,
      $7::jsonb, $8::jsonb, $9, $10, $11, $12,
      $13, $14, $15, $16, $17,
      $18::jsonb, $19
    )
    ON CONFLICT (id) DO UPDATE SET
      payment_status = EXCLUDED.payment_status,
      order_status = EXCLUDED.order_status,
      timeline = EXCLUDED.timeline,
      is_reviewed = EXCLUDED.is_reviewed`,
    [
      o.id,
      o.orderNumber,
      o.userId,
      o.customerName,
      o.customerPhone,
      o.customerEmail,
      JSON.stringify(o.shippingAddress),
      JSON.stringify(o.items),
      Math.round(o.subtotal),
      Math.round(o.discount),
      Math.round(o.shippingFee),
      Math.round(o.totalAmount),
      o.paymentMethod,
      o.paymentStatus,
      o.paymentReference,
      o.orderStatus,
      o.createdAt,
      JSON.stringify(o.timeline),
      Boolean(o.isReviewed)
    ]
  );
}

export async function updateOrderInDb(id: string, updates: Partial<Order>): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  const res = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
  if (res.rows.length === 0) return;
  const current = mapOrderRow(res.rows[0]);
  await upsertOrderInDb({ ...current, ...updates, id });
}

export async function deleteOrderFromDb(id: string): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query('DELETE FROM orders WHERE id = $1', [id]);
}

export async function upsertCouponInDb(c: Coupon): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    `INSERT INTO coupons (code, discount_type, discount_value, min_purchase, max_discount, description)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (code) DO UPDATE SET
       discount_type = EXCLUDED.discount_type,
       discount_value = EXCLUDED.discount_value,
       min_purchase = EXCLUDED.min_purchase,
       max_discount = EXCLUDED.max_discount,
       description = EXCLUDED.description`,
    [
      c.code.trim().toUpperCase(),
      c.discountType,
      Math.max(0, Math.round(c.discountValue)),
      Math.max(0, Math.round(c.minPurchase)),
      c.maxDiscount !== undefined ? Math.max(0, Math.round(c.maxDiscount)) : null,
      c.description || ''
    ]
  );
}

export async function deleteCouponFromDb(code: string): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query('DELETE FROM coupons WHERE code = $1', [code.trim().toUpperCase()]);
}

export async function insertReviewInDb(productId: string, r: ProductReview): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    `INSERT INTO product_reviews (
      id, product_id, user_id, user_name, user_avatar, rating, date,
      comment, is_verified_buyer, helpful_count, images
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb)
    ON CONFLICT (id) DO NOTHING`,
    [
      r.id,
      productId,
      r.userId,
      r.userName,
      r.userAvatar ?? null,
      Math.min(5, Math.max(1, Math.round(r.rating))),
      r.date,
      r.comment,
      Boolean(r.isVerifiedBuyer),
      Math.max(0, Math.floor(r.helpfulCount)),
      JSON.stringify(r.images || [])
    ]
  );
}

export async function updateReviewHelpfulInDb(reviewId: string, delta: number): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    'UPDATE product_reviews SET helpful_count = GREATEST(0, helpful_count + $2) WHERE id = $1',
    [reviewId, delta]
  );
}

export async function deleteReviewFromDb(reviewId: string): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query('DELETE FROM product_reviews WHERE id = $1', [reviewId]);
}

export async function insertPriceAlertInDb(alert: PriceAlertSubscription): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    `INSERT INTO price_alerts (id, product_id, product_title, email, subscribed_at, initial_price)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (product_id, email) DO NOTHING`,
    [
      alert.id,
      alert.productId,
      alert.productTitle,
      alert.email.trim().toLowerCase(),
      alert.subscribedAt,
      Math.max(0, Math.round(alert.initialPrice))
    ]
  );
}

export async function deletePriceAlertFromDb(productId: string, email?: string): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  if (email) {
    await pool.query(
      'DELETE FROM price_alerts WHERE product_id = $1 AND LOWER(email) = LOWER($2)',
      [productId, email.trim()]
    );
  } else {
    await pool.query('DELETE FROM price_alerts WHERE product_id = $1', [productId]);
  }
}

export async function syncWishlistInDb(userId: string, productIds: string[]): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM wishlists WHERE user_id = $1', [userId]);
    for (const pid of productIds) {
      await client.query(
        'INSERT INTO wishlists (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [userId, pid]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function insertNotificationInDb(n: PushNotification): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    `INSERT INTO notifications (id, title, message, timestamp, is_read, type, order_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (id) DO NOTHING`,
    [n.id, n.title, n.message, n.timestamp, Boolean(n.isRead), n.type, n.orderId ?? null]
  );
}

export async function markNotificationsReadInDb(id?: string): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  if (id) {
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = $1', [id]);
  } else {
    await pool.query('UPDATE notifications SET is_read = TRUE');
  }
}

export async function insertEmailInDb(e: EmailNotification): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    `INSERT INTO emails (id, recipient_email, subject, preview_text, html_content, timestamp, order_id, is_opened)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (id) DO NOTHING`,
    [e.id, e.recipientEmail, e.subject, e.previewText, e.htmlContent, e.timestamp, e.orderId, Boolean(e.isOpened)]
  );
}

export async function insertChatMessageInDb(m: ChatMessage): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    `INSERT INTO chat_messages (id, sender, sender_name, text, timestamp, order_reference)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (id) DO NOTHING`,
    [m.id, m.sender, m.senderName, m.text, m.timestamp, m.orderReference ?? null]
  );
}

export async function registerUserInDb(user: User, password?: string): Promise<void> {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  const pwHash = password ? hashPassword(password) : null;
  await pool.query(
    `INSERT INTO users (id, name, email, phone, role, address, password_hash, is_2fa_enabled)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (email) DO UPDATE SET
       name = EXCLUDED.name,
       phone = EXCLUDED.phone,
       address = EXCLUDED.address`,
    [
      user.id,
      user.name,
      user.email.trim().toLowerCase(),
      user.phone || '',
      user.role || 'customer',
      user.address || '',
      pwHash,
      Boolean(user.is2FAEnabled)
    ]
  );
}
