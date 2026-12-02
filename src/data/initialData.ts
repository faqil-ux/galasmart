import { Product, Coupon, Order, User, UserRole, ProductReview, EmailNotification, PushNotification, ChatMessage } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_general_store_1790821299967.jpg';
export const COFFEE_IMAGE = '/src/assets/images/product_specialty_coffee_1790821313149.jpg';
export const HEADPHONE_IMAGE = '/src/assets/images/product_premium_electronics_1790821326439.jpg';
export const SKINCARE_IMAGE = '/src/assets/images/product_natural_skincare_1790821338217.jpg';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-minyak',
    sku: 'SBK-MYK-001',
    title: 'Minyak Goreng Sawit Premium 2 Liter Pouch (Bimoli / Tropical)',
    category: 'sembako',
    price: 38500,
    originalPrice: 42000,
    stock: 45,
    lowStockThreshold: 10,
    description: 'Minyak goreng sawit pilihan melalui proses pemurnian ganda menghasilkan minyak jernih, tahan panas, dan membuat gorengan lebih renyah serta higienis untuk keluarga.',
    specifications: {
      'Volume': '2.0 Liter',
      'Kemasan': 'Pouch Refill Ergonomis',
      'Kandungan': 'Vitamin A & Omega 9 Alami',
      'Sertifikasi': 'BPOM RI & Halal MUI'
    },
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 128,
    soldCount: 940,
    isFeatured: true,
    tags: ['Kebutuhan Pokok', 'Best Seller', 'Jernih'],
    unit: 'pouch'
  },
  {
    id: 'prod-indomie',
    sku: 'SBK-MIE-002',
    title: 'Mie Instan Goreng Spesial (Paket Hemat 5 Bungkus)',
    category: 'sembako',
    price: 15500,
    originalPrice: 17500,
    stock: 80,
    lowStockThreshold: 15,
    description: 'Mie instan goreng favorit nusantara dengan taburan bawang goreng renyah dan bumbu gurih khas. Pilihan praktis dan lezat untuk santapan setiap saat.',
    specifications: {
      'Isi Paket': '5 Bungkus @ 85 gram',
      'Varian': 'Goreng Spesial Original',
      'Sertifikasi': 'BPOM RI & Halal MUI',
      'Masa Simpan': '10 Bulan'
    },
    image: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=600&q=80',
    rating: 5.0,
    reviewCount: 310,
    soldCount: 2450,
    isFeatured: true,
    tags: ['Favorit Warga', 'Murah Meriah'],
    unit: 'pack 5 pcs'
  },
  {
    id: 'prod-gula',
    sku: 'SBK-GLA-003',
    title: 'Gula Pasir Kristal Putih Murni 1kg (Gulaku / Rose Brand)',
    category: 'sembako',
    price: 18000,
    stock: 50,
    lowStockThreshold: 10,
    description: 'Gula pasir kristal putih dari tebu pilihan bermutu tinggi, diproses secara higienis tanpa pemutih sintetis. Memberikan rasa manis alami untuk masakan dan aneka minuman.',
    specifications: {
      'Berat Bersih': '1.000 gram (1 kg)',
      'Bahan Baku': '100% Tebu Alami',
      'Kualitas': 'Gula Kristal Putih Premium (GKP)',
      'Kemasan': 'Plastik Food Grade Tebal'
    },
    image: 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 84,
    soldCount: 810,
    isFeatured: true,
    tags: ['Manis Alami', 'Higienis'],
    unit: 'kg'
  },
  {
    id: 'prod-beras',
    sku: 'SBK-BRS-004',
    title: 'Beras Ramos Pandan Wangi Pulen Asli Cianjur 5kg',
    category: 'sembako',
    price: 92000,
    stock: 35,
    lowStockThreshold: 8,
    description: 'Beras pandan wangi asli dengan bulir utuh putih bersih alami tanpa pemutih, pengawet, maupun pewangi kimia. Menghasilkan nasi pulen beraroma wangi pandan alami khas nusantara.',
    specifications: {
      'Berat': '5 kg',
      'Varietas': 'Pandan Wangi Murni',
      'Tingkat Kepecahan': '< 5%',
      'Sertifikasi': 'Kementan RI'
    },
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 64,
    soldCount: 780,
    tags: ['Bahan Pokok', 'Bebas Pengawet'],
    unit: 'karung'
  },
  {
    id: 'prod-kabel-data',
    sku: 'LST-KBL-005',
    title: 'Kabel Data Fast Charging Type-C to Type-C 100W Braided 1.2M',
    category: 'listrik',
    price: 42000,
    originalPrice: 65000,
    stock: 28,
    lowStockThreshold: 5,
    description: 'Kabel pengisian daya super cepat daya hantar hingga 100W PD. Dilapisi anyaman nilon braided tebal anti kusut, tahan tekukan hingga 20.000 kali, serta chip E-Marker pintar pelindung baterai.',
    specifications: {
      'Tipe Port': 'USB Type-C to Type-C',
      'Daya Maksimal': '100 Watt (20V/5A)',
      'Panjang': '1.2 Meter',
      'Material': 'Zinc Alloy + High-Density Nylon Braided'
    },
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 72,
    soldCount: 460,
    tags: ['Fast Charging', 'Kuat & Awet'],
    unit: 'pcs'
  },
  {
    id: 'prod-stop-kontak',
    sku: 'LST-STP-006',
    title: 'Stop Kontak 4 Lubang Arde + Saklar Otomatis Kabel 3 Meter',
    category: 'listrik',
    price: 58000,
    originalPrice: 75000,
    stock: 19,
    lowStockThreshold: 4,
    description: 'Stop kontak serbaguna 4 lubang berstandar SNI lengkap dengan saklar on/off individu lampu indikator, kabel tembaga murni 3 meter, dan material tahan panas polikarbonat anti-api.',
    specifications: {
      'Jumlah Lubang': '4 Lubang Arde (Grounding)',
      'Panjang Kabel': '3 Meter Tembaga Murni SNI',
      'Kapasitas Beban': 'Maksimal 10A / 2500 Watt',
      'Sertifikasi': 'SNI 04-3892.1-2006'
    },
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 53,
    soldCount: 310,
    isFeatured: true,
    tags: ['Standar SNI', 'Anti Konslet'],
    unit: 'unit'
  },
  {
    id: 'prod-charger',
    sku: 'LST-CHG-007',
    title: 'Kepala Charger Adaptor 33W GaN Dual Port USB-C & USB-A Fast Charge',
    category: 'listrik',
    price: 89000,
    originalPrice: 120000,
    stock: 14,
    lowStockThreshold: 3,
    description: 'Adaptor charger ringkas teknologi GaN (Gallium Nitride) tidak cepat panas. Mendukung protokol Power Delivery 33W dan Quick Charge 3.0 kompatibel untuk iPhone, Samsung, Xiaomi, dan tablet.',
    specifications: {
      'Output': 'USB-C (33W PD) + USB-A (QC 18W)',
      'Teknologi': 'GaN Smart IC Protection',
      'Fitur': 'Proteksi arus pendek, tegangan berlebih, dan overcharging',
      'Garansi': '6 Bulan Rusak Ganti Baru'
    },
    image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 46,
    soldCount: 280,
    tags: ['Teknologi GaN', 'Garansi 6 Bulan'],
    unit: 'unit'
  },
  {
    id: 'prod-jajan-chitato',
    sku: 'SNK-CHT-008',
    title: 'Chitato Sapi Panggang Keripik Kentang Gurih Renyah 68g',
    category: 'snack',
    price: 12500,
    stock: 60,
    lowStockThreshold: 10,
    description: 'Keripik kentang bergelombang dengan bumbu daging sapi panggang legendaris. Rasa gurih meresap sempurna di setiap gigitan, camilan pas saat santai atau nonton bareng.',
    specifications: {
      'Berat Bersih': '68 gram',
      'Rasa': 'Beef Barbeque (Sapi Panggang)',
      'Sertifikasi': 'BPOM RI & Halal MUI'
    },
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 110,
    soldCount: 1420,
    tags: ['Camilan Wajib', 'Renyah'],
    unit: 'bungkus'
  },
  {
    id: 'prod-jajan-bengbeng',
    sku: 'SNK-BBG-009',
    title: 'Beng-Beng Cokelat Wafer Karamel Krispi Share Pack Isi 10 Pcs',
    category: 'snack',
    price: 23000,
    originalPrice: 26000,
    stock: 40,
    lowStockThreshold: 8,
    description: 'Kombinasi 4 kelezatan: wafer renyah, karamel kenyal, krispi beras, dan balutan cokelat susu tebal. Kemasan share pack isi 10 bungkus pas untuk dinikmati bersama.',
    specifications: {
      'Isi Kemasan': '10 Bungkus @ 25g',
      'Varian': 'Chocolate Caramel Crispy Wafer',
      'Sertifikasi': 'BPOM RI & Halal MUI'
    },
    image: 'https://images.unsplash.com/photo-1582293041079-7814c2f12063?auto=format&fit=crop&w=600&q=80',
    rating: 5.0,
    reviewCount: 95,
    soldCount: 980,
    tags: ['Paling Laris', 'Manis Lezat'],
    unit: 'pack 10 pcs'
  },
  {
    id: 'prod-minuman-teh',
    sku: 'MNM-THB-010',
    title: 'Teh Botol Sosro Kotak Segar 250ml (Paket 6 Kotak)',
    category: 'minuman',
    price: 19500,
    stock: 55,
    lowStockThreshold: 10,
    description: 'Minuman teh melati asli Indonesia diseduh dari daun teh pilihan dengan aroma wangi melati alami dan rasa manis pas. Lebih segar dinikmati dalam kondisi dingin.',
    specifications: {
      'Isi Paket': '6 Kotak @ 250 ml',
      'Kemasan': 'Tetra Pak Ramah Lingkungan',
      'Sertifikasi': 'BPOM RI & Halal MUI'
    },
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 78,
    soldCount: 860,
    tags: ['Segar Dingin', 'Teh Melati Asli'],
    unit: 'paket 6 pcs'
  },
  {
    id: 'prod-minuman-susu',
    sku: 'MNM-ULT-011',
    title: 'Susu UHT Ultra Milk Full Cream / Cokelat 1000ml (1 Liter)',
    category: 'minuman',
    price: 21000,
    stock: 42,
    lowStockThreshold: 8,
    description: 'Susu sapi segar alami dengan proses pemanasan UHT menjaga kesegaran dan nutrisi penting kalsium, protein, fosfor, serta vitamin esensial bagi tubuh.',
    specifications: {
      'Volume': '1.000 ml (1 Liter)',
      'Varian': 'Full Cream / Cokelat',
      'Sertifikasi': 'BPOM RI & Halal MUI'
    },
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80',
    rating: 5.0,
    reviewCount: 140,
    soldCount: 1200,
    tags: ['Sumber Kalsium', 'Segar'],
    unit: 'kotak 1L'
  },
  {
    id: 'prod-sabun',
    sku: 'PRW-SBN-012',
    title: 'Sabun Mandi Cair Lifebuoy Total 10 Antibakteri Pouch Refill 825ml',
    category: 'perawatan',
    price: 34000,
    originalPrice: 41000,
    stock: 30,
    lowStockThreshold: 6,
    description: 'Sabun cair antibakteri dengan formula Activ Silver+ perlindungan kuat terhadap 10 kuman penyebab masalah kesehatan kulit. Busa melimpah menjaga kulit tetap bersih dan segar sekeluarga.',
    specifications: {
      'Volume': '825 ml Refill',
      'Varian': 'Total 10 Red Protection',
      'Sertifikasi': 'BPOM RI & Halal MUI'
    },
    image: 'https://images.unsplash.com/photo-1608248597359-5975d04588df?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 88,
    soldCount: 710,
    tags: ['Perlindungan Kuman', 'Hemat Isi Ulang'],
    unit: 'pouch 825ml'
  },
  {
    id: 'prod-shampo',
    sku: 'PRW-SHP-013',
    title: 'Shampo Pantene Anti Dandruff & Hair Fall Control 290ml',
    category: 'perawatan',
    price: 41500,
    originalPrice: 49000,
    stock: 25,
    lowStockThreshold: 5,
    description: 'Formula Pro-Vitamin dengan ZPT menuntaskan ketombe hingga ke akar dan menutrisi batang rambut agar tidak mudah rontok karena patah saat disisir.',
    specifications: {
      'Volume': '290 ml Botol',
      'Formula': 'Pro-V Active Anti Dandruff & Hair Fall',
      'Sertifikasi': 'BPOM RI'
    },
    image: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 62,
    soldCount: 490,
    tags: ['Bebas Ketombe', 'Rambut Kuat'],
    unit: 'botol 290ml'
  },
  {
    id: 'prod-kopi',
    sku: 'SBK-KOP-014',
    title: 'Kopi Arabika Single Origin Gayo Artisan 250g',
    category: 'sembako',
    price: 85000,
    originalPrice: 110000,
    stock: 24,
    lowStockThreshold: 5,
    description: 'Biji kopi arabika pilihan dari dataran tinggi Aceh Gayo, dipanggang dengan profil medium roast menghasilkan aroma floral lembut dengan sentuhan rasa dark chocolate dan acidity seimbang.',
    specifications: {
      'Asal Daerah': 'Takengon, Aceh Tengah',
      'Ketinggian': '1450 - 1600 mdpl',
      'Proses': 'Full Washed',
      'Berat Bersih': '250 gram'
    },
    image: COFFEE_IMAGE,
    rating: 4.9,
    reviewCount: 48,
    soldCount: 312,
    tags: ['Organik', 'Fresh Roast'],
    unit: 'kemasan'
  },
  {
    id: 'prod-buku-tulis',
    sku: 'ATK-BDU-015',
    title: 'Buku Tulis Sinar Dunia (SiDu) Garis 38 Lembar (Paket 10 Buku)',
    category: 'alat-tulis',
    price: 38000,
    originalPrice: 45000,
    stock: 50,
    lowStockThreshold: 10,
    description: 'Buku tulis sekolah berkualitas tinggi dengan kertas putih bersih, halus, dan tebal tidak mudah tembus tinta. Cocok untuk catatan sekolah anak, kuliah, dan catatan harian.',
    specifications: {
      'Isi Paket': '10 Buku @ 38 Lembar',
      'Merek': 'Sinar Dunia (SiDu) Original',
      'Ukuran': 'Kwarto / B5',
      'Kualitas Kertas': 'Putih Halus 70 GSM'
    },
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 84,
    soldCount: 620,
    isFeatured: true,
    tags: ['Alat Tulis Sekolah', 'Kertas Tebal'],
    unit: 'pak 10 buku'
  },
  {
    id: 'prod-pulpen-standard',
    sku: 'ATK-PLP-016',
    title: 'Pulpen Standard AE7 Tip 0.5mm Tinta Hitam Pekat (Paket 12 Pcs / 1 Lusin)',
    category: 'alat-tulis',
    price: 26000,
    originalPrice: 32000,
    stock: 65,
    lowStockThreshold: 12,
    description: 'Ballpoint pen legendaris Standard AE7 dengan mata pena 0.5mm berbahan baja presisi. Aliran tinta super lancar, tidak mudah macet, dan cepat kering di atas kertas.',
    specifications: {
      'Isi Kemasan': '1 Lusin (12 Batang Pulpen)',
      'Ketebalan Garis': '0.5 mm Ultra Fine Tip',
      'Warna Tinta': 'Hitam Pekat Anti Macet',
      'Merek': 'Standard AE7 Original'
    },
    image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80',
    rating: 5.0,
    reviewCount: 142,
    soldCount: 1100,
    isFeatured: true,
    tags: ['Best Seller ATK', 'Tinta Lancar'],
    unit: 'lusin (12 pcs)'
  },
  {
    id: 'prod-pensil-fabercastell',
    sku: 'ATK-PNS-017',
    title: 'Pensil 2B Ujian Faber-Castell Asli (Paket 6 Batang + Rautan + Penghapus)',
    category: 'alat-tulis',
    price: 24500,
    originalPrice: 28000,
    stock: 40,
    lowStockThreshold: 8,
    description: 'Pensil 2B standar komputer OMR untuk ujian sekolah, CPNS, dan tes kerja. Lead lembut tidak mudah patah saat diraut dan terbaca sempurna oleh mesin scanner OMR.',
    specifications: {
      'Isi Set': '6 Pensil 2B + 1 Rautan Mini + 1 Penghapus Hitam Bebas Debu',
      'Tingkat Kehitaman': '2B Standard Ujian Komputer',
      'Merek': 'Faber-Castell Original SV Bonding'
    },
    image: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 76,
    soldCount: 480,
    tags: ['Standar Ujian Komputer', 'Tidak Mudah Patah'],
    unit: 'set komplit'
  },
  {
    id: 'prod-tipex-joyko',
    sku: 'ATK-TPX-018',
    title: 'Correction Tape Joyko CT-522 Pita Penghapus Kering 12 Meter',
    category: 'alat-tulis',
    price: 8500,
    stock: 48,
    lowStockThreshold: 10,
    description: 'Tipe-x pita kering Joyko praktis dan bersih, tidak berbau dan tidak perlu menunggu kering seperti tipe-x cair. Langsung bisa ditimpa tulisan pulpen dengan mulus.',
    specifications: {
      'Panjang Pita': '12 Meter x Lebar 5 mm',
      'Merek': 'Joyko CT-522 Original',
      'Tipe': 'Pita Kering Kertas Putih Halus'
    },
    image: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 52,
    soldCount: 390,
    tags: ['Praktis Bersih', 'Cepat Kering'],
    unit: 'pcs'
  },
  {
    id: 'prod-penggaris-joyko',
    sku: 'ATK-PGR-019',
    title: 'Penggaris Besi Stainless Steel Joyko 30cm Presisi Tahan Karat',
    category: 'alat-tulis',
    price: 11000,
    stock: 35,
    lowStockThreshold: 6,
    description: 'Penggaris logam baja stainless steel anti patah dan anti karat dengan skala milimeter dan centimeter ukir laser yang tahan lama dan tidak luntur.',
    specifications: {
      'Panjang Skala': '30 cm / 12 Inch',
      'Bahan': 'Stainless Steel Baja Kuat',
      'Merek': 'Joyko Original'
    },
    image: 'https://images.unsplash.com/photo-1589254065878-42c9da997008?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 38,
    soldCount: 290,
    tags: ['Anti Karat', 'Skala Presisi'],
    unit: 'pcs'
  },
  {
    id: 'prod-kertas-hvs',
    sku: 'ATK-HVS-020',
    title: 'Kertas HVS PaperOne A4 75 GSM Putih Bersih (1 Rim / 500 Lembar)',
    category: 'alat-tulis',
    price: 46000,
    originalPrice: 52000,
    stock: 45,
    lowStockThreshold: 10,
    description: 'Kertas fotokopi & print dokumen mutu premium teknologi ProDigi Nanotechnology. Permukaan ultra-halus, bebas macet (jam-free) di printer inkjet dan laserjet.',
    specifications: {
      'Ukuran': 'A4 (210 x 297 mm)',
      'Gramasi': '75 GSM Ultra White',
      'Isi': '1 Rim (500 Lembar)',
      'Merek': 'PaperOne Original'
    },
    image: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 115,
    soldCount: 840,
    isFeatured: true,
    tags: ['Kertas Printer', 'Jam-Free', 'Kebutuhan Kantor'],
    unit: 'rim (500 lbr)'
  },
  {
    id: 'prod-spidol-snowman',
    sku: 'ATK-SPD-021',
    title: 'Spidol Whiteboard Snowman Boardmarker BG-12 Anti Kering (Paket 3 Warna)',
    category: 'alat-tulis',
    price: 27500,
    originalPrice: 32000,
    stock: 38,
    lowStockThreshold: 8,
    description: 'Spidol papan tulis putih Snowman mudah dihapus tanpa meninggalkan bekas noda. Tinta pekat cepat kering dan dapat diisi ulang (refillable).',
    specifications: {
      'Isi Paket': '3 Batang (Hitam, Biru, Merah)',
      'Tipe Ujung': 'Round / Bullet Tip Presisi',
      'Merek': 'Snowman Original Japan Quality'
    },
    image: 'https://images.unsplash.com/photo-1569683795645-b62e50fbf103?auto=format&fit=crop&w=600&q=80',
    rating: 5.0,
    reviewCount: 64,
    soldCount: 420,
    tags: ['Mudah Dihapus', 'Refillable', 'Sekolah & Kantor'],
    unit: 'set 3 pcs'
  },
  {
    id: 'prod-staples-joyko',
    sku: 'ATK-STP-022',
    title: 'Stapler Stepler Joyko HD-10 + 1 Kotak Isi Ulang Staples No. 10',
    category: 'alat-tulis',
    price: 14500,
    stock: 55,
    lowStockThreshold: 10,
    description: 'Stepler ringkas bahan logam kokoh berlapis plastik ergonomis. Mampu menjilid hingga 20 lembar kertas sekaligus dengan presisi rapi.',
    specifications: {
      'Tipe Isi': 'Staples No. 10',
      'Kapasitas Jilid': 'Hingga 20 Lembar Kertas 70gsm',
      'Kelengkapan': '1 Unit Stapler + 1 Kotak Isi Staples 1000 pcs',
      'Merek': 'Joyko HD-10'
    },
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 42,
    soldCount: 310,
    tags: ['Kokoh Tahan Banting', 'Paket Hemat'],
    unit: 'set'
  },
  {
    id: 'prod-gunting-cutter',
    sku: 'ATK-GNT-023',
    title: 'Gunting Kertas Stainless Joyko SC-838 & Pisau Cutter L-500 Set',
    category: 'alat-tulis',
    price: 16500,
    stock: 32,
    lowStockThreshold: 6,
    description: 'Set peralatan potong serbaguna untuk kantor, sekolah, dan kerajinan tangan. Bilah baja stainless tajam anti karat dengan handle nyaman.',
    specifications: {
      'Kelengkapan': '1 Gunting Stainless 6.5 Inch + 1 Pisau Cutter Besar L-500',
      'Material': 'Baja Stainless Tahan Karat + ABS Grip',
      'Merek': 'Joyko Original'
    },
    image: 'https://images.unsplash.com/photo-1590736704728-f4730bb30770?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 35,
    soldCount: 260,
    tags: ['Super Tajam', 'Stainless'],
    unit: 'set 2 in 1'
  },
  {
    id: 'prod-stickynotes-joyko',
    sku: 'ATK-STK-024',
    title: 'Sticky Notes Joyko Pastel 3x3 Inch Kertas Memo Tempel (100 Lembar)',
    category: 'alat-tulis',
    price: 7500,
    stock: 60,
    lowStockThreshold: 12,
    description: 'Kertas catatan tempel warna pastel lembut. Daya rekat kuat namun tidak meninggalkan sisa lem saat dicabut dari buku, laptop, atau monitor.',
    specifications: {
      'Ukuran': '76 x 76 mm (3 x 3 Inch)',
      'Isi': '100 Lembar',
      'Varian': 'Pastel Series (Kuning, Mint, Biru, Pink)',
      'Merek': 'Joyko'
    },
    image: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=600&q=80',
    rating: 4.9,
    reviewCount: 56,
    soldCount: 530,
    tags: ['Warna Estetik', 'Daya Rekat Pas'],
    unit: 'pad 100 lbr'
  },
  {
    id: 'prod-map-kancing',
    sku: 'ATK-MAP-025',
    title: 'Map Dokumen Plastik Kancing Clear Folder Folio F4 (Paket 5 Pcs)',
    category: 'alat-tulis',
    price: 17500,
    stock: 40,
    lowStockThreshold: 8,
    description: 'Map penyimpan dokumen bahan plastik PP tebal anti air. Dilengkapi kancing pengunci kuat untuk menjaga ijazah, tugas sekolah, dan arsip tetap rapi.',
    specifications: {
      'Ukuran': 'Folio / F4 (38 x 26 cm)',
      'Isi': '5 Pcs Map Warna Warni',
      'Bahan': 'Polypropylene Tebal Anti Air',
      'Penutup': 'Kancing Snap Button Kuat'
    },
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    rating: 4.8,
    reviewCount: 29,
    soldCount: 210,
    tags: ['Anti Air', 'Muat Folio F4'],
    unit: 'paket 5 pcs'
  }
];

export const INITIAL_REVIEWS: Record<string, ProductReview[]> = {
  'prod-minyak': [
    {
      id: 'rev-m1',
      userId: 'usr-2',
      userName: 'Ibu Ratna Susanti',
      rating: 5,
      date: '28 Sep 2026',
      comment: 'Minyaknya jernih banget, dipakai goreng ikan dan tahu hasilnya garing kriuk dan tidak cepat hitam. Toko Galas selalu lengkap dan cepat sampai.',
      isVerifiedBuyer: true,
      helpfulCount: 24
    }
  ],
  'prod-indomie': [
    {
      id: 'rev-i1',
      userId: 'usr-3',
      userName: 'Fajar Nugraha',
      rating: 5,
      date: '29 Sep 2026',
      comment: 'Paket 5 bungkus murah meriah! Expired date masih sangat panjang tahun 2027. Packing rapi tidak ada mie yang hancur.',
      isVerifiedBuyer: true,
      helpfulCount: 31
    }
  ],
  'prod-stop-kontak': [
    {
      id: 'rev-s1',
      userId: 'usr-4',
      userName: 'Hendra Wijaya',
      rating: 5,
      date: '27 Sep 2026',
      comment: 'Stop kontak tebal berbobot mantap, saklarnya empuk dan kabel 3 meternya beneran tembaga SNI. Colokan kulkas dan dispenser aman.',
      isVerifiedBuyer: true,
      helpfulCount: 18
    }
  ],
  'prod-charger': [
    {
      id: 'rev-c1',
      userId: 'usr-5',
      userName: 'Dimas Pratama',
      rating: 5,
      date: '26 Sep 2026',
      comment: 'Fast charging 33W jalan lancar di Xiaomi & iPhone! Kepala charger adem berkat teknologi GaN. Mantap toko Galas serba ada!',
      isVerifiedBuyer: true,
      helpfulCount: 15
    }
  ],
  'prod-buku-tulis': [
    {
      id: 'rev-atk-1',
      userId: 'usr-6',
      userName: 'Siti Aminah',
      rating: 5,
      date: '29 Sep 2026',
      comment: 'Buku tulis SiDu tebal kertasnya bagus, putih bersih dan garisnya rapi. Anak senang buat tugas sekolah.',
      isVerifiedBuyer: true,
      helpfulCount: 12
    }
  ],
  'prod-pulpen-standard': [
    {
      id: 'rev-atk-2',
      userId: 'usr-7',
      userName: 'Rian Pratama',
      rating: 5,
      date: '30 Sep 2026',
      comment: 'Standard AE7 pulpen terfavorit dari jaman sekolah sampai kerja kantor. Tinta lancar tidak bleber, 1 lusin harga murah!',
      isVerifiedBuyer: true,
      helpfulCount: 19
    }
  ],
  'prod-kertas-hvs': [
    {
      id: 'rev-atk-3',
      userId: 'usr-8',
      userName: 'Kurniawan Office',
      rating: 5,
      date: '01 Okt 2026',
      comment: 'PaperOne A4 75gsm mantap untuk print skripsi dan berkas kantor. Tidak pernah paper jam di printer Epson.',
      isVerifiedBuyer: true,
      helpfulCount: 9
    }
  ]
};

export const INITIAL_COUPONS: Coupon[] = [
  {
    code: 'GALASHEMAT',
    discountType: 'percentage',
    discountValue: 15,
    minPurchase: 50000,
    maxDiscount: 35000,
    description: 'Diskon 15% maksimal Rp 35.000 dengan belanja min. Rp 50.000 di Galas Mart'
  },
  {
    code: 'GRATISONGKIR',
    discountType: 'fixed',
    discountValue: 15000,
    minPurchase: 60000,
    description: 'Potongan ongkir Rp 15.000 untuk pengiriman sembako & kebutuhan harian'
  },
  {
    code: 'WARGABARU',
    discountType: 'fixed',
    discountValue: 10000,
    minPurchase: 40000,
    description: 'Voucher sambutan Rp 10.000 khusus tetangga baru di Toko Galas'
  }
];

export const INITIAL_USER: User = {
  id: 'usr-1',
  name: 'Budi Santoso',
  email: 'budi.santoso@gmail.com',
  phone: '0812-8921-7782',
  role: 'customer',
  address: 'Jl. Melati No. 42, RT 03 / RW 05, Kebayoran Baru, Jakarta Selatan, 12160',
  is2FAEnabled: true
};

export const INITIAL_ADMIN: User = {
  id: 'usr-admin',
  name: 'Bang Galas (Admin Toko)',
  email: 'admin@galasmart.id',
  phone: '0811-7788-9900',
  role: 'admin',
  address: 'Sentra Kantor Toko Galas, Jakarta Pusat, 10110',
  is2FAEnabled: true
};

export const INITIAL_KASIR: User = {
  id: 'usr-kasir',
  name: 'Siti Rahma (Kasir Utama)',
  email: 'kasir@galasmart.id',
  phone: '0813-1122-3344',
  role: 'kasir',
  address: 'POS Kasir Gerai Toko Galas No. 01',
  is2FAEnabled: false
};

export const INITIAL_STAFF_GUDANG: User = {
  id: 'usr-gudang',
  name: 'Agus Santoso (Staff Gudang)',
  email: 'gudang@galasmart.id',
  phone: '0819-4455-6677',
  role: 'staff_gudang',
  address: 'Gudang Logistik & Inventaris Toko Galas Blok B',
  is2FAEnabled: false
};

export const INITIAL_OWNER: User = {
  id: 'usr-owner',
  name: 'Pak Hendra Galas (Owner & Founder)',
  email: 'owner@galasmart.id',
  phone: '0812-9999-8888',
  role: 'owner',
  address: 'Headquarter Galas Mart Indonesia',
  is2FAEnabled: true
};

export interface SystemAccount {
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  user: User;
  label: string;
  description: string;
}

export const SYSTEM_ACCOUNTS: SystemAccount[] = [
  {
    email: 'pembeli@galasmart.id',
    phone: '0812-8921-7782',
    password: 'pembeli123',
    role: 'customer',
    user: INITIAL_USER,
    label: 'Pembeli (Customer)',
    description: 'Belanja katalog sembako/ATK/listrik, keranjang & checkout'
  },
  {
    email: 'kasir@galasmart.id',
    phone: '0813-1122-3344',
    password: 'kasir123',
    role: 'kasir',
    user: INITIAL_KASIR,
    label: 'Kasir (POS Transaksi)',
    description: 'Input transaksi kasir cepat, hitung uang, & cetak struk'
  },
  {
    email: 'gudang@galasmart.id',
    phone: '0819-4455-6677',
    password: 'gudang123',
    role: 'staff_gudang',
    user: INITIAL_STAFF_GUDANG,
    label: 'Staff Gudang (CRUD Stok & Barang)',
    description: 'CRUD tambah/edit/hapus barang, kelola stok fisik & pasokan'
  },
  {
    email: 'owner@galasmart.id',
    phone: '0812-9999-8888',
    password: 'owner123',
    role: 'owner',
    user: INITIAL_OWNER,
    label: 'Owner (Grafik Realtime)',
    description: 'Eksklusif grafik omset dan data penjualan terjual hari ini'
  },
  {
    email: 'admin@galasmart.id',
    phone: '0811-7788-9900',
    password: 'admin123',
    role: 'admin',
    user: INITIAL_ADMIN,
    label: 'Admin (Akses Penuh Toko)',
    description: 'Kendali penuh CRUD produk, pesanan, kupon & voucher'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-galas-101',
    orderNumber: 'GLS-20260928-101',
    userId: 'usr-1',
    customerName: 'Budi Santoso',
    customerPhone: '0812-8921-7782',
    customerEmail: 'budi.santoso@gmail.com',
    shippingAddress: {
      street: 'Jl. Melati No. 42, Kebayoran Baru',
      city: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      postalCode: '12160',
      note: 'Pagar warna hitam, titip di sekuriti jika kosong'
    },
    items: [
      {
        product: INITIAL_PRODUCTS[0], // Minyak goreng
        quantity: 2
      },
      {
        product: INITIAL_PRODUCTS[1], // Indomie 5 pcs
        quantity: 2
      },
      {
        product: INITIAL_PRODUCTS[5], // Stop kontak
        quantity: 1
      }
    ],
    subtotal: 166000,
    discount: 24900,
    shippingFee: 12000,
    totalAmount: 153100,
    paymentMethod: 'qris',
    paymentStatus: 'paid',
    paymentReference: 'QRIS-GALAS-9921008234',
    orderStatus: 'dikirim',
    createdAt: '28 Sep 2026, 14:20 WIB',
    timeline: [
      {
        status: 'menunggu_pembayaran',
        timestamp: '28 Sep 2026, 14:20 WIB',
        description: 'Pesanan dibuat oleh pelanggan di Galas Mart'
      },
      {
        status: 'diproses',
        timestamp: '28 Sep 2026, 14:22 WIB',
        description: 'Pembayaran QRIS Rp 153.100 telah diverifikasi otomatis'
      },
      {
        status: 'diproses',
        timestamp: '28 Sep 2026, 15:30 WIB',
        description: 'Minyak, mie instan & stop kontak selesai dikemas aman di Gudang Galas'
      },
      {
        status: 'dikirim',
        timestamp: '29 Sep 2026, 09:15 WIB',
        description: 'Paket diserahkan ke kurir JNE Express (Resi: JNE-GLS-882910)',
        location: 'Hub Transit Jakarta Selatan'
      }
    ],
    isReviewed: false
  }
];

export const INITIAL_NOTIFICATIONS: PushNotification[] = [
  {
    id: 'notif-1',
    title: '🚚 Pesanan Sembako & Listrik Sedang Diantar!',
    message: 'Pesanan #GLS-20260928-101 sedang dibawa kurir JNE menuju alamat Anda.',
    timestamp: '29 Sep 2026, 09:15 WIB',
    isRead: false,
    type: 'shipping',
    orderId: 'ord-galas-101'
  },
  {
    id: 'notif-2',
    title: '💳 Pembayaran Berhasil Diterima',
    message: 'Terima kasih, pembayaran QRIS untuk pesanan di Galas Mart berhasil diverifikasi.',
    timestamp: '28 Sep 2026, 14:22 WIB',
    isRead: true,
    type: 'order',
    orderId: 'ord-galas-101'
  },
  {
    id: 'notif-3',
    title: '⚠️ Peringatan Stok Kritis (Admin)',
    message: 'Stok Kepala Charger 33W tersisa 14 unit. Segera lakukan pesanan ke distributor.',
    timestamp: '30 Sep 2026, 08:00 WIB',
    isRead: false,
    type: 'stock'
  }
];

export const INITIAL_EMAILS: EmailNotification[] = [
  {
    id: 'eml-101',
    recipientEmail: 'budi.santoso@gmail.com',
    subject: '🧾 Faktur & Konfirmasi Pesanan #GLS-20260928-101 - Toko Galas Serba Ada',
    previewText: 'Pembayaran telah kami terima. Pesanan sembako & alat listrik Anda saat ini sedang dikirim.',
    timestamp: '28 Sep 2026, 14:23 WIB',
    orderId: 'ord-galas-101',
    isOpened: false,
    htmlContent: `
      <div style="font-family: 'Plus Jakarta Sans', sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
        <div style="text-align: center; border-bottom: 2px solid #f1f5f9; padding-bottom: 20px;">
          <h2 style="color: #0f172a; margin: 0; font-size: 22px;">Toko Galas Serba Ada (GALAS Mart)</h2>
          <p style="color: #64748b; font-size: 13px; margin: 4px 0 0 0;">Segala Ada Langsung Sampai · Dari Dapur Hingga Listrik Lengkap</p>
        </div>
        <div style="padding: 20px 0;">
          <h3 style="color: #16a34a; margin-top: 0;">Pembayaran Berhasil Dikonfirmasi ✓</h3>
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

export const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 'chat-1',
    sender: 'support',
    senderName: 'CS Toko Galas',
    text: 'Halo Kak Budi! Selamat datang di Toko Galas Serba Ada. Ada yang bisa kami bantu seputar ketersediaan mie instan, minyak goreng, gula, kabel, stop kontak, jajanan, atau cek pengiriman hari ini?',
    timestamp: '10:00 WIB'
  }
];
