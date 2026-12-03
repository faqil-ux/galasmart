// server.ts
import express from "express";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import path from "path";
import crypto2 from "crypto";
import { fileURLToPath } from "url";

// src/db/neon.ts
import { Pool } from "pg";
import crypto from "crypto";

// src/data/initialData.ts
var COFFEE_IMAGE = "/src/assets/images/product_specialty_coffee_1790821313149.jpg";
var INITIAL_PRODUCTS = [
  {
    id: "prod-minyak",
    sku: "SBK-MYK-001",
    title: "Minyak Goreng Sawit Premium 2 Liter Pouch (Bimoli / Tropical)",
    category: "sembako",
    price: 38500,
    originalPrice: 42e3,
    stock: 45,
    lowStockThreshold: 10,
    description: "Minyak goreng sawit pilihan melalui proses pemurnian ganda menghasilkan minyak jernih, tahan panas, dan membuat gorengan lebih renyah serta higienis untuk keluarga.",
    specifications: {
      "Volume": "2.0 Liter",
      "Kemasan": "Pouch Refill Ergonomis",
      "Kandungan": "Vitamin A & Omega 9 Alami",
      "Sertifikasi": "BPOM RI & Halal MUI"
    },
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 128,
    soldCount: 940,
    isFeatured: true,
    tags: ["Kebutuhan Pokok", "Best Seller", "Jernih"],
    unit: "pouch"
  },
  {
    id: "prod-indomie",
    sku: "SBK-MIE-002",
    title: "Mie Instan Goreng Spesial (Paket Hemat 5 Bungkus)",
    category: "sembako",
    price: 15500,
    originalPrice: 17500,
    stock: 80,
    lowStockThreshold: 15,
    description: "Mie instan goreng favorit nusantara dengan taburan bawang goreng renyah dan bumbu gurih khas. Pilihan praktis dan lezat untuk santapan setiap saat.",
    specifications: {
      "Isi Paket": "5 Bungkus @ 85 gram",
      "Varian": "Goreng Spesial Original",
      "Sertifikasi": "BPOM RI & Halal MUI",
      "Masa Simpan": "10 Bulan"
    },
    image: "https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=600&q=80",
    rating: 5,
    reviewCount: 310,
    soldCount: 2450,
    isFeatured: true,
    tags: ["Favorit Warga", "Murah Meriah"],
    unit: "pack 5 pcs"
  },
  {
    id: "prod-gula",
    sku: "SBK-GLA-003",
    title: "Gula Pasir Kristal Putih Murni 1kg (Gulaku / Rose Brand)",
    category: "sembako",
    price: 18e3,
    stock: 50,
    lowStockThreshold: 10,
    description: "Gula pasir kristal putih dari tebu pilihan bermutu tinggi, diproses secara higienis tanpa pemutih sintetis. Memberikan rasa manis alami untuk masakan dan aneka minuman.",
    specifications: {
      "Berat Bersih": "1.000 gram (1 kg)",
      "Bahan Baku": "100% Tebu Alami",
      "Kualitas": "Gula Kristal Putih Premium (GKP)",
      "Kemasan": "Plastik Food Grade Tebal"
    },
    image: "https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 84,
    soldCount: 810,
    isFeatured: true,
    tags: ["Manis Alami", "Higienis"],
    unit: "kg"
  },
  {
    id: "prod-beras",
    sku: "SBK-BRS-004",
    title: "Beras Ramos Pandan Wangi Pulen Asli Cianjur 5kg",
    category: "sembako",
    price: 92e3,
    stock: 35,
    lowStockThreshold: 8,
    description: "Beras pandan wangi asli dengan bulir utuh putih bersih alami tanpa pemutih, pengawet, maupun pewangi kimia. Menghasilkan nasi pulen beraroma wangi pandan alami khas nusantara.",
    specifications: {
      "Berat": "5 kg",
      "Varietas": "Pandan Wangi Murni",
      "Tingkat Kepecahan": "< 5%",
      "Sertifikasi": "Kementan RI"
    },
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 64,
    soldCount: 780,
    tags: ["Bahan Pokok", "Bebas Pengawet"],
    unit: "karung"
  },
  {
    id: "prod-kabel-data",
    sku: "LST-KBL-005",
    title: "Kabel Data Fast Charging Type-C to Type-C 100W Braided 1.2M",
    category: "listrik",
    price: 42e3,
    originalPrice: 65e3,
    stock: 28,
    lowStockThreshold: 5,
    description: "Kabel pengisian daya super cepat daya hantar hingga 100W PD. Dilapisi anyaman nilon braided tebal anti kusut, tahan tekukan hingga 20.000 kali, serta chip E-Marker pintar pelindung baterai.",
    specifications: {
      "Tipe Port": "USB Type-C to Type-C",
      "Daya Maksimal": "100 Watt (20V/5A)",
      "Panjang": "1.2 Meter",
      "Material": "Zinc Alloy + High-Density Nylon Braided"
    },
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80",
    rating: 4.8,
    reviewCount: 72,
    soldCount: 460,
    tags: ["Fast Charging", "Kuat & Awet"],
    unit: "pcs"
  },
  {
    id: "prod-stop-kontak",
    sku: "LST-STP-006",
    title: "Stop Kontak 4 Lubang Arde + Saklar Otomatis Kabel 3 Meter",
    category: "listrik",
    price: 58e3,
    originalPrice: 75e3,
    stock: 19,
    lowStockThreshold: 4,
    description: "Stop kontak serbaguna 4 lubang berstandar SNI lengkap dengan saklar on/off individu lampu indikator, kabel tembaga murni 3 meter, dan material tahan panas polikarbonat anti-api.",
    specifications: {
      "Jumlah Lubang": "4 Lubang Arde (Grounding)",
      "Panjang Kabel": "3 Meter Tembaga Murni SNI",
      "Kapasitas Beban": "Maksimal 10A / 2500 Watt",
      "Sertifikasi": "SNI 04-3892.1-2006"
    },
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 53,
    soldCount: 310,
    isFeatured: true,
    tags: ["Standar SNI", "Anti Konslet"],
    unit: "unit"
  },
  {
    id: "prod-charger",
    sku: "LST-CHG-007",
    title: "Kepala Charger Adaptor 33W GaN Dual Port USB-C & USB-A Fast Charge",
    category: "listrik",
    price: 89e3,
    originalPrice: 12e4,
    stock: 14,
    lowStockThreshold: 3,
    description: "Adaptor charger ringkas teknologi GaN (Gallium Nitride) tidak cepat panas. Mendukung protokol Power Delivery 33W dan Quick Charge 3.0 kompatibel untuk iPhone, Samsung, Xiaomi, dan tablet.",
    specifications: {
      "Output": "USB-C (33W PD) + USB-A (QC 18W)",
      "Teknologi": "GaN Smart IC Protection",
      "Fitur": "Proteksi arus pendek, tegangan berlebih, dan overcharging",
      "Garansi": "6 Bulan Rusak Ganti Baru"
    },
    image: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80",
    rating: 4.8,
    reviewCount: 46,
    soldCount: 280,
    tags: ["Teknologi GaN", "Garansi 6 Bulan"],
    unit: "unit"
  },
  {
    id: "prod-jajan-chitato",
    sku: "SNK-CHT-008",
    title: "Chitato Sapi Panggang Keripik Kentang Gurih Renyah 68g",
    category: "snack",
    price: 12500,
    stock: 60,
    lowStockThreshold: 10,
    description: "Keripik kentang bergelombang dengan bumbu daging sapi panggang legendaris. Rasa gurih meresap sempurna di setiap gigitan, camilan pas saat santai atau nonton bareng.",
    specifications: {
      "Berat Bersih": "68 gram",
      "Rasa": "Beef Barbeque (Sapi Panggang)",
      "Sertifikasi": "BPOM RI & Halal MUI"
    },
    image: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 110,
    soldCount: 1420,
    tags: ["Camilan Wajib", "Renyah"],
    unit: "bungkus"
  },
  {
    id: "prod-jajan-bengbeng",
    sku: "SNK-BBG-009",
    title: "Beng-Beng Cokelat Wafer Karamel Krispi Share Pack Isi 10 Pcs",
    category: "snack",
    price: 23e3,
    originalPrice: 26e3,
    stock: 40,
    lowStockThreshold: 8,
    description: "Kombinasi 4 kelezatan: wafer renyah, karamel kenyal, krispi beras, dan balutan cokelat susu tebal. Kemasan share pack isi 10 bungkus pas untuk dinikmati bersama.",
    specifications: {
      "Isi Kemasan": "10 Bungkus @ 25g",
      "Varian": "Chocolate Caramel Crispy Wafer",
      "Sertifikasi": "BPOM RI & Halal MUI"
    },
    image: "https://images.unsplash.com/photo-1582293041079-7814c2f12063?auto=format&fit=crop&w=600&q=80",
    rating: 5,
    reviewCount: 95,
    soldCount: 980,
    tags: ["Paling Laris", "Manis Lezat"],
    unit: "pack 10 pcs"
  },
  {
    id: "prod-minuman-teh",
    sku: "MNM-THB-010",
    title: "Teh Botol Sosro Kotak Segar 250ml (Paket 6 Kotak)",
    category: "minuman",
    price: 19500,
    stock: 55,
    lowStockThreshold: 10,
    description: "Minuman teh melati asli Indonesia diseduh dari daun teh pilihan dengan aroma wangi melati alami dan rasa manis pas. Lebih segar dinikmati dalam kondisi dingin.",
    specifications: {
      "Isi Paket": "6 Kotak @ 250 ml",
      "Kemasan": "Tetra Pak Ramah Lingkungan",
      "Sertifikasi": "BPOM RI & Halal MUI"
    },
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 78,
    soldCount: 860,
    tags: ["Segar Dingin", "Teh Melati Asli"],
    unit: "paket 6 pcs"
  },
  {
    id: "prod-minuman-susu",
    sku: "MNM-ULT-011",
    title: "Susu UHT Ultra Milk Full Cream / Cokelat 1000ml (1 Liter)",
    category: "minuman",
    price: 21e3,
    stock: 42,
    lowStockThreshold: 8,
    description: "Susu sapi segar alami dengan proses pemanasan UHT menjaga kesegaran dan nutrisi penting kalsium, protein, fosfor, serta vitamin esensial bagi tubuh.",
    specifications: {
      "Volume": "1.000 ml (1 Liter)",
      "Varian": "Full Cream / Cokelat",
      "Sertifikasi": "BPOM RI & Halal MUI"
    },
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80",
    rating: 5,
    reviewCount: 140,
    soldCount: 1200,
    tags: ["Sumber Kalsium", "Segar"],
    unit: "kotak 1L"
  },
  {
    id: "prod-sabun",
    sku: "PRW-SBN-012",
    title: "Sabun Mandi Cair Lifebuoy Total 10 Antibakteri Pouch Refill 825ml",
    category: "perawatan",
    price: 34e3,
    originalPrice: 41e3,
    stock: 30,
    lowStockThreshold: 6,
    description: "Sabun cair antibakteri dengan formula Activ Silver+ perlindungan kuat terhadap 10 kuman penyebab masalah kesehatan kulit. Busa melimpah menjaga kulit tetap bersih dan segar sekeluarga.",
    specifications: {
      "Volume": "825 ml Refill",
      "Varian": "Total 10 Red Protection",
      "Sertifikasi": "BPOM RI & Halal MUI"
    },
    image: "https://images.unsplash.com/photo-1608248597359-5975d04588df?auto=format&fit=crop&w=600&q=80",
    rating: 4.8,
    reviewCount: 88,
    soldCount: 710,
    tags: ["Perlindungan Kuman", "Hemat Isi Ulang"],
    unit: "pouch 825ml"
  },
  {
    id: "prod-shampo",
    sku: "PRW-SHP-013",
    title: "Shampo Pantene Anti Dandruff & Hair Fall Control 290ml",
    category: "perawatan",
    price: 41500,
    originalPrice: 49e3,
    stock: 25,
    lowStockThreshold: 5,
    description: "Formula Pro-Vitamin dengan ZPT menuntaskan ketombe hingga ke akar dan menutrisi batang rambut agar tidak mudah rontok karena patah saat disisir.",
    specifications: {
      "Volume": "290 ml Botol",
      "Formula": "Pro-V Active Anti Dandruff & Hair Fall",
      "Sertifikasi": "BPOM RI"
    },
    image: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 62,
    soldCount: 490,
    tags: ["Bebas Ketombe", "Rambut Kuat"],
    unit: "botol 290ml"
  },
  {
    id: "prod-kopi",
    sku: "SBK-KOP-014",
    title: "Kopi Arabika Single Origin Gayo Artisan 250g",
    category: "sembako",
    price: 85e3,
    originalPrice: 11e4,
    stock: 24,
    lowStockThreshold: 5,
    description: "Biji kopi arabika pilihan dari dataran tinggi Aceh Gayo, dipanggang dengan profil medium roast menghasilkan aroma floral lembut dengan sentuhan rasa dark chocolate dan acidity seimbang.",
    specifications: {
      "Asal Daerah": "Takengon, Aceh Tengah",
      "Ketinggian": "1450 - 1600 mdpl",
      "Proses": "Full Washed",
      "Berat Bersih": "250 gram"
    },
    image: COFFEE_IMAGE,
    rating: 4.9,
    reviewCount: 48,
    soldCount: 312,
    tags: ["Organik", "Fresh Roast"],
    unit: "kemasan"
  },
  {
    id: "prod-buku-tulis",
    sku: "ATK-BDU-015",
    title: "Buku Tulis Sinar Dunia (SiDu) Garis 38 Lembar (Paket 10 Buku)",
    category: "alat-tulis",
    price: 38e3,
    originalPrice: 45e3,
    stock: 50,
    lowStockThreshold: 10,
    description: "Buku tulis sekolah berkualitas tinggi dengan kertas putih bersih, halus, dan tebal tidak mudah tembus tinta. Cocok untuk catatan sekolah anak, kuliah, dan catatan harian.",
    specifications: {
      "Isi Paket": "10 Buku @ 38 Lembar",
      "Merek": "Sinar Dunia (SiDu) Original",
      "Ukuran": "Kwarto / B5",
      "Kualitas Kertas": "Putih Halus 70 GSM"
    },
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 84,
    soldCount: 620,
    isFeatured: true,
    tags: ["Alat Tulis Sekolah", "Kertas Tebal"],
    unit: "pak 10 buku"
  },
  {
    id: "prod-pulpen-standard",
    sku: "ATK-PLP-016",
    title: "Pulpen Standard AE7 Tip 0.5mm Tinta Hitam Pekat (Paket 12 Pcs / 1 Lusin)",
    category: "alat-tulis",
    price: 26e3,
    originalPrice: 32e3,
    stock: 65,
    lowStockThreshold: 12,
    description: "Ballpoint pen legendaris Standard AE7 dengan mata pena 0.5mm berbahan baja presisi. Aliran tinta super lancar, tidak mudah macet, dan cepat kering di atas kertas.",
    specifications: {
      "Isi Kemasan": "1 Lusin (12 Batang Pulpen)",
      "Ketebalan Garis": "0.5 mm Ultra Fine Tip",
      "Warna Tinta": "Hitam Pekat Anti Macet",
      "Merek": "Standard AE7 Original"
    },
    image: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80",
    rating: 5,
    reviewCount: 142,
    soldCount: 1100,
    isFeatured: true,
    tags: ["Best Seller ATK", "Tinta Lancar"],
    unit: "lusin (12 pcs)"
  },
  {
    id: "prod-pensil-fabercastell",
    sku: "ATK-PNS-017",
    title: "Pensil 2B Ujian Faber-Castell Asli (Paket 6 Batang + Rautan + Penghapus)",
    category: "alat-tulis",
    price: 24500,
    originalPrice: 28e3,
    stock: 40,
    lowStockThreshold: 8,
    description: "Pensil 2B standar komputer OMR untuk ujian sekolah, CPNS, dan tes kerja. Lead lembut tidak mudah patah saat diraut dan terbaca sempurna oleh mesin scanner OMR.",
    specifications: {
      "Isi Set": "6 Pensil 2B + 1 Rautan Mini + 1 Penghapus Hitam Bebas Debu",
      "Tingkat Kehitaman": "2B Standard Ujian Komputer",
      "Merek": "Faber-Castell Original SV Bonding"
    },
    image: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 76,
    soldCount: 480,
    tags: ["Standar Ujian Komputer", "Tidak Mudah Patah"],
    unit: "set komplit"
  },
  {
    id: "prod-tipex-joyko",
    sku: "ATK-TPX-018",
    title: "Correction Tape Joyko CT-522 Pita Penghapus Kering 12 Meter",
    category: "alat-tulis",
    price: 8500,
    stock: 48,
    lowStockThreshold: 10,
    description: "Tipe-x pita kering Joyko praktis dan bersih, tidak berbau dan tidak perlu menunggu kering seperti tipe-x cair. Langsung bisa ditimpa tulisan pulpen dengan mulus.",
    specifications: {
      "Panjang Pita": "12 Meter x Lebar 5 mm",
      "Merek": "Joyko CT-522 Original",
      "Tipe": "Pita Kering Kertas Putih Halus"
    },
    image: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=600&q=80",
    rating: 4.8,
    reviewCount: 52,
    soldCount: 390,
    tags: ["Praktis Bersih", "Cepat Kering"],
    unit: "pcs"
  },
  {
    id: "prod-penggaris-joyko",
    sku: "ATK-PGR-019",
    title: "Penggaris Besi Stainless Steel Joyko 30cm Presisi Tahan Karat",
    category: "alat-tulis",
    price: 11e3,
    stock: 35,
    lowStockThreshold: 6,
    description: "Penggaris logam baja stainless steel anti patah dan anti karat dengan skala milimeter dan centimeter ukir laser yang tahan lama dan tidak luntur.",
    specifications: {
      "Panjang Skala": "30 cm / 12 Inch",
      "Bahan": "Stainless Steel Baja Kuat",
      "Merek": "Joyko Original"
    },
    image: "https://images.unsplash.com/photo-1589254065878-42c9da997008?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 38,
    soldCount: 290,
    tags: ["Anti Karat", "Skala Presisi"],
    unit: "pcs"
  },
  {
    id: "prod-kertas-hvs",
    sku: "ATK-HVS-020",
    title: "Kertas HVS PaperOne A4 75 GSM Putih Bersih (1 Rim / 500 Lembar)",
    category: "alat-tulis",
    price: 46e3,
    originalPrice: 52e3,
    stock: 45,
    lowStockThreshold: 10,
    description: "Kertas fotokopi & print dokumen mutu premium teknologi ProDigi Nanotechnology. Permukaan ultra-halus, bebas macet (jam-free) di printer inkjet dan laserjet.",
    specifications: {
      "Ukuran": "A4 (210 x 297 mm)",
      "Gramasi": "75 GSM Ultra White",
      "Isi": "1 Rim (500 Lembar)",
      "Merek": "PaperOne Original"
    },
    image: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 115,
    soldCount: 840,
    isFeatured: true,
    tags: ["Kertas Printer", "Jam-Free", "Kebutuhan Kantor"],
    unit: "rim (500 lbr)"
  },
  {
    id: "prod-spidol-snowman",
    sku: "ATK-SPD-021",
    title: "Spidol Whiteboard Snowman Boardmarker BG-12 Anti Kering (Paket 3 Warna)",
    category: "alat-tulis",
    price: 27500,
    originalPrice: 32e3,
    stock: 38,
    lowStockThreshold: 8,
    description: "Spidol papan tulis putih Snowman mudah dihapus tanpa meninggalkan bekas noda. Tinta pekat cepat kering dan dapat diisi ulang (refillable).",
    specifications: {
      "Isi Paket": "3 Batang (Hitam, Biru, Merah)",
      "Tipe Ujung": "Round / Bullet Tip Presisi",
      "Merek": "Snowman Original Japan Quality"
    },
    image: "https://images.unsplash.com/photo-1569683795645-b62e50fbf103?auto=format&fit=crop&w=600&q=80",
    rating: 5,
    reviewCount: 64,
    soldCount: 420,
    tags: ["Mudah Dihapus", "Refillable", "Sekolah & Kantor"],
    unit: "set 3 pcs"
  },
  {
    id: "prod-staples-joyko",
    sku: "ATK-STP-022",
    title: "Stapler Stepler Joyko HD-10 + 1 Kotak Isi Ulang Staples No. 10",
    category: "alat-tulis",
    price: 14500,
    stock: 55,
    lowStockThreshold: 10,
    description: "Stepler ringkas bahan logam kokoh berlapis plastik ergonomis. Mampu menjilid hingga 20 lembar kertas sekaligus dengan presisi rapi.",
    specifications: {
      "Tipe Isi": "Staples No. 10",
      "Kapasitas Jilid": "Hingga 20 Lembar Kertas 70gsm",
      "Kelengkapan": "1 Unit Stapler + 1 Kotak Isi Staples 1000 pcs",
      "Merek": "Joyko HD-10"
    },
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
    rating: 4.8,
    reviewCount: 42,
    soldCount: 310,
    tags: ["Kokoh Tahan Banting", "Paket Hemat"],
    unit: "set"
  },
  {
    id: "prod-gunting-cutter",
    sku: "ATK-GNT-023",
    title: "Gunting Kertas Stainless Joyko SC-838 & Pisau Cutter L-500 Set",
    category: "alat-tulis",
    price: 16500,
    stock: 32,
    lowStockThreshold: 6,
    description: "Set peralatan potong serbaguna untuk kantor, sekolah, dan kerajinan tangan. Bilah baja stainless tajam anti karat dengan handle nyaman.",
    specifications: {
      "Kelengkapan": "1 Gunting Stainless 6.5 Inch + 1 Pisau Cutter Besar L-500",
      "Material": "Baja Stainless Tahan Karat + ABS Grip",
      "Merek": "Joyko Original"
    },
    image: "https://images.unsplash.com/photo-1590736704728-f4730bb30770?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 35,
    soldCount: 260,
    tags: ["Super Tajam", "Stainless"],
    unit: "set 2 in 1"
  },
  {
    id: "prod-stickynotes-joyko",
    sku: "ATK-STK-024",
    title: "Sticky Notes Joyko Pastel 3x3 Inch Kertas Memo Tempel (100 Lembar)",
    category: "alat-tulis",
    price: 7500,
    stock: 60,
    lowStockThreshold: 12,
    description: "Kertas catatan tempel warna pastel lembut. Daya rekat kuat namun tidak meninggalkan sisa lem saat dicabut dari buku, laptop, atau monitor.",
    specifications: {
      "Ukuran": "76 x 76 mm (3 x 3 Inch)",
      "Isi": "100 Lembar",
      "Varian": "Pastel Series (Kuning, Mint, Biru, Pink)",
      "Merek": "Joyko"
    },
    image: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=600&q=80",
    rating: 4.9,
    reviewCount: 56,
    soldCount: 530,
    tags: ["Warna Estetik", "Daya Rekat Pas"],
    unit: "pad 100 lbr"
  },
  {
    id: "prod-map-kancing",
    sku: "ATK-MAP-025",
    title: "Map Dokumen Plastik Kancing Clear Folder Folio F4 (Paket 5 Pcs)",
    category: "alat-tulis",
    price: 17500,
    stock: 40,
    lowStockThreshold: 8,
    description: "Map penyimpan dokumen bahan plastik PP tebal anti air. Dilengkapi kancing pengunci kuat untuk menjaga ijazah, tugas sekolah, dan arsip tetap rapi.",
    specifications: {
      "Ukuran": "Folio / F4 (38 x 26 cm)",
      "Isi": "5 Pcs Map Warna Warni",
      "Bahan": "Polypropylene Tebal Anti Air",
      "Penutup": "Kancing Snap Button Kuat"
    },
    image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80",
    rating: 4.8,
    reviewCount: 29,
    soldCount: 210,
    tags: ["Anti Air", "Muat Folio F4"],
    unit: "paket 5 pcs"
  }
];
var INITIAL_REVIEWS = {
  "prod-minyak": [
    {
      id: "rev-m1",
      userId: "usr-2",
      userName: "Ibu Ratna Susanti",
      rating: 5,
      date: "28 Sep 2026",
      comment: "Minyaknya jernih banget, dipakai goreng ikan dan tahu hasilnya garing kriuk dan tidak cepat hitam. Toko Galas selalu lengkap dan cepat sampai.",
      isVerifiedBuyer: true,
      helpfulCount: 24
    }
  ],
  "prod-indomie": [
    {
      id: "rev-i1",
      userId: "usr-3",
      userName: "Fajar Nugraha",
      rating: 5,
      date: "29 Sep 2026",
      comment: "Paket 5 bungkus murah meriah! Expired date masih sangat panjang tahun 2027. Packing rapi tidak ada mie yang hancur.",
      isVerifiedBuyer: true,
      helpfulCount: 31
    }
  ],
  "prod-stop-kontak": [
    {
      id: "rev-s1",
      userId: "usr-4",
      userName: "Hendra Wijaya",
      rating: 5,
      date: "27 Sep 2026",
      comment: "Stop kontak tebal berbobot mantap, saklarnya empuk dan kabel 3 meternya beneran tembaga SNI. Colokan kulkas dan dispenser aman.",
      isVerifiedBuyer: true,
      helpfulCount: 18
    }
  ],
  "prod-charger": [
    {
      id: "rev-c1",
      userId: "usr-5",
      userName: "Dimas Pratama",
      rating: 5,
      date: "26 Sep 2026",
      comment: "Fast charging 33W jalan lancar di Xiaomi & iPhone! Kepala charger adem berkat teknologi GaN. Mantap toko Galas serba ada!",
      isVerifiedBuyer: true,
      helpfulCount: 15
    }
  ],
  "prod-buku-tulis": [
    {
      id: "rev-atk-1",
      userId: "usr-6",
      userName: "Siti Aminah",
      rating: 5,
      date: "29 Sep 2026",
      comment: "Buku tulis SiDu tebal kertasnya bagus, putih bersih dan garisnya rapi. Anak senang buat tugas sekolah.",
      isVerifiedBuyer: true,
      helpfulCount: 12
    }
  ],
  "prod-pulpen-standard": [
    {
      id: "rev-atk-2",
      userId: "usr-7",
      userName: "Rian Pratama",
      rating: 5,
      date: "30 Sep 2026",
      comment: "Standard AE7 pulpen terfavorit dari jaman sekolah sampai kerja kantor. Tinta lancar tidak bleber, 1 lusin harga murah!",
      isVerifiedBuyer: true,
      helpfulCount: 19
    }
  ],
  "prod-kertas-hvs": [
    {
      id: "rev-atk-3",
      userId: "usr-8",
      userName: "Kurniawan Office",
      rating: 5,
      date: "01 Okt 2026",
      comment: "PaperOne A4 75gsm mantap untuk print skripsi dan berkas kantor. Tidak pernah paper jam di printer Epson.",
      isVerifiedBuyer: true,
      helpfulCount: 9
    }
  ]
};
var INITIAL_COUPONS = [
  {
    code: "GALASHEMAT",
    discountType: "percentage",
    discountValue: 15,
    minPurchase: 5e4,
    maxDiscount: 35e3,
    description: "Diskon 15% maksimal Rp 35.000 dengan belanja min. Rp 50.000 di Galas Mart"
  },
  {
    code: "GRATISONGKIR",
    discountType: "fixed",
    discountValue: 15e3,
    minPurchase: 6e4,
    description: "Potongan ongkir Rp 15.000 untuk pengiriman sembako & kebutuhan harian"
  },
  {
    code: "WARGABARU",
    discountType: "fixed",
    discountValue: 1e4,
    minPurchase: 4e4,
    description: "Voucher sambutan Rp 10.000 khusus tetangga baru di Toko Galas"
  }
];
var INITIAL_USER = {
  id: "usr-1",
  name: "Budi Santoso",
  email: "budi.santoso@gmail.com",
  phone: "0812-8921-7782",
  role: "customer",
  address: "Jl. Melati No. 42, RT 03 / RW 05, Kebayoran Baru, Jakarta Selatan, 12160",
  is2FAEnabled: true
};
var INITIAL_ADMIN = {
  id: "usr-admin",
  name: "Bang Galas (Admin Toko)",
  email: "admin@galasmart.id",
  phone: "0811-7788-9900",
  role: "admin",
  address: "Sentra Kantor Toko Galas, Jakarta Pusat, 10110",
  is2FAEnabled: true
};
var INITIAL_KASIR = {
  id: "usr-kasir",
  name: "Siti Rahma (Kasir Utama)",
  email: "kasir@galasmart.id",
  phone: "0813-1122-3344",
  role: "kasir",
  address: "POS Kasir Gerai Toko Galas No. 01",
  is2FAEnabled: false
};
var INITIAL_STAFF_GUDANG = {
  id: "usr-gudang",
  name: "Agus Santoso (Staff Gudang)",
  email: "gudang@galasmart.id",
  phone: "0819-4455-6677",
  role: "staff_gudang",
  address: "Gudang Logistik & Inventaris Toko Galas Blok B",
  is2FAEnabled: false
};
var INITIAL_OWNER = {
  id: "usr-owner",
  name: "Pak Hendra Galas (Owner & Founder)",
  email: "owner@galasmart.id",
  phone: "0812-9999-8888",
  role: "owner",
  address: "Headquarter Galas Mart Indonesia",
  is2FAEnabled: true
};
var SYSTEM_ACCOUNTS = [
  {
    email: "pembeli@galasmart.id",
    phone: "0812-8921-7782",
    role: "customer",
    user: INITIAL_USER,
    label: "Pembeli (Customer)",
    description: "Belanja katalog sembako/ATK/listrik, keranjang & checkout"
  },
  {
    email: "kasir@galasmart.id",
    phone: "0813-1122-3344",
    role: "kasir",
    user: INITIAL_KASIR,
    label: "Kasir (POS Transaksi)",
    description: "Input transaksi kasir cepat, hitung uang, & cetak struk"
  },
  {
    email: "gudang@galasmart.id",
    phone: "0819-4455-6677",
    role: "staff_gudang",
    user: INITIAL_STAFF_GUDANG,
    label: "Staff Gudang (CRUD Stok & Barang)",
    description: "CRUD tambah/edit/hapus barang, kelola stok fisik & pasokan"
  },
  {
    email: "owner@galasmart.id",
    phone: "0812-9999-8888",
    role: "owner",
    user: INITIAL_OWNER,
    label: "Owner (Grafik Realtime)",
    description: "Eksklusif grafik omset dan data penjualan terjual hari ini"
  },
  {
    email: "admin@galasmart.id",
    phone: "0811-7788-9900",
    role: "admin",
    user: INITIAL_ADMIN,
    label: "Admin (Akses Penuh Toko)",
    description: "Kendali penuh CRUD produk, pesanan, kupon & voucher"
  }
];
var INITIAL_ORDERS = [
  {
    id: "ord-galas-101",
    orderNumber: "GLS-20260928-101",
    userId: "usr-1",
    customerName: "Budi Santoso",
    customerPhone: "0812-8921-7782",
    customerEmail: "budi.santoso@gmail.com",
    shippingAddress: {
      street: "Jl. Melati No. 42, Kebayoran Baru",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      postalCode: "12160",
      note: "Pagar warna hitam, titip di sekuriti jika kosong"
    },
    items: [
      {
        product: INITIAL_PRODUCTS[0],
        // Minyak goreng
        quantity: 2
      },
      {
        product: INITIAL_PRODUCTS[1],
        // Indomie 5 pcs
        quantity: 2
      },
      {
        product: INITIAL_PRODUCTS[5],
        // Stop kontak
        quantity: 1
      }
    ],
    subtotal: 166e3,
    discount: 24900,
    shippingFee: 12e3,
    totalAmount: 153100,
    paymentMethod: "qris",
    paymentStatus: "paid",
    paymentReference: "QRIS-GALAS-9921008234",
    orderStatus: "dikirim",
    createdAt: "28 Sep 2026, 14:20 WIB",
    timeline: [
      {
        status: "menunggu_pembayaran",
        timestamp: "28 Sep 2026, 14:20 WIB",
        description: "Pesanan dibuat oleh pelanggan di Galas Mart"
      },
      {
        status: "diproses",
        timestamp: "28 Sep 2026, 14:22 WIB",
        description: "Pembayaran QRIS Rp 153.100 telah diverifikasi otomatis"
      },
      {
        status: "diproses",
        timestamp: "28 Sep 2026, 15:30 WIB",
        description: "Minyak, mie instan & stop kontak selesai dikemas aman di Gudang Galas"
      },
      {
        status: "dikirim",
        timestamp: "29 Sep 2026, 09:15 WIB",
        description: "Paket diserahkan ke kurir JNE Express (Resi: JNE-GLS-882910)",
        location: "Hub Transit Jakarta Selatan"
      }
    ],
    isReviewed: false
  }
];
var INITIAL_NOTIFICATIONS = [
  {
    id: "notif-1",
    title: "\u{1F69A} Pesanan Sembako & Listrik Sedang Diantar!",
    message: "Pesanan #GLS-20260928-101 sedang dibawa kurir JNE menuju alamat Anda.",
    timestamp: "29 Sep 2026, 09:15 WIB",
    isRead: false,
    type: "shipping",
    orderId: "ord-galas-101"
  },
  {
    id: "notif-2",
    title: "\u{1F4B3} Pembayaran Berhasil Diterima",
    message: "Terima kasih, pembayaran QRIS untuk pesanan di Galas Mart berhasil diverifikasi.",
    timestamp: "28 Sep 2026, 14:22 WIB",
    isRead: true,
    type: "order",
    orderId: "ord-galas-101"
  },
  {
    id: "notif-3",
    title: "\u26A0\uFE0F Peringatan Stok Kritis (Admin)",
    message: "Stok Kepala Charger 33W tersisa 14 unit. Segera lakukan pesanan ke distributor.",
    timestamp: "30 Sep 2026, 08:00 WIB",
    isRead: false,
    type: "stock"
  }
];
var INITIAL_EMAILS = [
  {
    id: "eml-101",
    recipientEmail: "budi.santoso@gmail.com",
    subject: "\u{1F9FE} Faktur & Konfirmasi Pesanan #GLS-20260928-101 - Toko Galas Serba Ada",
    previewText: "Pembayaran telah kami terima. Pesanan sembako & alat listrik Anda saat ini sedang dikirim.",
    timestamp: "28 Sep 2026, 14:23 WIB",
    orderId: "ord-galas-101",
    isOpened: false,
    htmlContent: `
      <div style="font-family: 'Plus Jakarta Sans', sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
        <div style="text-align: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px;">
          <h2 style="color: #0f172a; margin: 0; font-size: 22px;">Toko Galas Serba Ada (GALAS Mart)</h2>
          <p style="color: #64748b; font-size: 13px; margin: 4px 0 0 0;">Segala Ada Langsung Sampai \xB7 Dari Dapur Hingga Listrik Lengkap</p>
        </div>
        <div style="padding: 20px 0;">
          <h3 style="color: #16a34a; margin-top: 0;">Pembayaran Berhasil Dikonfirmasi \u2713</h3>
          <p style="color: #334155; font-size: 14px; line-height: 1.6;">Halo <strong>Budi Santoso</strong>, terima kasih telah berbelanja di <strong>Toko Galas</strong>. Pesanan sembako, minyak, mie, dan stop kontak Anda telah kami kemas rapat dan siap dikirim.</p>
          
          <table style="width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 14px;">
            <tr style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
              <th style="padding: 10px; text-align: left; color: #475569;">Detail Transaksi</th>
              <th style="padding: 10px; text-align: right; color: #475569;">Keterangan</th>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9; color: #64748b;">Nomor Pesanan</td>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9; text-align: right; font-weight: 600;">GLS-20260928-101</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9; color: #64748b;">Metode Pembayaran</td>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9; text-align: right; font-weight: 600;">QRIS Real-Time</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9; color: #64748b;">Total Bayar</td>
              <td style="padding: 10px; border-bottom: 1px solid #f1f5f9; text-align: right; font-weight: 600; color: #d97706;">Rp 153.100</td>
            </tr>
          </table>

          <div style="margin-top: 24px; padding: 16px; background: #f8fafc; border-radius: 8px;">
            <p style="margin: 0 0 6px 0; font-size: 13px; font-weight: 600; color: #334155;">Alamat Pengiriman:</p>
            <p style="margin: 0; font-size: 13px; color: #64748b; line-height: 1.5;">
              Budi Santoso (0812-8921-7782)<br/>
              Jl. Melati No. 42, Kebayoran Baru, Jakarta Selatan, 12160
            </p>
          </div>

          <div style="margin-top: 24px; text-align: center;">
            <p style="font-size: 12px; color: #94a3b8;">Email ini dibuat secara otomatis oleh sistem notifikasi Toko Galas Mart. Data Anda diamankan dengan enkripsi TLS 1.3.</p>
          </div>
        </div>
      </div>
    `
  }
];
var INITIAL_CHAT = [
  {
    id: "chat-1",
    sender: "support",
    senderName: "CS Toko Galas",
    text: "Halo Kak Budi! Selamat datang di Toko Galas Serba Ada. Ada yang bisa kami bantu seputar ketersediaan mie instan, minyak goreng, gula, kabel, stop kontak, jajanan, atau cek pengiriman hari ini?",
    timestamp: "10:00 WIB"
  }
];

// src/db/neon.ts
var getConnectionString = () => {
  const url = (process.env.DATABASE_URL || process.env.NEON_DATABASE_URL || "").trim();
  if (!url || url === "MY_DATABASE_URL") {
    return null;
  }
  return url;
};
var isNeonConfigured = () => {
  return getConnectionString() !== null;
};
var getNeonPool = () => {
  const connectionString = getConnectionString();
  if (!connectionString) {
    throw new Error("Neon DATABASE_URL is not configured.");
  }
  if (!global._neonPgPool) {
    const isLocal = connectionString.includes("localhost") || connectionString.includes("127.0.0.1");
    global._neonPgPool = new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: true },
      max: 10,
      idleTimeoutMillis: 3e4,
      connectionTimeoutMillis: 15e3
    });
    global._neonPgPool.on("error", (err) => {
      console.error("Unexpected error on idle Neon PostgreSQL pool client:", err);
    });
  }
  return global._neonPgPool;
};
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}
function verifyPassword(password, storedHash) {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuffer = Buffer.from(keyHex, "hex");
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derived);
}
var SYSTEM_ROLE_PASSWORD_HASHES = {
  customer: "fd3bf4fe758253462ee6d0be206f51b3:37d1db3d30f69bfd5494d53d0b38100838296c28fba4a3411d3e77cd085536117d5ae27acaf431ccd903b724ab5cbed7e4f06fb3c56d721f4324136065cc83aa",
  kasir: "b5ec4e1b5121513a2f3be12a9e9b87af:350d6d54b07c164827c0d748340c48692a514651457ffbb9482c480976b9116fa04a4216d69e86fef6ce4accbd20d52617cbd63ef534ef140d23eb94e4796b5d",
  staff_gudang: "c813f4341a2e3e7635d2249f3c3464b6:c8a84ddddba73470da96edafd21f5593b5b92b7d58e0a816b0b2d8b49adf6759569c243d43b9d15ab25926d81857f5fa2391b77fc6f001f10bb8c553b559b668",
  owner: "af8faab958911f386ed0d4baf94a1338:b4a442a9cb4f47ab8d9361965aa611163780c531569db982e5de4980a46aee2c0ed591a6fe7e452681e088fffe7767de1d1437231d3af202570518c9669cc7d5",
  admin: "365de9b9c33c2cec5dc727010a5210ac:0fcf83f293c1bee69f800851bb3d45281a4f9af39f3f2ce4aa15e3936e8e06668a10a045a1749344d34a568d1786be67ad0395b5371d27c347a06388cdffa258"
};
var SCHEMA_STATEMENTS = [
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
async function ensureNeonSchemaAndSeed() {
  if (!isNeonConfigured()) return;
  if (!global._neonSchemaInitPromise) {
    global._neonSchemaInitPromise = (async () => {
      const pool = getNeonPool();
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        for (const stmt of SCHEMA_STATEMENTS) {
          await client.query(stmt);
        }
        const prodCountRes = await client.query("SELECT COUNT(*)::int AS cnt FROM products");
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
        const userCountRes = await client.query("SELECT COUNT(*)::int AS cnt FROM users");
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
        const couponCountRes = await client.query("SELECT COUNT(*)::int AS cnt FROM coupons");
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
        const orderCountRes = await client.query("SELECT COUNT(*)::int AS cnt FROM orders");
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
        const revCountRes = await client.query("SELECT COUNT(*)::int AS cnt FROM product_reviews");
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
        const notifCountRes = await client.query("SELECT COUNT(*)::int AS cnt FROM notifications");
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
        const emailCountRes = await client.query("SELECT COUNT(*)::int AS cnt FROM emails");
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
        const chatCountRes = await client.query("SELECT COUNT(*)::int AS cnt FROM chat_messages");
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
        await client.query("COMMIT");
      } catch (err) {
        await client.query("ROLLBACK");
        global._neonSchemaInitPromise = void 0;
        throw err;
      } finally {
        client.release();
      }
    })();
  }
  return global._neonSchemaInitPromise;
}
var mapProductRow = (row) => ({
  id: row.id,
  sku: row.sku,
  title: row.title,
  category: row.category,
  price: Number(row.price),
  originalPrice: row.original_price !== null && row.original_price !== void 0 ? Number(row.original_price) : void 0,
  stock: Number(row.stock),
  lowStockThreshold: Number(row.low_stock_threshold),
  description: row.description || "",
  specifications: row.specifications || {},
  image: row.image || "",
  secondaryImage: row.secondary_image || void 0,
  rating: Number(row.rating),
  reviewCount: Number(row.review_count),
  soldCount: Number(row.sold_count),
  isFeatured: Boolean(row.is_featured),
  tags: Array.isArray(row.tags) ? row.tags : [],
  unit: row.unit || "pcs"
});
var mapOrderRow = (row) => ({
  id: row.id,
  orderNumber: row.order_number,
  userId: row.user_id,
  customerName: row.customer_name,
  customerPhone: row.customer_phone || "",
  customerEmail: row.customer_email || "",
  shippingAddress: row.shipping_address,
  items: Array.isArray(row.items) ? row.items : [],
  subtotal: Number(row.subtotal),
  discount: Number(row.discount),
  shippingFee: Number(row.shipping_fee),
  totalAmount: Number(row.total_amount),
  paymentMethod: row.payment_method,
  paymentStatus: row.payment_status,
  paymentReference: row.payment_reference || "",
  orderStatus: row.order_status,
  createdAt: row.created_at,
  timeline: Array.isArray(row.timeline) ? row.timeline : [],
  isReviewed: Boolean(row.is_reviewed)
});
async function fetchBootstrapState(userId) {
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
    pool.query("SELECT * FROM products ORDER BY is_featured DESC, created_at DESC"),
    pool.query("SELECT * FROM coupons ORDER BY created_at DESC"),
    pool.query("SELECT * FROM orders ORDER BY created_ts DESC"),
    pool.query("SELECT * FROM product_reviews ORDER BY created_ts DESC"),
    pool.query("SELECT * FROM price_alerts ORDER BY created_ts DESC"),
    pool.query("SELECT * FROM notifications ORDER BY created_ts DESC LIMIT 50"),
    pool.query("SELECT * FROM emails ORDER BY created_ts DESC LIMIT 50"),
    pool.query("SELECT * FROM chat_messages ORDER BY created_ts ASC LIMIT 100"),
    userId ? pool.query("SELECT product_id FROM wishlists WHERE user_id = $1 ORDER BY created_at DESC", [userId]) : Promise.resolve({ rows: [] })
  ]);
  const reviewsMap = {};
  for (const row of reviewsRes.rows) {
    if (!reviewsMap[row.product_id]) reviewsMap[row.product_id] = [];
    reviewsMap[row.product_id].push({
      id: row.id,
      userId: row.user_id,
      userName: row.user_name,
      userAvatar: row.user_avatar || void 0,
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
    coupons: couponsRes.rows.map((r) => ({
      code: r.code,
      discountType: r.discount_type,
      discountValue: Number(r.discount_value),
      minPurchase: Number(r.min_purchase),
      maxDiscount: r.max_discount !== null && r.max_discount !== void 0 ? Number(r.max_discount) : void 0,
      description: r.description || ""
    })),
    orders: ordersRes.rows.map(mapOrderRow),
    reviews: reviewsMap,
    priceAlerts: alertsRes.rows.map((r) => ({
      id: r.id,
      productId: r.product_id,
      productTitle: r.product_title,
      email: r.email,
      subscribedAt: r.subscribed_at,
      initialPrice: Number(r.initial_price)
    })),
    notifications: notifsRes.rows.map((r) => ({
      id: r.id,
      title: r.title,
      message: r.message,
      timestamp: r.timestamp,
      isRead: Boolean(r.is_read),
      type: r.type,
      orderId: r.order_id || void 0
    })),
    emails: emailsRes.rows.map((r) => ({
      id: r.id,
      recipientEmail: r.recipient_email,
      subject: r.subject,
      previewText: r.preview_text || "",
      htmlContent: r.html_content,
      timestamp: r.timestamp,
      orderId: r.order_id || "",
      isOpened: Boolean(r.is_opened)
    })),
    chatMessages: chatRes.rows.map((r) => ({
      id: r.id,
      sender: r.sender,
      senderName: r.sender_name,
      text: r.text,
      timestamp: r.timestamp,
      orderReference: r.order_reference || void 0
    })),
    wishlistProductIds: wishlistRes.rows.map((r) => String(r.product_id))
  };
}
async function upsertProductInDb(p) {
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
      p.originalPrice !== void 0 ? Math.max(0, Math.round(p.originalPrice)) : null,
      Math.max(0, Math.floor(p.stock)),
      Math.max(0, Math.floor(p.lowStockThreshold)),
      p.description || "",
      JSON.stringify(p.specifications || {}),
      p.image || "",
      p.secondaryImage ?? null,
      p.rating ?? 5,
      Math.max(0, Math.floor(p.reviewCount ?? 0)),
      Math.max(0, Math.floor(p.soldCount ?? 0)),
      Boolean(p.isFeatured),
      JSON.stringify(p.tags || []),
      p.unit || "pcs"
    ]
  );
}
async function updateProductFieldsInDb(id, updates) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  const existingRes = await pool.query("SELECT * FROM products WHERE id = $1", [id]);
  if (existingRes.rows.length === 0) return;
  const current = mapProductRow(existingRes.rows[0]);
  await upsertProductInDb({ ...current, ...updates, id });
}
async function adjustProductStockInDb(id, deltaOrSet) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  if (typeof deltaOrSet.absoluteStock === "number") {
    await pool.query(
      "UPDATE products SET stock = GREATEST(0, $2), updated_at = NOW() WHERE id = $1",
      [id, Math.floor(deltaOrSet.absoluteStock)]
    );
  } else if (typeof deltaOrSet.amount === "number") {
    await pool.query(
      "UPDATE products SET stock = GREATEST(0, stock + $2), updated_at = NOW() WHERE id = $1",
      [id, Math.trunc(deltaOrSet.amount)]
    );
  }
}
async function bulkUpdateStockInDb(updates) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const u of updates) {
      if (u.mode === "add") {
        await client.query(
          "UPDATE products SET stock = GREATEST(0, stock + $2), updated_at = NOW() WHERE id = $1",
          [u.id, Math.trunc(u.stock)]
        );
      } else {
        await client.query(
          "UPDATE products SET stock = GREATEST(0, $2), updated_at = NOW() WHERE id = $1",
          [u.id, Math.max(0, Math.floor(u.stock))]
        );
      }
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
async function deleteProductFromDb(id) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query("DELETE FROM products WHERE id = $1", [id]);
}
async function upsertOrderInDb(o) {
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
async function updateOrderInDb(id, updates) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  const res = await pool.query("SELECT * FROM orders WHERE id = $1", [id]);
  if (res.rows.length === 0) return;
  const current = mapOrderRow(res.rows[0]);
  await upsertOrderInDb({ ...current, ...updates, id });
}
async function deleteOrderFromDb(id) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query("DELETE FROM orders WHERE id = $1", [id]);
}
async function upsertCouponInDb(c) {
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
      c.maxDiscount !== void 0 ? Math.max(0, Math.round(c.maxDiscount)) : null,
      c.description || ""
    ]
  );
}
async function deleteCouponFromDb(code) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query("DELETE FROM coupons WHERE code = $1", [code.trim().toUpperCase()]);
}
async function insertReviewInDb(productId, r) {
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
async function updateReviewHelpfulInDb(reviewId, delta) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    "UPDATE product_reviews SET helpful_count = GREATEST(0, helpful_count + $2) WHERE id = $1",
    [reviewId, delta]
  );
}
async function deleteReviewFromDb(reviewId) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query("DELETE FROM product_reviews WHERE id = $1", [reviewId]);
}
async function insertPriceAlertInDb(alert) {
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
async function deletePriceAlertFromDb(productId, email) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  if (email) {
    await pool.query(
      "DELETE FROM price_alerts WHERE product_id = $1 AND LOWER(email) = LOWER($2)",
      [productId, email.trim()]
    );
  } else {
    await pool.query("DELETE FROM price_alerts WHERE product_id = $1", [productId]);
  }
}
async function syncWishlistInDb(userId, productIds) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM wishlists WHERE user_id = $1", [userId]);
    for (const pid of productIds) {
      await client.query(
        "INSERT INTO wishlists (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [userId, pid]
      );
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
async function insertNotificationInDb(n) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    `INSERT INTO notifications (id, title, message, timestamp, is_read, type, order_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (id) DO NOTHING`,
    [n.id, n.title, n.message, n.timestamp, Boolean(n.isRead), n.type, n.orderId ?? null]
  );
}
async function markNotificationsReadInDb(id) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  if (id) {
    await pool.query("UPDATE notifications SET is_read = TRUE WHERE id = $1", [id]);
  } else {
    await pool.query("UPDATE notifications SET is_read = TRUE");
  }
}
async function insertEmailInDb(e) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    `INSERT INTO emails (id, recipient_email, subject, preview_text, html_content, timestamp, order_id, is_opened)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     ON CONFLICT (id) DO NOTHING`,
    [e.id, e.recipientEmail, e.subject, e.previewText, e.htmlContent, e.timestamp, e.orderId, Boolean(e.isOpened)]
  );
}
async function insertChatMessageInDb(m) {
  await ensureNeonSchemaAndSeed();
  const pool = getNeonPool();
  await pool.query(
    `INSERT INTO chat_messages (id, sender, sender_name, text, timestamp, order_reference)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (id) DO NOTHING`,
    [m.id, m.sender, m.senderName, m.text, m.timestamp, m.orderReference ?? null]
  );
}
async function registerUserInDb(user, password) {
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
      user.phone || "",
      user.role || "customer",
      user.address || "",
      pwHash,
      Boolean(user.is2FAEnabled)
    ]
  );
}

// server.ts
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var port = process.env.PORT || 3e3;
var IS_VERCEL = Boolean(process.env.VERCEL || process.env.VERCEL_ENV || process.env.NOW_REGION);
if (IS_VERCEL) {
  app.use((req, _res, next) => {
    try {
      const urlObj = new URL(req.url || "/", "http://localhost");
      const rewrittenPath = urlObj.searchParams.get("__path");
      if (rewrittenPath !== null) {
        urlObj.searchParams.delete("__path");
        const cleanSubPath = rewrittenPath.replace(/^\/+/, "");
        const qs = urlObj.searchParams.toString();
        req.url = `/api/${cleanSubPath}${qs ? `?${qs}` : ""}`;
      } else if (typeof req.url === "string" && (req.url.startsWith("/db/") || req.url.startsWith("/ai/") || req.url === "/db" || req.url === "/ai")) {
        req.url = `/api${req.url}`;
      }
    } catch {
    }
    if (req.body !== void 0 && req.readableEnded && req._body === void 0) {
      req._body = true;
    }
    next();
  });
}
app.use(express.json({ limit: "2mb" }));
var EPHEMERAL_FALLBACK_SECRET = crypto2.randomBytes(32).toString("hex");
var cachedSessionSecret = null;
var sessionSecretPromise = null;
async function getSessionSecret() {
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
          const generated = crypto2.randomBytes(32).toString("hex");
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
          console.error("Failed to resolve session signing secret from Neon:", err);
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
async function signSessionToken(payload) {
  const secret = await getSessionSecret();
  const fullPayload = {
    ...payload,
    exp: Date.now() + 1e3 * 60 * 60 * 12
    // 12 hours
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto2.createHmac("sha256", secret).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}
async function verifySessionToken(token) {
  try {
    const [encoded, sig] = token.split(".");
    if (!encoded || !sig) return null;
    const secret = await getSessionSecret();
    const expectedSig = crypto2.createHmac("sha256", secret).update(encoded).digest("base64url");
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto2.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}
var requireRoles = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Sesi tidak ditemukan. Silakan masuk terlebih dahulu." });
      }
      const token = authHeader.slice(7).trim();
      const session = await verifySessionToken(token);
      if (!session || !allowedRoles.includes(session.role)) {
        return res.status(403).json({ error: "Akses ditolak untuk peran ini." });
      }
      req.session = session;
      next();
    } catch (err) {
      console.error("Auth middleware error:", err);
      return res.status(500).json({ error: "Gagal memverifikasi sesi." });
    }
  };
};
var getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({ apiKey });
};
app.post("/api/ai/owner-smart-planner", async (req, res) => {
  try {
    const { totalRevenue, topProducts, selectedMonth, currentSeason } = req.body;
    const ai = getGenAI();
    if (!ai) {
      return res.json({
        success: true,
        isFallback: true,
        campaignTheme: `Festival Berkah Toko Galas - Promo Spesial ${selectedMonth || "Musiman"}`,
        tagline: "Hemat Belanja Kebutuhan Harian, Untung Maksimal Bersama Galas Mart",
        discountStrategies: [
          {
            targetCategory: "Sembako & Kebutuhan Pokok",
            recommendedDiscount: "10% - 15% (Voucher Paket Bundling)",
            rationale: "Kategori dengan turnover volume tertinggi. Diskon bertingkat mendorong peningkatan Average Order Value (AOV).",
            suggestedCouponCode: "GALASBERKAH15"
          },
          {
            targetCategory: "Alat Tulis Kantor & Sekolah (ATK)",
            recommendedDiscount: "Potongan Langsung Rp 10.000 (Min. Belanja Rp 50.000)",
            rationale: "Momen tahun ajaran / awal kuartal memiliki elastisitas permintaan tinggi.",
            suggestedCouponCode: "ATKHEMAT10"
          },
          {
            targetCategory: "Jajanan & Minuman Segar",
            recommendedDiscount: "Beli 3 Gratis 1 atau Diskon Flash 20%",
            rationale: "Margin laba tinggi dengan sifat impulse buying di meja kasir maupun online cart.",
            suggestedCouponCode: "SNACKSERU20"
          }
        ],
        projectedRevenueUplift: "+22.5% Estimasi Peningkatan Omset",
        peakHoursRecommendation: "Lakukan flash promo pada jam 11:00 - 13:00 (Makan siang) dan 18:00 - 20:00 (Pulang kerja) berdasarkan tren transaksi aktif.",
        actionableSteps: [
          "Aktifkan voucher kode di tab Kupon & Promo Dashboard Admin.",
          "Tata produk bundle sembako + minyak di rak paling depan toko fisik & etalase online.",
          "Kirimkan broadcast notifikasi push ke pelanggan setia Toko Galas."
        ]
      });
    }
    const prompt = `Anda adalah konsultan strategi retail & e-commerce senior untuk Toko Galas (toko serba ada modern / minimarket nusantara).
Analisis data penjualan toko berikut:
- Total Omset Hari Ini / Riwayat: Rp ${(totalRevenue || 0).toLocaleString("id-ID")}
- Bulan / Periode Analisis: ${selectedMonth || "Bulan Berjalan"}
- Produk Unggulan: ${JSON.stringify(topProducts || [])}
- Musim / Konteks: ${currentSeason || "Musim Belanja Harian & Gajian"}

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
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    return res.json({ success: true, isFallback: false, ...parsed });
  } catch (error) {
    console.error("Error generating owner smart planner:", error);
    return res.status(500).json({ error: error.message || "Gagal memproses rekomendasi AI" });
  }
});
app.post("/api/ai/warehouse-forecast", async (req, res) => {
  try {
    const { products, selectedProductId } = req.body;
    const ai = getGenAI();
    const now = /* @__PURE__ */ new Date();
    const formatDate = (d) => {
      const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
      return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    };
    const generateTimeline = (currentStock, threshold, dailyRate) => {
      const points = [];
      let tempStock = currentStock;
      for (let i = 0; i <= 14; i++) {
        const d = new Date(now.getTime() + i * 24 * 60 * 60 * 1e3);
        const dayOfWeek = d.getDay();
        const factor = dayOfWeek === 0 || dayOfWeek === 6 ? 1.35 : 0.95;
        const burn = i === 0 ? 0 : Math.round(dailyRate * factor * 10) / 10;
        tempStock = Math.max(0, Math.round((tempStock - burn) * 10) / 10);
        points.push({
          dayIndex: i,
          dayLabel: i === 0 ? "Hari Ini" : `H+${i}`,
          date: `${d.getDate()} ${["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"][d.getMonth()]}`,
          fullDate: formatDate(d),
          projectedStock: tempStock,
          threshold,
          isLowStock: tempStock <= threshold && tempStock > 0,
          isOutOfStock: tempStock <= 0
        });
      }
      return points;
    };
    const targetProducts = (products || []).slice(0, 15);
    if (!ai) {
      const recommendations = targetProducts.map((p) => {
        const dailyRunRate = Math.max(0.8, Math.round((p.soldCount || 12) / 30 * 10) / 10);
        const daysToLowStock = p.stock > p.lowStockThreshold ? Math.max(1, Math.round((p.stock - p.lowStockThreshold) / dailyRunRate)) : 0;
        const daysToEmpty = p.stock > 0 ? Math.max(1, Math.round(p.stock / dailyRunRate)) : 0;
        const lowStockDateObj = new Date(now.getTime() + daysToLowStock * 24 * 60 * 60 * 1e3);
        const stockoutDateObj = new Date(now.getTime() + daysToEmpty * 24 * 60 * 60 * 1e3);
        const suggestedReorder = Math.max(20, Math.round(dailyRunRate * 21));
        const urgency = p.stock <= p.lowStockThreshold ? "KRITIS" : daysToLowStock <= 5 ? "PERLU RESTOCK" : daysToLowStock <= 10 ? "WASPADA" : "STABIL";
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
          predictedLowStockDate: p.stock <= p.lowStockThreshold ? "Sudah Di Bawah Batas" : formatDate(lowStockDateObj),
          daysUntilStockout: daysToEmpty,
          predictedStockoutDate: formatDate(stockoutDateObj),
          recommendedReorderQty: suggestedReorder,
          recommendedOrderDeadline: formatDate(new Date(now.getTime() + Math.max(1, daysToLowStock - 3) * 24 * 60 * 60 * 1e3)),
          urgency,
          reasoning: `Perputaran historis ${dailyRunRate} ${p.unit}/hari. Stok diproyeksikan menyentuh batas minimum (${p.lowStockThreshold} ${p.unit}) pada ${formatDate(lowStockDateObj)} dan habis total pada ${formatDate(stockoutDateObj)}.`,
          timeline: generateTimeline(p.stock, p.lowStockThreshold, dailyRunRate)
        };
      });
      return res.json({
        success: true,
        isFallback: true,
        summary: "Prakiraan cerdas stok gudang menganalisis rasio perputaran barang terjual (sales velocity) dan ambang batas minimum untuk memprediksi tanggal kritis persediaan secara akurat.",
        recommendations
      });
    }
    const prompt = `Anda adalah sistem AI peramalan rantai pasok (Supply Chain & Inventory Demand Forecasting) canggih untuk gudang logistik Toko Galas.
Hari ini adalah: ${formatDate(now)}.

Berikut data inventaris fisik dan performa penjualan produk saat ini:
${JSON.stringify(targetProducts.map((p) => ({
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
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    if (Array.isArray(parsed.recommendations)) {
      parsed.recommendations = parsed.recommendations.map((rec) => {
        if (!rec.timeline || rec.timeline.length < 5) {
          rec.timeline = generateTimeline(rec.currentStock, rec.threshold, rec.dailyBurnRate || 2);
        }
        return rec;
      });
    }
    return res.json({ success: true, isFallback: false, ...parsed });
  } catch (error) {
    console.error("Error generating warehouse forecast:", error);
    return res.status(500).json({ error: error.message || "Gagal memproses peramalan stok" });
  }
});
app.post("/api/ai/auto-tagging", async (req, res) => {
  try {
    const { title, description, category, unit, sku } = req.body;
    const ai = getGenAI();
    if (!ai) {
      const baseTags = ["Produk Asli Galas", "Siap Kirim"];
      if (category === "sembako") baseTags.push("Kebutuhan Pokok", "Dapur", "Pangan Murah");
      if (category === "alat-tulis") baseTags.push("Perlengkapan Sekolah", "Kantor", "ATK Murah");
      if (category === "listrik") baseTags.push("Elektronik Rumah", "SNI Terverifikasi", "Instalasi");
      if (category === "snack") baseTags.push("Camilan Enak", "Jajanan Favorit", "Gurih");
      if (category === "minuman") baseTags.push("Minuman Segar", "Penghilang Dahaga");
      if (category === "perawatan") baseTags.push("Kebersihan Tubuh", "Personal Care");
      if (category === "rumah-tangga") baseTags.push("Peralatan Dapur", "Rumah Rapi");
      if (title.toLowerCase().includes("minyak")) baseTags.push("Minyak Goreng", "Gorengan");
      if (title.toLowerCase().includes("buku")) baseTags.push("Buku Catatan", "Alat Tulis");
      if (title.toLowerCase().includes("kabel")) baseTags.push("Kabel Data", "Fast Charging");
      return res.json({
        success: true,
        isFallback: true,
        tags: Array.from(new Set(baseTags)).slice(0, 6)
      });
    }
    const prompt = `Hasilkan 5 hingga 6 kata kunci / tag pencarian inventaris cerdas (auto-tagging) dalam bahasa Indonesia untuk produk berikut di Toko Galas:
- Judul Produk: ${title}
- Kategori: ${category}
- Deskripsi: ${description || "-"}
- Satuan: ${unit || "pcs"}
- SKU: ${sku || "-"}

Tag harus relevan untuk memudahkan staf gudang dan pelanggan mencari barang (contoh: sinonim produk, fungsi penggunaan, target konsumen, varian).
Format output JSON murni:
{
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}`;
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    return res.json({ success: true, isFallback: false, tags: parsed.tags || [] });
  } catch (error) {
    console.error("Error generating auto tags:", error);
    return res.status(500).json({ error: error.message || "Gagal menghasilkan tag otomatis" });
  }
});
app.post("/api/ai/supplier-finder", async (req, res) => {
  try {
    const { productTitle, category, currentPrice, sku } = req.body;
    const ai = getGenAI();
    if (!ai) {
      const vendorsMap = {
        sembako: [
          { name: "PT Indofood CBP Sukses Makmur Tbk (Distribusi Jabodetabek)", location: "Cakung, Jakarta Timur", estimatedPrice: Math.round(currentPrice * 0.78), minOrder: "50 Dus / Karton", contact: "021-4603990 (Divisi Grosir)", reliability: "99% Resmi Principle" },
          { name: "Grosir Pangan Nusantara Mandiri", location: "Pasar Induk Kramat Jati", estimatedPrice: Math.round(currentPrice * 0.82), minOrder: "10 Karton", contact: "0812-8822-4119", reliability: "96% Pengiriman Cepat" }
        ],
        "alat-tulis": [
          { name: "PT Pabrik Kertas Tjiwi Kimia / Sinar Mas Sales Hub", location: "Pulo Gadung, Jakarta Timur", estimatedPrice: Math.round(currentPrice * 0.74), minOrder: "20 Rim / Pak", contact: "021-3929266 (Sales Retail)", reliability: "98% Principle Langsung" },
          { name: "Sentra Grosir ATK Pasar Pagi Mangga Dua", location: "Mangga Dua, Jakarta Barat", estimatedPrice: Math.round(currentPrice * 0.79), minOrder: "5 Lusin", contact: "0813-1109-8833", reliability: "95% Stok Selalu Ada" }
        ],
        listrik: [
          { name: "Distributor Resmi Schneider & Broco Electric", location: "Glodok Plaza, Jakarta Barat", estimatedPrice: Math.round(currentPrice * 0.75), minOrder: "25 Unit", contact: "021-6298811", reliability: "98% Standar SNI 100%" },
          { name: "CV Sinar Terang Elektrindo", location: "Kenari Mas, Jakarta Pusat", estimatedPrice: Math.round(currentPrice * 0.8), minOrder: "10 Unit", contact: "0817-4921-3301", reliability: "94% COD Tersedia" }
        ]
      };
      const matchedVendors = vendorsMap[category] || [
        { name: "Pusat Distribusi Kulakan Galas Logistik", location: "Kawasan Pergudangan Marunda", estimatedPrice: Math.round(currentPrice * 0.78), minOrder: "20 Unit", contact: "021-8899-7700", reliability: "97% Rekanan Utama" },
        { name: "Mitra Niaga Grosir Sejahtera", location: "Jakarta", estimatedPrice: Math.round(currentPrice * 0.83), minOrder: "10 Unit", contact: "0812-9911-3322", reliability: "94% Pembayaran Tempo 14 Hari" }
      ];
      return res.json({
        success: true,
        isFallback: true,
        procurementAdvice: `Untuk produk ${productTitle}, estimasi harga modal tier grosir berkisar Rp ${Math.round(currentPrice * 0.76).toLocaleString("id-ID")} - Rp ${Math.round(currentPrice * 0.82).toLocaleString("id-ID")} (margin toko ~20-25%). Hubungi distributor resmi principle untuk pesanan di atas 50 unit guna mendapatkan diskon volume.`,
        suggestedSuppliers: matchedVendors
      });
    }
    const prompt = `Anda adalah manajer pengadaan (Procurement & Sourcing Specialist) retail di Indonesia.
Analisis kebutuhan restock untuk produk:
- Nama Barang: ${productTitle}
- Kategori: ${category}
- SKU: ${sku || "-"}
- Harga Eceran Toko Saat Ini: Rp ${(currentPrice || 0).toLocaleString("id-ID")}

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
      model: "gemini-3.8-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });
    const parsed = JSON.parse(response.text || "{}");
    return res.json({ success: true, isFallback: false, ...parsed });
  } catch (error) {
    console.error("Error finding suppliers:", error);
    return res.status(500).json({ error: error.message || "Gagal mencari supplier" });
  }
});
var ALLOWED_ROLES = ["customer", "kasir", "staff_gudang", "owner", "admin"];
var ALLOWED_ORDER_STATUSES = ["menunggu_pembayaran", "diproses", "dikirim", "selesai", "dibatalkan"];
var ALLOWED_PAYMENT_STATUSES = ["unpaid", "paid", "refunded", "expired"];
app.get("/api/db/bootstrap", async (req, res) => {
  if (!isNeonConfigured()) {
    return res.json({ configured: false });
  }
  try {
    const userId = typeof req.query.userId === "string" ? req.query.userId.slice(0, 128) : void 0;
    const state = await fetchBootstrapState(userId);
    return res.json({ configured: true, ...state });
  } catch (err) {
    console.error("Neon bootstrap error:", err);
    return res.status(500).json({ error: "Gagal memuat data dari database Neon." });
  }
});
var inMemoryCustomUsers = /* @__PURE__ */ new Map();
function constantTimeStringEqual(a, b) {
  const hashA = crypto2.createHash("sha256").update(a).digest();
  const hashB = crypto2.createHash("sha256").update(b).digest();
  return crypto2.timingSafeEqual(hashA, hashB);
}
function getEnvRolePassword(role) {
  const envMap = {
    customer: process.env.ROLE_PASSWORD_CUSTOMER,
    kasir: process.env.ROLE_PASSWORD_KASIR,
    staff_gudang: process.env.ROLE_PASSWORD_GUDANG,
    owner: process.env.ROLE_PASSWORD_OWNER,
    admin: process.env.ROLE_PASSWORD_ADMIN
  };
  const val = envMap[role]?.trim();
  return val ? val : null;
}
function resolveSystemAccount(cleanId, selectedRole) {
  if (selectedRole) {
    return SYSTEM_ACCOUNTS.find((a) => a.role === selectedRole) || null;
  }
  if (!cleanId) return null;
  const normalizedPhone = cleanId.replace(/[^0-9]/g, "");
  const exactMatch = SYSTEM_ACCOUNTS.find(
    (acc) => acc.email.toLowerCase() === cleanId || acc.user.email.toLowerCase() === cleanId || acc.user.name.toLowerCase() === cleanId || acc.email.split("@")[0].toLowerCase() === cleanId || acc.role.toLowerCase() === cleanId || acc.label.toLowerCase() === cleanId || normalizedPhone.length >= 6 && acc.phone.replace(/[^0-9]/g, "") === normalizedPhone
  );
  if (exactMatch) return exactMatch;
  if (cleanId.includes("kasir") || cleanId === "pos" || cleanId.includes("cashier")) {
    return SYSTEM_ACCOUNTS.find((a) => a.role === "kasir") || null;
  }
  if (cleanId.includes("gudang") || cleanId.includes("staff") || cleanId === "logistik" || cleanId.includes("warehouse")) {
    return SYSTEM_ACCOUNTS.find((a) => a.role === "staff_gudang") || null;
  }
  if (cleanId.includes("owner") || cleanId.includes("bos") || cleanId.includes("pemilik")) {
    return SYSTEM_ACCOUNTS.find((a) => a.role === "owner") || null;
  }
  if (cleanId.includes("admin")) {
    return SYSTEM_ACCOUNTS.find((a) => a.role === "admin") || null;
  }
  if (cleanId.includes("pembeli") || cleanId.includes("customer") || cleanId.includes("pelanggan")) {
    return SYSTEM_ACCOUNTS.find((a) => a.role === "customer") || null;
  }
  return null;
}
app.post("/api/db/session", async (req, res) => {
  try {
    const { identifier, password, selectedRole } = req.body || {};
    const cleanId = typeof identifier === "string" ? identifier.trim().toLowerCase() : "";
    const cleanPw = typeof password === "string" ? password.trim() : "";
    const requestedRole = ALLOWED_ROLES.includes(selectedRole) ? selectedRole : null;
    if (!cleanPw) {
      return res.status(400).json({ success: false, error: "Harap masukkan kata sandi akun Anda." });
    }
    const looksLikeEmailOrPhone = cleanId.includes("@") || /^[0-9+\-\s]{6,}$/.test(cleanId);
    if (isNeonConfigured() && looksLikeEmailOrPhone) {
      await ensureNeonSchemaAndSeed();
      const pool = getNeonPool();
      const dbUserRes = await pool.query(
        "SELECT * FROM users WHERE LOWER(email) = $1 OR phone = $2 LIMIT 1",
        [cleanId, cleanId]
      );
      if (dbUserRes.rows.length > 0) {
        const row = dbUserRes.rows[0];
        const userRole = ALLOWED_ROLES.includes(row.role) ? row.role : "customer";
        const envPw = getEnvRolePassword(userRole);
        const isSysAccount = SYSTEM_ACCOUNTS.some((acc) => acc.user.id === row.id);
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
            error: "Kata sandi atau akun tersebut bukan untuk peran yang dipilih."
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
    if (looksLikeEmailOrPhone) {
      const normalizedPhone = cleanId.replace(/[^0-9]/g, "");
      const memMatch = Array.from(inMemoryCustomUsers.values()).find(
        (entry) => entry.user.email.toLowerCase() === cleanId || normalizedPhone.length >= 6 && entry.user.phone.replace(/[^0-9]/g, "") === normalizedPhone
      );
      if (memMatch) {
        if (!verifyPassword(cleanPw, memMatch.passwordHash)) {
          return res.status(401).json({
            success: false,
            error: "Kata sandi tidak sesuai dengan akun Anda."
          });
        }
        const token = await signSessionToken({ userId: memMatch.user.id, role: "customer" });
        return res.json({ success: true, token, role: "customer", user: memMatch.user });
      }
    }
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
          "SELECT password_hash FROM users WHERE id = $1 OR LOWER(email) = $2 LIMIT 1",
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
      error: "Peran/akun tidak dikenali atau kata sandi salah. Pilih peran lalu masukkan kata sandi yang sesuai."
    });
  } catch (err) {
    console.error("Session creation error:", err);
    return res.status(500).json({ success: false, error: "Gagal memverifikasi sesi autentikasi." });
  }
});
app.post("/api/db/users/register", async (req, res) => {
  try {
    const { user, password } = req.body || {};
    if (!user || typeof user.name !== "string" || typeof user.email !== "string") {
      return res.status(400).json({ error: "Data pengguna tidak lengkap." });
    }
    const cleanPw = typeof password === "string" ? password.trim() : "";
    if (cleanPw.length < 6) {
      return res.status(400).json({ error: "Kata sandi minimal 6 karakter." });
    }
    const safeUser = {
      id: typeof user.id === "string" && user.id ? user.id : `usr-${Date.now()}`,
      name: user.name.trim(),
      phone: typeof user.phone === "string" ? user.phone.trim() : "",
      email: user.email.trim().toLowerCase(),
      address: typeof user.address === "string" ? user.address.trim() : "DKI Jakarta",
      role: "customer",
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
    const token = await signSessionToken({ userId: safeUser.id, role: "customer" });
    return res.json({ success: true, persisted: isNeonConfigured(), token, user: safeUser });
  } catch (err) {
    console.error("Register user DB error:", err);
    return res.status(500).json({ error: "Gagal menyimpan akun pengguna ke database." });
  }
});
app.post("/api/db/products", requireRoles(["admin", "staff_gudang"]), async (req, res) => {
  try {
    const product = req.body;
    if (!product || typeof product.id !== "string" || typeof product.title !== "string" || typeof product.price !== "number") {
      return res.status(400).json({ error: "Data produk tidak valid." });
    }
    if (isNeonConfigured()) {
      await upsertProductInDb(product);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Create product DB error:", err);
    return res.status(500).json({ error: "Gagal menyimpan produk ke database." });
  }
});
app.patch("/api/db/products/:id", requireRoles(["admin", "staff_gudang"]), async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body || {};
    if (!id) return res.status(400).json({ error: "ID produk diperlukan." });
    if (isNeonConfigured()) {
      if (typeof updates.absoluteStock === "number") {
        await adjustProductStockInDb(id, { absoluteStock: updates.absoluteStock });
      } else if (typeof updates.stockDelta === "number") {
        await adjustProductStockInDb(id, { amount: updates.stockDelta });
      } else {
        await updateProductFieldsInDb(id, updates);
      }
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Update product DB error:", err);
    return res.status(500).json({ error: "Gagal memperbarui produk di database." });
  }
});
app.post("/api/db/products/bulk-stock", requireRoles(["admin", "staff_gudang"]), async (req, res) => {
  try {
    const { updates } = req.body || {};
    if (!Array.isArray(updates)) {
      return res.status(400).json({ error: "Daftar pembaruan stok harus berupa array." });
    }
    const cleanUpdates = updates.filter((u) => typeof u?.id === "string" && typeof u?.stock === "number" && Number.isFinite(u.stock)).map((u) => ({
      id: u.id,
      stock: u.stock,
      mode: u.mode === "add" ? "add" : "set"
    }));
    if (isNeonConfigured() && cleanUpdates.length > 0) {
      await bulkUpdateStockInDb(cleanUpdates);
    }
    return res.json({ success: true, persisted: isNeonConfigured(), count: cleanUpdates.length });
  } catch (err) {
    console.error("Bulk stock DB error:", err);
    return res.status(500).json({ error: "Gagal melakukan bulk update stok." });
  }
});
app.delete("/api/db/products/:id", requireRoles(["admin", "staff_gudang"]), async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: "ID produk diperlukan." });
    if (isNeonConfigured()) {
      await deleteProductFromDb(id);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Delete product DB error:", err);
    return res.status(500).json({ error: "Gagal menghapus produk dari database." });
  }
});
app.post("/api/db/orders", async (req, res) => {
  try {
    const { order, deductStock } = req.body || {};
    if (!order || typeof order.id !== "string" || typeof order.orderNumber !== "string" || !Array.isArray(order.items)) {
      return res.status(400).json({ error: "Data pesanan tidak valid." });
    }
    if (isNeonConfigured()) {
      await upsertOrderInDb(order);
      if (deductStock) {
        for (const item of order.items) {
          if (item?.product?.id && typeof item?.quantity === "number" && item.quantity > 0) {
            await adjustProductStockInDb(item.product.id, { amount: -Math.floor(item.quantity) });
          }
        }
      }
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Create order DB error:", err);
    return res.status(500).json({ error: "Gagal menyimpan pesanan ke database." });
  }
});
app.patch("/api/db/orders/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { updates, deductItems } = req.body || {};
    if (!id || !updates) return res.status(400).json({ error: "Data pembaruan pesanan tidak valid." });
    if (updates.orderStatus && !ALLOWED_ORDER_STATUSES.includes(updates.orderStatus)) {
      return res.status(400).json({ error: "Status pesanan tidak valid." });
    }
    if (updates.paymentStatus && !ALLOWED_PAYMENT_STATUSES.includes(updates.paymentStatus)) {
      return res.status(400).json({ error: "Status pembayaran tidak valid." });
    }
    if (isNeonConfigured()) {
      await updateOrderInDb(id, updates);
      if (Array.isArray(deductItems)) {
        for (const item of deductItems) {
          if (item?.product?.id && typeof item?.quantity === "number" && item.quantity > 0) {
            await adjustProductStockInDb(item.product.id, { amount: -Math.floor(item.quantity) });
          }
        }
      }
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Update order DB error:", err);
    return res.status(500).json({ error: "Gagal memperbarui status pesanan." });
  }
});
app.delete("/api/db/orders/:id", requireRoles(["admin", "owner"]), async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: "ID pesanan diperlukan." });
    if (isNeonConfigured()) {
      await deleteOrderFromDb(id);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Delete order DB error:", err);
    return res.status(500).json({ error: "Gagal menghapus pesanan dari database." });
  }
});
app.post("/api/db/coupons", requireRoles(["admin"]), async (req, res) => {
  try {
    const coupon = req.body;
    if (!coupon || typeof coupon.code !== "string" || typeof coupon.discountValue !== "number") {
      return res.status(400).json({ error: "Data kupon tidak valid." });
    }
    if (isNeonConfigured()) {
      await upsertCouponInDb(coupon);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Upsert coupon DB error:", err);
    return res.status(500).json({ error: "Gagal menyimpan kupon ke database." });
  }
});
app.delete("/api/db/coupons/:code", requireRoles(["admin"]), async (req, res) => {
  try {
    const { code } = req.params;
    if (!code) return res.status(400).json({ error: "Kode kupon diperlukan." });
    if (isNeonConfigured()) {
      await deleteCouponFromDb(code);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Delete coupon DB error:", err);
    return res.status(500).json({ error: "Gagal menghapus kupon dari database." });
  }
});
app.post("/api/db/reviews", async (req, res) => {
  try {
    const { productId, review, nextRating, nextReviewCount } = req.body || {};
    if (typeof productId !== "string" || !review || typeof review.id !== "string") {
      return res.status(400).json({ error: "Data ulasan tidak valid." });
    }
    if (isNeonConfigured()) {
      await insertReviewInDb(productId, review);
      if (typeof nextRating === "number" && typeof nextReviewCount === "number") {
        await updateProductFieldsInDb(productId, { rating: nextRating, reviewCount: nextReviewCount });
      }
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Add review DB error:", err);
    return res.status(500).json({ error: "Gagal menyimpan ulasan ke database." });
  }
});
app.post("/api/db/reviews/:id/vote", async (req, res) => {
  try {
    const { id } = req.params;
    const delta = req.body?.delta === -1 ? -1 : 1;
    if (isNeonConfigured()) {
      await updateReviewHelpfulInDb(id, delta);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Vote review DB error:", err);
    return res.status(500).json({ error: "Gagal memperbarui suara ulasan." });
  }
});
app.delete("/api/db/reviews/:id", requireRoles(["admin"]), async (req, res) => {
  try {
    const { id } = req.params;
    if (isNeonConfigured()) {
      await deleteReviewFromDb(id);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Delete review DB error:", err);
    return res.status(500).json({ error: "Gagal menghapus ulasan." });
  }
});
app.post("/api/db/price-alerts", async (req, res) => {
  try {
    const alert = req.body;
    if (!alert || typeof alert.productId !== "string" || typeof alert.email !== "string") {
      return res.status(400).json({ error: "Data pengingat harga tidak valid." });
    }
    if (isNeonConfigured()) {
      await insertPriceAlertInDb(alert);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Insert price alert DB error:", err);
    return res.status(500).json({ error: "Gagal menyimpan langganan notifikasi harga." });
  }
});
app.delete("/api/db/price-alerts", async (req, res) => {
  try {
    const { productId, email } = req.body || {};
    if (typeof productId !== "string") {
      return res.status(400).json({ error: "ID produk diperlukan." });
    }
    if (isNeonConfigured()) {
      await deletePriceAlertFromDb(productId, typeof email === "string" ? email : void 0);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Delete price alert DB error:", err);
    return res.status(500).json({ error: "Gagal menghapus langganan notifikasi harga." });
  }
});
app.post("/api/db/wishlist/sync", async (req, res) => {
  try {
    const { userId, productIds } = req.body || {};
    if (typeof userId !== "string" || !Array.isArray(productIds)) {
      return res.status(400).json({ error: "Data wishlist tidak valid." });
    }
    const cleanIds = productIds.filter((id) => typeof id === "string").slice(0, 200);
    if (isNeonConfigured()) {
      await syncWishlistInDb(userId.slice(0, 128), cleanIds);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Sync wishlist DB error:", err);
    return res.status(500).json({ error: "Gagal menyinkronkan wishlist." });
  }
});
app.post("/api/db/notifications", async (req, res) => {
  try {
    const notif = req.body;
    if (!notif || typeof notif.id !== "string" || typeof notif.title !== "string") {
      return res.status(400).json({ error: "Data notifikasi tidak valid." });
    }
    if (isNeonConfigured()) {
      await insertNotificationInDb(notif);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Insert notif DB error:", err);
    return res.status(500).json({ error: "Gagal menyimpan notifikasi." });
  }
});
app.patch("/api/db/notifications/read", async (req, res) => {
  try {
    const id = typeof req.body?.id === "string" ? req.body.id : void 0;
    if (isNeonConfigured()) {
      await markNotificationsReadInDb(id);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Read notif DB error:", err);
    return res.status(500).json({ error: "Gagal memperbarui status notifikasi." });
  }
});
app.post("/api/db/emails", async (req, res) => {
  try {
    const email = req.body;
    if (!email || typeof email.id !== "string" || typeof email.recipientEmail !== "string") {
      return res.status(400).json({ error: "Data email tidak valid." });
    }
    if (isNeonConfigured()) {
      await insertEmailInDb(email);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Insert email DB error:", err);
    return res.status(500).json({ error: "Gagal menyimpan faktur email." });
  }
});
app.post("/api/db/chat", async (req, res) => {
  try {
    const msg = req.body;
    if (!msg || typeof msg.id !== "string" || typeof msg.text !== "string") {
      return res.status(400).json({ error: "Data pesan chat tidak valid." });
    }
    if (isNeonConfigured()) {
      await insertChatMessageInDb(msg);
    }
    return res.json({ success: true, persisted: isNeonConfigured() });
  } catch (err) {
    console.error("Insert chat DB error:", err);
    return res.status(500).json({ error: "Gagal menyimpan pesan chat." });
  }
});
app.all("/api/*", (req, res) => {
  return res.status(404).json({
    error: `Endpoint API tidak ditemukan: ${req.method} ${req.url}`
  });
});
async function startLocalServer() {
  if (process.env.NODE_ENV !== "production") {
    const vitePkg = "vite";
    const { createServer } = await import(vitePkg);
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }
  app.listen(port, () => {
    console.log(`Toko Galas Full-Stack Server running on port ${port}`);
  });
}
if (!IS_VERCEL) {
  void startLocalServer();
}
var server_default = app;
export {
  server_default as default
};
