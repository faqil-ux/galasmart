import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  isNeonConfigured,
  fetchBootstrapState,
  upsertProductInDb,
  updateProductFieldsInDb,
  adjustProductStockInDb,
  bulkUpdateStockInDb,
  deleteProductFromDb,
  upsertOrderInDb,
  updateOrderInDb,
  deleteOrderFromDb,
  upsertCouponInDb,
  deleteCouponFromDb,
  insertReviewInDb,
  updateReviewHelpfulInDb,
  deleteReviewFromDb,
  insertPriceAlertInDb,
  deletePriceAlertFromDb,
  syncWishlistInDb,
  insertNotificationInDb,
  markNotificationsReadInDb,
  insertEmailInDb,
  insertChatMessageInDb,
  registerUserInDb,
  hashPassword,
  verifyPassword,
  SYSTEM_ROLE_PASSWORD_HASHES,
  getNeonPool,
  ensureNeonSchemaAndSeed
} from './src/db/neon.ts';
import { SYSTEM_ACCOUNTS } from './src/data/initialData.ts';
import type { User, UserRole } from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

const IS_VERCEL = Boolean(process.env.VERCEL || process.env.VERCEL_ENV || process.env.NOW_REGION);

// Normalize serverless request URL & body stream state when deployed on Vercel
if (IS_VERCEL) {
  app.use((req: Request & { _body?: boolean }, _res: Response, next: NextFunction) => {
    try {
      const urlObj = new URL(req.url || '/', 'http://localhost');
      const rewrittenPath = urlObj.searchParams.get('__path');
      if (rewrittenPath !== null) {
        urlObj.searchParams.delete('__path');
        const cleanSubPath = rewrittenPath.replace(/^\/+/, '');
        const qs = urlObj.searchParams.toString();
        req.url = `/api/${cleanSubPath}${qs ? `?${qs}` : ''}`;
      } else if (
        typeof req.url === 'string' &&
        (req.url.startsWith('/db/') || req.url.startsWith('/ai/') || req.url === '/db' || req.url === '/ai')
      ) {
        req.url = `/api${req.url}`;
      }
    } catch {
      // keep original req.url if URL parsing fails
    }

    if (req.body !== undefined && req.readableEnded && req._body === undefined) {
      req._body = true;
    }
    next();
  });
}

app.use(express.json({ limit: '2mb' }));

// Ephemeral fallback when neither SESSION_SECRET nor Neon DB is configured
const EPHEMERAL_FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');
let cachedSessionSecret: string | null = null;
let sessionSecretPromise: Promise<string> | null = null;

async function getSessionSecret(): Promise<string> {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret) return envSecret;
  if (cachedSessionSecret) return cachedSessionSecret;

  if (isNeonConfigured()) {
    if (!sessionSecretPromise) {
      sessionSecretPromise = (async () => {
        try {
          await ensureNeonSchemaAndSeed();
          const pool = getNeonPool();
          const existing = await pool.query(
            `SELECT value FROM app_meta WHERE key = 'session_signing_secret' LIMIT 1`
          );
          if (existing.rows[0]?.value) {
            cachedSessionSecret = String(existing.rows[0].value);
            return cachedSessionSecret;
          }
          const generated = crypto.randomBytes(32).toString('hex');
          await pool.query(
            `INSERT INTO app_meta (key, value) VALUES ('session_signing_secret', $1) ON CONFLICT (key) DO NOTHING`,
            [generated]
          );
          const finalRow = await pool.query(
            `SELECT value FROM app_meta WHERE key = 'session_signing_secret' LIMIT 1`
          );
          cachedSessionSecret = String(finalRow.rows[0]?.value || generated);
          return cachedSessionSecret;
        } catch (err) {
          console.error('Failed to resolve session signing secret from Neon:', err);
          return EPHEMERAL_FALLBACK_SECRET;
        } finally {
          sessionSecretPromise = null;
        }
      })();
    }
    return sessionSecretPromise;
  }

  return EPHEMERAL_FALLBACK_SECRET;
}

interface SessionPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

async function signSessionToken(payload: Omit<SessionPayload, 'exp'>): Promise<string> {
  const secret = await getSessionSecret();
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 12 // 12 hours
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;
    const secret = await getSessionSecret();
    const expectedSig = crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed: SessionPayload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  session?: SessionPayload;
}

const requireRoles = (allowedRoles: UserRole[]) => {
  return async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Sesi tidak ditemukan. Silakan masuk terlebih dahulu.' });
      }
      const token = authHeader.slice(7).trim();
      const session = await verifySessionToken(token);
      if (!session || !allowedRoles.includes(session.role)) {
        return res.status(403).json({ error: 'Akses ditolak untuk peran ini.' });
      }
      req.session = session;
      next();
    } catch (err) {
      console.error('Auth middleware error:', err);
      return res.status(500).json({ error: 'Gagal memverifikasi sesi.' });
    }
  };
};

// Lazy instantiate GoogleGenAI when an API key is available
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

// 1. API: AI Smart Planner for OwnerView (Seasonal Themes & Discount Strategies)
app.post('/api/ai/owner-smart-planner', async (req, res) => {
  try {
    const { totalRevenue, topProducts, selectedMonth, currentSeason } = req.body;
    const ai = getGenAI();

    if (!ai) {
      // Intelligent fallback when Gemini API key is not configured in environment
      return res.json({
        success: true,
        isFallback: true,
        campaignTheme: `Festival Berkah Toko Galas - Promo Spesial ${selectedMonth || 'Musiman'}`,
        tagline: 'Hemat Belanja Kebutuhan Harian, Untung Maksimal Bersama Galas Mart',
        discountStrategies: [
          {
            targetCategory: 'Sembako & Kebutuhan Pokok',
            recommendedDiscount: '10% - 15% (Voucher Paket Bundling)',
            rationale: 'Kategori dengan turnover volume tertinggi. Diskon bertingkat mendorong peningkatan Average Order Value (AOV).',
            suggestedCouponCode: 'GALASBERKAH15'
          },
          {
            targetCategory: 'Alat Tulis Kantor & Sekolah (ATK)',
            recommendedDiscount: 'Potongan Langsung Rp 10.000 (Min. Belanja Rp 50.000)',
            rationale: 'Momen tahun ajaran / awal kuartal memiliki elastisitas permintaan tinggi.',
            suggestedCouponCode: 'ATKHEMAT10'
          },
          {
            targetCategory: 'Jajanan & Minuman Segar',
            recommendedDiscount: 'Beli 3 Gratis 1 atau Diskon Flash 20%',
            rationale: 'Margin laba tinggi dengan sifat impulse buying di meja kasir maupun online cart.',
            suggestedCouponCode: 'SNACKSERU20'
          }
        ],
        projectedRevenueUplift: '+22.5% Estimasi Peningkatan Omset',
        peakHoursRecommendation: 'Lakukan flash promo pada jam 11:00 - 13:00 (Makan siang) dan 18:00 - 20:00 (Pulang kerja) berdasarkan tren transaksi aktif.',
        actionableSteps: [
          'Aktifkan voucher kode di tab Kupon & Promo Dashboard Admin.',
          'Tata produk bundle sembako + minyak di rak paling depan toko fisik & etalase online.',
          'Kirimkan broadcast notifikasi push ke pelanggan setia Toko Galas.'
        ]
      });
    }

    const prompt = `Anda adalah konsultan strategi retail & e-commerce senior untuk Toko Galas (toko serba ada modern / minimarket nusantara).
Analisis data penjualan toko berikut:
- Total Omset Hari Ini / Riwayat: Rp ${(totalRevenue || 0).toLocaleString('id-ID')}
- Bulan / Periode Analisis: ${selectedMonth || 'Bulan Berjalan'}
- Produk Unggulan: ${JSON.stringify(topProducts || [])}
- Musim / Konteks: ${currentSeason || 'Musim Belanja Harian & Gajian'}

Berikan rekomendasi rencana promosi strategis musiman ("Smart Planner") dalam format JSON murni tanpa markdown triple backticks.
Schema JSON yang harus dihasilkan:
{
  "campaignTheme": "Nama tema promosi yang menarik dan lokal",
  "tagline": "Slogan promosi yang memikat",
  "discountStrategies": [
    {
      "targetCategory": "Kategori produk",
      "recommendedDiscount": "Besaran diskon / voucher",
      "rationale": "Alasan berbasis tren data",
      "suggestedCouponCode": "KODEKUPON"
    }
  ],
  "projectedRevenueUplift": "Estimasi pertumbuhan omset misal +25%",
  "peakHoursRecommendation": "Rekomendasi jam operasional promo puncak",
  "actionableSteps": ["Langkah taktis 1", "Langkah taktis 2", "Langkah taktis 3"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, isFallback: false, ...parsed });
  } catch (error: any) {
    console.error('Error generating owner smart planner:', error);
    return res.status(500).json({ error: error.message || 'Gagal memproses rekomendasi AI' });
  }
});

// 2. API: AI Stock Forecasting for StaffGudangView with Low-Stock Date Prediction & Recharts Timeline
app.post('/api/ai/warehouse-forecast', async (req, res) => {
  try {
    const { products, selectedProductId } = req.body;
    const ai = getGenAI();

    const now = new Date();
    const formatDate = (d: Date) => {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    };

    // Helper to generate mathematical projection timeline (used for fallback or baseline)
    const generateTimeline = (currentStock: number, threshold: number, dailyRate: number) => {
      const points = [];
      let tempStock = currentStock;
      for (let i = 0; i <= 14; i++) {
        const d = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
        // Include slight weekend sales acceleration
        const dayOfWeek = d.getDay();
        const factor = (dayOfWeek === 0 || dayOfWeek === 6) ? 1.35 : 0.95;
        const burn = i === 0 ? 0 : Math.round(dailyRate * factor * 10) / 10;
        tempStock = Math.max(0, Math.round((tempStock - burn) * 10) / 10);

        points.push({
          dayIndex: i,
          dayLabel: i === 0 ? 'Hari Ini' : `H+${i}`,
          date: `${d.getDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][d.getMonth()]}`,
          fullDate: formatDate(d),
          projectedStock: tempStock,
          threshold: threshold,
          isLowStock: tempStock <= threshold && tempStock > 0,
          isOutOfStock: tempStock <= 0
        });
      }
      return points;
    };

    const targetProducts = (products || []).slice(0, 15);

    if (!ai) {
      // Heuristic intelligent forecasting fallback with exact date predictions
      const recommendations = targetProducts.map((p: any) => {
        const dailyRunRate = Math.max(0.8, Math.round(((p.soldCount || 12) / 30) * 10) / 10);
        const daysToLowStock = p.stock > p.lowStockThreshold 
          ? Math.max(1, Math.round((p.stock - p.lowStockThreshold) / dailyRunRate))
          : 0;
        const daysToEmpty = p.stock > 0 
          ? Math.max(1, Math.round(p.stock / dailyRunRate))
          : 0;

        const lowStockDateObj = new Date(now.getTime() + daysToLowStock * 24 * 60 * 60 * 1000);
        const stockoutDateObj = new Date(now.getTime() + daysToEmpty * 24 * 60 * 60 * 1000);

        const suggestedReorder = Math.max(20, Math.round(dailyRunRate * 21)); // 3 weeks buffer
        const urgency = p.stock <= p.lowStockThreshold 
          ? 'KRITIS' 
          : daysToLowStock <= 5 
          ? 'PERLU RESTOCK' 
          : daysToLowStock <= 10 
          ? 'WASPADA' 
          : 'STABIL';

        return {
          productId: p.id,
          sku: p.sku,
          title: p.title,
          category: p.category,
          currentStock: p.stock,
          unit: p.unit,
          threshold: p.lowStockThreshold,
          dailyBurnRate: dailyRunRate,
          dailyBurnRateLabel: `${dailyRunRate} ${p.unit}/hari`,
          daysUntilLowStock: daysToLowStock,
          predictedLowStockDate: p.stock <= p.lowStockThreshold ? 'Sudah Di Bawah Batas' : formatDate(lowStockDateObj),
          daysUntilStockout: daysToEmpty,
          predictedStockoutDate: formatDate(stockoutDateObj),
          recommendedReorderQty: suggestedReorder,
          recommendedOrderDeadline: formatDate(new Date(now.getTime() + Math.max(1, daysToLowStock - 3) * 24 * 60 * 60 * 1000)),
          urgency,
          reasoning: `Perputaran historis ${dailyRunRate} ${p.unit}/hari. Stok diproyeksikan menyentuh batas minimum (${p.lowStockThreshold} ${p.unit}) pada ${formatDate(lowStockDateObj)} dan habis total pada ${formatDate(stockoutDateObj)}.`,
          timeline: generateTimeline(p.stock, p.lowStockThreshold, dailyRunRate)
        };
      });

      return res.json({
        success: true,
        isFallback: true,
        summary: 'Prakiraan cerdas stok gudang menganalisis rasio perputaran barang terjual (sales velocity) dan ambang batas minimum untuk memprediksi tanggal kritis persediaan secara akurat.',
        recommendations
      });
    }

    // Call Gemini API (gemini-3.8-flash)
    const prompt = `Anda adalah sistem AI peramalan rantai pasok (Supply Chain & Inventory Demand Forecasting) canggih untuk gudang logistik Toko Galas.
Hari ini adalah: ${formatDate(now)}.

Berikut data inventaris fisik dan performa penjualan produk saat ini:
${JSON.stringify(targetProducts.map((p: any) => ({
  id: p.id,
  sku: p.sku,
  title: p.title,
  stock: p.stock,
  threshold: p.lowStockThreshold,
  unit: p.unit,
  sold: p.soldCount,
  category: p.category
})))}

Tugas Anda:
1. Hitung laju penjualan harian (daily burn rate) realistis berdasarkan unit terjual dan kategori.
2. Prediksikan tanggal spesifik kapan stok akan mencapai ambang batas kritis minimum (predictedLowStockDate) dan tanggal habis total (predictedStockoutDate).
3. Buatkan proyeksi kurva penurunan stok harian selama 14 hari ke depan (array 15 titik: hari ke-0 s.d ke-14) dengan memperhitungkan akselerasi akhir pekan (weekend surge).
4. Rekomendasikan jumlah unit reorder ekonomis (EOQ) dan tenggat waktu pemesanan ke supplier.

Kembalikan jawaban dalam format JSON murni sesuai schema berikut:
{
  "summary": "Ringkasan analitis status kesehatan persediaan gudang dan peringatan dini produk berisiko tinggi",
  "recommendations": [
    {
      "productId": "id produk",
      "sku": "kode SKU",
      "title": "nama produk",
      "category": "kategori",
      "currentStock": 0,
      "unit": "pcs",
      "threshold": 0,
      "dailyBurnRate": 2.5,
      "dailyBurnRateLabel": "2.5 pcs/hari",
      "daysUntilLowStock": 4,
      "predictedLowStockDate": "18 Okt 2026",
      "daysUntilStockout": 9,
      "predictedStockoutDate": "23 Okt 2026",
      "recommendedReorderQty": 40,
      "recommendedOrderDeadline": "16 Okt 2026",
      "urgency": "KRITIS / PERLU RESTOCK / WASPADA / STABIL",
      "reasoning": "Analisis pola historis, musiman akhir pekan, dan estimasi kehabisan stok",
      "timeline": [
        {
          "dayIndex": 0,
          "dayLabel": "Hari Ini",
          "date": "14 Okt",
          "fullDate": "14 Okt 2026",
          "projectedStock": 45,
          "threshold": 10,
          "isLowStock": false,
          "isOutOfStock": false
        }
      ]
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    
    // Ensure all recommendations have timeline points if Gemini didn't fill all 15 points
    if (Array.isArray(parsed.recommendations)) {
      parsed.recommendations = parsed.recommendations.map((rec: any) => {
        if (!rec.timeline || rec.timeline.length < 5) {
          rec.timeline = generateTimeline(rec.currentStock, rec.threshold, rec.dailyBurnRate || 2);
        }
        return rec;
      });
    }

    return res.json({ success: true, isFallback: false, ...parsed });
  } catch (error: any) {
    console.error('Error generating warehouse forecast:', error);
    return res.status(500).json({ error: error.message || 'Gagal memproses peramalan stok' });
  }
});

// 3. API: AI Auto-Tagging for Inventory Search
app.post('/api/ai/auto-tagging', async (req, res) => {
  try {
    const { title, description, category, unit, sku } = req.body;
    const ai = getGenAI();

    if (!ai) {
      // Heuristic auto-tag generator
      const baseTags: string[] = ['Produk Asli Galas', 'Siap Kirim'];
      if (category === 'sembako') baseTags.push('Kebutuhan Pokok', 'Dapur', 'Pangan Murah');
      if (category === 'alat-tulis') baseTags.push('Perlengkapan Sekolah', 'Kantor', 'ATK Murah');
      if (category === 'listrik') baseTags.push('Elektronik Rumah', 'SNI Terverifikasi', 'Instalasi');
      if (category === 'snack') baseTags.push('Camilan Enak', 'Jajanan Favorit', 'Gurih');
      if (category === 'minuman') baseTags.push('Minuman Segar', 'Penghilang Dahaga');
      if (category === 'perawatan') baseTags.push('Kebersihan Tubuh', 'Personal Care');
      if (category === 'rumah-tangga') baseTags.push('Peralatan Dapur', 'Rumah Rapi');

      if (title.toLowerCase().includes('minyak')) baseTags.push('Minyak Goreng', 'Gorengan');
      if (title.toLowerCase().includes('buku')) baseTags.push('Buku Catatan', 'Alat Tulis');
      if (title.toLowerCase().includes('kabel')) baseTags.push('Kabel Data', 'Fast Charging');

      return res.json({
        success: true,
        isFallback: true,
        tags: Array.from(new Set(baseTags)).slice(0, 6)
      });
    }

    const prompt = `Hasilkan 5 hingga 6 kata kunci / tag pencarian inventaris cerdas (auto-tagging) dalam bahasa Indonesia untuk produk berikut di Toko Galas:
- Judul Produk: ${title}
- Kategori: ${category}
- Deskripsi: ${description || '-'}
- Satuan: ${unit || 'pcs'}
- SKU: ${sku || '-'}

Tag harus relevan untuk memudahkan staf gudang dan pelanggan mencari barang (contoh: sinonim produk, fungsi penggunaan, target konsumen, varian).
Format output JSON murni:
{
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, isFallback: false, tags: parsed.tags || [] });
  } catch (error: any) {
    console.error('Error generating auto tags:', error);
    return res.status(500).json({ error: error.message || 'Gagal menghasilkan tag otomatis' });
  }
});

// 4. API: AI Supplier & Vendor Finder for Restocking
app.post('/api/ai/supplier-finder', async (req, res) => {
  try {
    const { productTitle, category, currentPrice, sku } = req.body;
    const ai = getGenAI();

    if (!ai) {
      // Realistic Indonesian procurement vendor directory
      const vendorsMap: Record<string, any[]> = {
        sembako: [
          { name: 'PT Indofood CBP Sukses Makmur Tbk (Distribusi Jabodetabek)', location: 'Cakung, Jakarta Timur', estimatedPrice: Math.round(currentPrice * 0.78), minOrder: '50 Dus / Karton', contact: '021-4603990 (Divisi Grosir)', reliability: '99% Resmi Principle' },
          { name: 'Grosir Pangan Nusantara Mandiri', location: 'Pasar Induk Kramat Jati', estimatedPrice: Math.round(currentPrice * 0.82), minOrder: '10 Karton', contact: '0812-8822-4119', reliability: '96% Pengiriman Cepat' }
        ],
        'alat-tulis': [
          { name: 'PT Pabrik Kertas Tjiwi Kimia / Sinar Mas Sales Hub', location: 'Pulo Gadung, Jakarta Timur', estimatedPrice: Math.round(currentPrice * 0.74), minOrder: '20 Rim / Pak', contact: '021-3929266 (Sales Retail)', reliability: '98% Principle Langsung' },
          { name: 'Sentra Grosir ATK Pasar Pagi Mangga Dua', location: 'Mangga Dua, Jakarta Barat', estimatedPrice: Math.round(currentPrice * 0.79), minOrder: '5 Lusin', contact: '0813-1109-8833', reliability: '95% Stok Selalu Ada' }
        ],
        listrik: [
          { name: 'Distributor Resmi Schneider & Broco Electric', location: 'Glodok Plaza, Jakarta Barat', estimatedPrice: Math.round(currentPrice * 0.75), minOrder: '25 Unit', contact: '021-6298811', reliability: '98% Standar SNI 100%' },
          { name: 'CV Sinar Terang Elektrindo', location: 'Kenari Mas, Jakarta Pusat', estimatedPrice: Math.round(currentPrice * 0.80), minOrder: '10 Unit', contact: '0817-4921-3301', reliability: '94% COD Tersedia' }
        ]
      };

      const matchedVendors = vendorsMap[category] || [
        { name: 'Pusat Distribusi Kulakan Galas Logistik', location: 'Kawasan Pergudangan Marunda', estimatedPrice: Math.round(currentPrice * 0.78), minOrder: '20 Unit', contact: '021-8899-7700', reliability: '97% Rekanan Utama' },
        { name: 'Mitra Niaga Grosir Sejahtera', location: 'Jakarta', estimatedPrice: Math.round(currentPrice * 0.83), minOrder: '10 Unit', contact: '0812-9911-3322', reliability: '94% Pembayaran Tempo 14 Hari' }
      ];

      return res.json({
        success: true,
        isFallback: true,
        procurementAdvice: `Untuk produk ${productTitle}, estimasi harga modal tier grosir berkisar Rp ${Math.round(currentPrice * 0.76).toLocaleString('id-ID')} - Rp ${Math.round(currentPrice * 0.82).toLocaleString('id-ID')} (margin toko ~20-25%). Hubungi distributor resmi principle untuk pesanan di atas 50 unit guna mendapatkan diskon volume.`,
        suggestedSuppliers: matchedVendors
      });
    }

    const prompt = `Anda adalah manajer pengadaan (Procurement & Sourcing Specialist) retail di Indonesia.
Analisis kebutuhan restock untuk produk:
- Nama Barang: ${productTitle}
- Kategori: ${category}
- SKU: ${sku || '-'}
- Harga Eceran Toko Saat Ini: Rp ${(currentPrice || 0).toLocaleString('id-ID')}

Berikan rekomendasi 2-3 distributor grosir / supplier lokal terverifikasi di Indonesia (pusat grosir, distributor principle FMCG, sentra pasar besar seperti Glodok, Mangga Dua, Kramat Jati, Kawasan Industri) lengkap dengan estimasi harga modal grosir, minimal order (MOQ), estimasi margin keuntungan, dan saran negosiasi pengadaan.
Format output JSON murni:
{
  "procurementAdvice": "Saran strategi negosiasi dan estimasi margin laba",
  "suggestedSuppliers": [
    {
      "name": "Nama Perusahaan / Distributor / Vendor",
      "location": "Kota / Sentra Grosir (misal Glodok, Cakung, Surabaya, dll.)",
      "estimatedPrice": 12000,
      "minOrder": "Minimal order (contoh: 20 pcs / 5 karton)",
      "contact": "Nomor telp / kanal pemesanan",
      "reliability": "Tingkat reliabilitas misal 98% Distributor Resmi"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ success: true, isFallback: false, ...parsed });
  } catch (error: any) {
    console.error('Error finding suppliers:', error);
    return res.status(500).json({ error: error.message || 'Gagal mencari supplier' });
  }
});

// ============================================================================
// NEON POSTGRESQL PERSISTENCE API ROUTES (/api/db/*)
// ============================================================================

const ALLOWED_ROLES: UserRole[] = ['customer', 'kasir', 'staff_gudang', 'owner', 'admin'];
const ALLOWED_ORDER_STATUSES = ['menunggu_pembayaran', 'diproses', 'dikirim', 'selesai', 'dibatalkan'];
const ALLOWED_PAYMENT_STATUSES = ['unpaid', 'paid', 'refunded', 'expired'];

// Bootstrap initial store data & automatically ensure tables exist in Neon
app.get('/api/db/bootstrap', async (req, res) => {
  if (!isNeonConfigured()) {
    return res.json({ configured: false });
  }
  try {
    const userId = typeof req.query.userId === 'string' ? req.query.userId.slice(0, 128) : undefined;
    const state = await fetchBootstrapState(userId);
    return res.json({ configured: true, ...state });
  } catch (err) {
    console.error('Neon bootstrap error:', err);
    return res.status(500).json({ error: 'Gagal memuat data dari database Neon.' });
  }
});

// In-memory custom registered users store when Neon DB is not configured
const inMemoryCustomUsers = new Map<string, { user: User; passwordHash: string }>();

function constantTimeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function getEnvRolePassword(role: UserRole): string | null {
  const envMap: Record<UserRole, string | undefined> = {
    customer: process.env.ROLE_PASSWORD_CUSTOMER,
    kasir: process.env.ROLE_PASSWORD_KASIR,
    staff_gudang: process.env.ROLE_PASSWORD_GUDANG,
    owner: process.env.ROLE_PASSWORD_OWNER,
    admin: process.env.ROLE_PASSWORD_ADMIN
  };
  const val = envMap[role]?.trim();
  return val ? val : null;
}

function resolveSystemAccount(cleanId: string, selectedRole?: UserRole | null) {
  if (selectedRole) {
    return SYSTEM_ACCOUNTS.find(a => a.role === selectedRole) || null;
  }
  if (!cleanId) return null;

  const normalizedPhone = cleanId.replace(/[^0-9]/g, '');
  const exactMatch = SYSTEM_ACCOUNTS.find(
    acc =>
      acc.email.toLowerCase() === cleanId ||
      acc.user.email.toLowerCase() === cleanId ||
      acc.user.name.toLowerCase() === cleanId ||
      acc.email.split('@')[0].toLowerCase() === cleanId ||
      acc.role.toLowerCase() === cleanId ||
      acc.label.toLowerCase() === cleanId ||
      (normalizedPhone.length >= 6 && acc.phone.replace(/[^0-9]/g, '') === normalizedPhone)
  );
  if (exactMatch) return exactMatch;

  if (cleanId.includes('kasir') || cleanId === 'pos' || cleanId.includes('cashier')) {
    return SYSTEM_ACCOUNTS.find(a => a.role === 'kasir') || null;
  }
  if (cleanId.includes('gudang') || cleanId.includes('staff') || cleanId === 'logistik' || cleanId.includes('warehouse')) {
    return SYSTEM_ACCOUNTS.find(a => a.role === 'staff_gudang') || null;
  }
  if (cleanId.includes('owner') || cleanId.includes('bos') || cleanId.includes('pemilik')) {
    return SYSTEM_ACCOUNTS.find(a => a.role === 'owner') || null;
  }
  if (cleanId.includes('admin')) {
    return SYSTEM_ACCOUNTS.find(a => a.role === 'admin') || null;
  }
  if (cleanId.includes('pembeli') || cleanId.includes('customer') || cleanId.includes('pelanggan')) {
    return SYSTEM_ACCOUNTS.find(a => a.role === 'customer') || null;
  }
  return null;
}

// Issue server-signed session token only after strict per-role or registered account password verification
app.post('/api/db/session', async (req, res) => {
  try {
    const { identifier, password, selectedRole } = req.body || {};

    const cleanId = typeof identifier === 'string' ? identifier.trim().toLowerCase() : '';
    const cleanPw = typeof password === 'string' ? password.trim() : '';
    const requestedRole: UserRole | null = ALLOWED_ROLES.includes(selectedRole) ? (selectedRole as UserRole) : null;

    if (!cleanPw) {
      return res.status(400).json({ success: false, error: 'Harap masukkan kata sandi akun Anda.' });
    }

    // 1. Check custom registered account in Neon DB first if identifier is a specific email or phone
    const looksLikeEmailOrPhone = cleanId.includes('@') || /^[0-9+\-\s]{6,}$/.test(cleanId);
    if (isNeonConfigured() && looksLikeEmailOrPhone) {
      await ensureNeonSchemaAndSeed();
      const pool = getNeonPool();
      const dbUserRes = await pool.query(
        'SELECT * FROM users WHERE LOWER(email) = $1 OR phone = $2 LIMIT 1',
        [cleanId, cleanId]
      );
      if (dbUserRes.rows.length > 0) {
        const row = dbUserRes.rows[0];
        const userRole = ALLOWED_ROLES.includes(row.role) ? (row.role as UserRole) : 'customer';
        const envPw = getEnvRolePassword(userRole);
        const isSysAccount = SYSTEM_ACCOUNTS.some(acc => acc.user.id === row.id);
        let passwordValid = false;

        if (isSysAccount && envPw) {
          passwordValid = constantTimeStringEqual(cleanPw, envPw);
        } else if (row.password_hash) {
          passwordValid = verifyPassword(cleanPw, row.password_hash);
        }

        if (!passwordValid) {
          return res.status(401).json({
            success: false,
            error: `Kata sandi tidak cocok untuk akun ${row.name || cleanId}.`
          });
        }

        if (requestedRole && requestedRole !== userRole) {
          return res.status(401).json({
            success: false,
            error: 'Kata sandi atau akun tersebut bukan untuk peran yang dipilih.'
          });
        }

        const token = await signSessionToken({ userId: row.id, role: userRole });
        return res.json({
          success: true,
          token,
          role: userRole,
          user: {
            id: row.id,
            name: row.name,
            email: row.email,
            phone: row.phone,
            role: userRole,
            address: row.address,
            is2FAEnabled: Boolean(row.is_2fa_enabled)
          }
        });
      }
    }

    // 2. Check custom in-memory registered buyers (fallback when Neon DB is not configured)
    if (looksLikeEmailOrPhone) {
      const normalizedPhone = cleanId.replace(/[^0-9]/g, '');
      const memMatch = Array.from(inMemoryCustomUsers.values()).find(
        entry =>
          entry.user.email.toLowerCase() === cleanId ||
          (normalizedPhone.length >= 6 && entry.user.phone.replace(/[^0-9]/g, '') === normalizedPhone)
      );
      if (memMatch) {
        if (!verifyPassword(cleanPw, memMatch.passwordHash)) {
          return res.status(401).json({
            success: false,
            error: 'Kata sandi tidak sesuai dengan akun Anda.'
          });
        }
        const token = await signSessionToken({ userId: memMatch.user.id, role: 'customer' });
        return res.json({ success: true, token, role: 'customer', user: memMatch.user });
      }
    }

    // 3. Verify against the selected/detected system role account
    const targetSysAcc = resolveSystemAccount(cleanId, requestedRole);
    if (targetSysAcc) {
      const envPw = getEnvRolePassword(targetSysAcc.role);
      let isValid = false;

      if (envPw) {
        isValid = constantTimeStringEqual(cleanPw, envPw);
      } else if (isNeonConfigured()) {
        await ensureNeonSchemaAndSeed();
        const pool = getNeonPool();
        const sysRowRes = await pool.query(
          'SELECT password_hash FROM users WHERE id = $1 OR LOWER(email) = $2 LIMIT 1',
          [targetSysAcc.user.id, targetSysAcc.email.toLowerCase()]
        );
        const storedHash = sysRowRes.rows[0]?.password_hash || SYSTEM_ROLE_PASSWORD_HASHES[targetSysAcc.role];
        isValid = verifyPassword(cleanPw, storedHash);
      } else {
        isValid = verifyPassword(cleanPw, SYSTEM_ROLE_PASSWORD_HASHES[targetSysAcc.role]);
      }

      if (!isValid) {
        return res.status(401).json({
          success: false,
          error: `Kata sandi salah untuk peran ${targetSysAcc.label}. Silakan periksa kembali.`
        });
      }

      const token = await signSessionToken({ userId: targetSysAcc.user.id, role: targetSysAcc.role });
      return res.json({
        success: true,
        token,
        role: targetSysAcc.role,
        user: targetSysAcc.user
      });
    }

    return res.status(401).json({
      success: false,
      error: 'Peran/akun tidak dikenali atau kata sandi salah. Pilih peran lalu masukkan kata sandi yang sesuai.'
    });
  } catch (err) {
    console.error('Session creation error:', err);
    return res.status(500).json({ success: false, error: 'Gagal memverifikasi sesi autentikasi.' });
  }
});

// Register / Update Customer Profile in Neon (or server fallback)
app.post('/api/db/users/register', async (req, res) => {
  try {
    const { user, password } = req.body || {};
    if (!user || typeof user.name !== 'string' || typeof user.email !== 'string') {
      return res.status(400).json({ error: 'Data pengguna tidak lengkap.' });
    }
    const cleanPw = typeof password === 'string' ? password.trim() : '';
    if (cleanPw.length < 6) {
      return res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
    }

    const safeUser: User = {
      id: typeof user.id === 'string' && user.id ? user.id : `usr-${Date.now()}`,
      name: user.name.trim(),
      phone: typeof user.phone === 'string' ? user.phone.trim() : '',
      email: user.email.trim().toLowerCase(),
      address: typeof user.address === 'string' ? user.address.trim() : 'DKI Jakarta',
      role: 'customer',
      is2FAEnabled: false
    };

    if (isNeonConfigured()) {
      await registerUserInDb(safeUser, cleanPw);
    } else {
      inMemoryCustomUsers.set(safeUser.email, {
        user: safeUser,
        passwordHash: hashPassword(cleanPw)
      });
    }

    const token = await signSessionToken({ userId: safeUser.id, role: 'customer' });
    return res.json({ success: true, persisted: isNeonConfigured(), token, user: safeUser });
  } catch (err) {
    console.error('Register user DB error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan akun pengguna ke database.' });
  }
});

// Products CRUD (Admin & Staff Gudang)
app.post('/api/db/products', requireRoles(['admin', 'staff_gudang']), async (req, res) => {
  try {
    const product = req.body;
    if (!product || typeof product.id !== 'string' || typeof product.title !== 'string' || typeof product.price !== 'number') {
      return res.status(400).json({ error: 'Data produk tidak valid.' });
    }
    if (isNeonConfigured()) {
      await upsertProductInDb(product);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Create product DB error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan produk ke database.' });
  }
});

app.patch('/api/db/products/:id', requireRoles(['admin', 'staff_gudang']), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body || {};
    if (!id) return res.status(400).json({ error: 'ID produk diperlukan.' });
    if (isNeonConfigured()) {
      if (typeof updates.absoluteStock === 'number') {
        await adjustProductStockInDb(id, { absoluteStock: updates.absoluteStock });
      } else if (typeof updates.stockDelta === 'number') {
        await adjustProductStockInDb(id, { amount: updates.stockDelta });
      } else {
        await updateProductFieldsInDb(id, updates);
      }
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Update product DB error:', err);
    return res.status(500).json({ error: 'Gagal memperbarui produk di database.' });
  }
});

app.post('/api/db/products/bulk-stock', requireRoles(['admin', 'staff_gudang']), async (req, res) => {
  try {
    const { updates } = req.body || {};
    if (!Array.isArray(updates)) {
      return res.status(400).json({ error: 'Daftar pembaruan stok harus berupa array.' });
    }
    const cleanUpdates = updates
      .filter((u: any) => typeof u?.id === 'string' && typeof u?.stock === 'number' && Number.isFinite(u.stock))
      .map((u: any) => ({
        id: u.id,
        stock: u.stock,
        mode: u.mode === 'add' ? ('add' as const) : ('set' as const)
      }));

    if (isNeonConfigured() && cleanUpdates.length > 0) {
      await bulkUpdateStockInDb(cleanUpdates);
    }
    return res.json({ success: true, persisted: isNeonConfigured(), count: cleanUpdates.length });
  } catch (err) {
    console.error('Bulk stock DB error:', err);
    return res.status(500).json({ error: 'Gagal melakukan bulk update stok.' });
  }
});

app.delete('/api/db/products/:id', requireRoles(['admin', 'staff_gudang']), async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID produk diperlukan.' });
    if (isNeonConfigured()) {
      await deleteProductFromDb(id);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Delete product DB error:', err);
    return res.status(500).json({ error: 'Gagal menghapus produk dari database.' });
  }
});

// Orders & POS Cashier Transactions
app.post('/api/db/orders', async (req, res) => {
  try {
    const { order, deductStock } = req.body || {};
    if (!order || typeof order.id !== 'string' || typeof order.orderNumber !== 'string' || !Array.isArray(order.items)) {
      return res.status(400).json({ error: 'Data pesanan tidak valid.' });
    }
    if (isNeonConfigured()) {
      await upsertOrderInDb(order);
      if (deductStock) {
        for (const item of order.items) {
          if (item?.product?.id && typeof item?.quantity === 'number' && item.quantity > 0) {
            await adjustProductStockInDb(item.product.id, { amount: -Math.floor(item.quantity) });
          }
        }
      }
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Create order DB error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan pesanan ke database.' });
  }
});

app.patch('/api/db/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { updates, deductItems } = req.body || {};
    if (!id || !updates) return res.status(400).json({ error: 'Data pembaruan pesanan tidak valid.' });
    if (updates.orderStatus && !ALLOWED_ORDER_STATUSES.includes(updates.orderStatus)) {
      return res.status(400).json({ error: 'Status pesanan tidak valid.' });
    }
    if (updates.paymentStatus && !ALLOWED_PAYMENT_STATUSES.includes(updates.paymentStatus)) {
      return res.status(400).json({ error: 'Status pembayaran tidak valid.' });
    }
    if (isNeonConfigured()) {
      await updateOrderInDb(id, updates);
      if (Array.isArray(deductItems)) {
        for (const item of deductItems) {
          if (item?.product?.id && typeof item?.quantity === 'number' && item.quantity > 0) {
            await adjustProductStockInDb(item.product.id, { amount: -Math.floor(item.quantity) });
          }
        }
      }
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Update order DB error:', err);
    return res.status(500).json({ error: 'Gagal memperbarui status pesanan.' });
  }
});

app.delete('/api/db/orders/:id', requireRoles(['admin', 'owner']), async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'ID pesanan diperlukan.' });
    if (isNeonConfigured()) {
      await deleteOrderFromDb(id);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Delete order DB error:', err);
    return res.status(500).json({ error: 'Gagal menghapus pesanan dari database.' });
  }
});

// Coupons CRUD (Admin)
app.post('/api/db/coupons', requireRoles(['admin']), async (req, res) => {
  try {
    const coupon = req.body;
    if (!coupon || typeof coupon.code !== 'string' || typeof coupon.discountValue !== 'number') {
      return res.status(400).json({ error: 'Data kupon tidak valid.' });
    }
    if (isNeonConfigured()) {
      await upsertCouponInDb(coupon);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Upsert coupon DB error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan kupon ke database.' });
  }
});

app.delete('/api/db/coupons/:code', requireRoles(['admin']), async (req, res) => {
  try {
    const { code } = req.params;
    if (!code) return res.status(400).json({ error: 'Kode kupon diperlukan.' });
    if (isNeonConfigured()) {
      await deleteCouponFromDb(code);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Delete coupon DB error:', err);
    return res.status(500).json({ error: 'Gagal menghapus kupon dari database.' });
  }
});

// Reviews
app.post('/api/db/reviews', async (req, res) => {
  try {
    const { productId, review, nextRating, nextReviewCount } = req.body || {};
    if (typeof productId !== 'string' || !review || typeof review.id !== 'string') {
      return res.status(400).json({ error: 'Data ulasan tidak valid.' });
    }
    if (isNeonConfigured()) {
      await insertReviewInDb(productId, review);
      if (typeof nextRating === 'number' && typeof nextReviewCount === 'number') {
        await updateProductFieldsInDb(productId, { rating: nextRating, reviewCount: nextReviewCount });
      }
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Add review DB error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan ulasan ke database.' });
  }
});

app.post('/api/db/reviews/:id/vote', async (req, res) => {
  try {
    const { id } = req.params;
    const delta = req.body?.delta === -1 ? -1 : 1;
    if (isNeonConfigured()) {
      await updateReviewHelpfulInDb(id, delta);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Vote review DB error:', err);
    return res.status(500).json({ error: 'Gagal memperbarui suara ulasan.' });
  }
});

app.delete('/api/db/reviews/:id', requireRoles(['admin']), async (req, res) => {
  try {
    const { id } = req.params;
    if (isNeonConfigured()) {
      await deleteReviewFromDb(id);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Delete review DB error:', err);
    return res.status(500).json({ error: 'Gagal menghapus ulasan.' });
  }
});

// Price Alerts
app.post('/api/db/price-alerts', async (req, res) => {
  try {
    const alert = req.body;
    if (!alert || typeof alert.productId !== 'string' || typeof alert.email !== 'string') {
      return res.status(400).json({ error: 'Data pengingat harga tidak valid.' });
    }
    if (isNeonConfigured()) {
      await insertPriceAlertInDb(alert);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Insert price alert DB error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan langganan notifikasi harga.' });
  }
});

app.delete('/api/db/price-alerts', async (req, res) => {
  try {
    const { productId, email } = req.body || {};
    if (typeof productId !== 'string') {
      return res.status(400).json({ error: 'ID produk diperlukan.' });
    }
    if (isNeonConfigured()) {
      await deletePriceAlertFromDb(productId, typeof email === 'string' ? email : undefined);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Delete price alert DB error:', err);
    return res.status(500).json({ error: 'Gagal menghapus langganan notifikasi harga.' });
  }
});

// Wishlist Sync
app.post('/api/db/wishlist/sync', async (req, res) => {
  try {
    const { userId, productIds } = req.body || {};
    if (typeof userId !== 'string' || !Array.isArray(productIds)) {
      return res.status(400).json({ error: 'Data wishlist tidak valid.' });
    }
    const cleanIds = productIds.filter((id: any) => typeof id === 'string').slice(0, 200);
    if (isNeonConfigured()) {
      await syncWishlistInDb(userId.slice(0, 128), cleanIds);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Sync wishlist DB error:', err);
    return res.status(500).json({ error: 'Gagal menyinkronkan wishlist.' });
  }
});

// Notifications, Emails & Chat
app.post('/api/db/notifications', async (req, res) => {
  try {
    const notif = req.body;
    if (!notif || typeof notif.id !== 'string' || typeof notif.title !== 'string') {
      return res.status(400).json({ error: 'Data notifikasi tidak valid.' });
    }
    if (isNeonConfigured()) {
      await insertNotificationInDb(notif);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Insert notif DB error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan notifikasi.' });
  }
});

app.patch('/api/db/notifications/read', async (req, res) => {
  try {
    const id = typeof req.body?.id === 'string' ? req.body.id : undefined;
    if (isNeonConfigured()) {
      await markNotificationsReadInDb(id);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Read notif DB error:', err);
    return res.status(500).json({ error: 'Gagal memperbarui status notifikasi.' });
  }
});

app.post('/api/db/emails', async (req, res) => {
  try {
    const email = req.body;
    if (!email || typeof email.id !== 'string' || typeof email.recipientEmail !== 'string') {
      return res.status(400).json({ error: 'Data email tidak valid.' });
    }
    if (isNeonConfigured()) {
      await insertEmailInDb(email);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Insert email DB error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan faktur email.' });
  }
});

app.post('/api/db/chat', async (req, res) => {
  try {
    const msg = req.body;
    if (!msg || typeof msg.id !== 'string' || typeof msg.text !== 'string') {
      return res.status(400).json({ error: 'Data pesan chat tidak valid.' });
    }
    if (isNeonConfigured()) {
      await insertChatMessageInDb(msg);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error('Insert chat DB error:', err);
    return res.status(500).json({ error: 'Gagal menyimpan pesan chat.' });
  }
});

app.all('/api/*', (req, res) => {
  return res.status(404).json({
    error: `Endpoint API tidak ditemukan: ${req.method} ${req.url}`
  });
});

// Start local HTTP server (Vite dev middleware or built static assets) outside Vercel serverless runtime
async function startLocalServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vitePkg = 'vite';
    const { createServer } = await import(vitePkg);
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, () => {
    console.log(`Toko Galas Full-Stack Server running on port ${port}`);
  });
}

if (!IS_VERCEL) {
  void startLocalServer();
}

export default app;
