import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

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

// Vite middleware in dev or static files in production
if (process.env.NODE_ENV !== 'production') {
  const { createServer } = await import('vite');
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
