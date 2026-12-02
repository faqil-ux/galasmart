import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Package, 
  TrendingUp, 
  DollarSign, 
  AlertTriangle, 
  Plus, 
  Edit, 
  Trash2, 
  RefreshCw, 
  Truck, 
  CheckCircle2, 
  Clock, 
  Search, 
  Filter, 
  ArrowUpRight, 
  ShoppingBag, 
  Layers, 
  Sparkles, 
  Store,
  Copy,
  BadgePercent,
  Tag,
  AlertCircle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  FileText,
  X,
  Bell
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product, OrderStatus, CategoryType, Coupon } from '../types';
import { generateSalesReportPDF } from '../utils/pdfGenerator';

export const AdminDashboard: React.FC = () => {
  const { 
    products, 
    orders, 
    coupons,
    addProduct, 
    updateProduct, 
    deleteProduct, 
    restockProduct, 
    updateOrderStatus,
    deleteOrder,
    addCoupon,
    deleteCoupon,
    setEditingProduct,
    setIsProductEditModalOpen,
    switchUserRole,
    setCurrentView,
    currentUser
  } = useStore();

  const [activeAdminTab, setActiveAdminTab] = useState<'inventory' | 'analytics' | 'orders' | 'coupons'>('inventory');
  const [stockSearchQuery, setStockSearchQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryType>('semua');
  const [stockSortBy, setStockSortBy] = useState<'default' | 'name-asc' | 'stock-asc' | 'stock-desc' | 'price-asc' | 'price-desc' | 'sold-desc'>('default');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteConfirmProduct, setDeleteConfirmProduct] = useState<Product | null>(null);
  const [deleteConfirmOrder, setDeleteConfirmOrder] = useState<string | null>(null);

  // Coupon modal state
  const [isAddCouponModalOpen, setIsAddCouponModalOpen] = useState(false);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCouponValue, setNewCouponValue] = useState(15);
  const [newCouponMin, setNewCouponMin] = useState(50000);
  const [newCouponMax, setNewCouponMax] = useState(25000);
  const [newCouponDesc, setNewCouponDesc] = useState('');

  // New product form state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<CategoryType>('alat-tulis');
  const [newPrice, setNewPrice] = useState(25000);
  const [newOriginalPrice, setNewOriginalPrice] = useState<string>('');
  const [newStock, setNewStock] = useState(30);
  const [newSku, setNewSku] = useState(`ATK-${Math.floor(100 + Math.random() * 900)}`);
  const [newDesc, setNewDesc] = useState('');
  const [newUnit, setNewUnit] = useState('pcs');
  const [newImage, setNewImage] = useState('https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80');
  const [newIsFeatured, setNewIsFeatured] = useState(false);

  // Edit product state
  const [editingItem, setEditingItem] = useState<Product | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleCategoryChange = (cat: CategoryType) => {
    setNewCategory(cat);
    const prefixes: Record<string, string> = {
      'alat-tulis': 'ATK',
      sembako: 'SBK',
      listrik: 'LST',
      snack: 'SNK',
      minuman: 'MNM',
      perawatan: 'PRW',
      'rumah-tangga': 'RTG'
    };
    const prefix = prefixes[cat] || 'GLS';
    setNewSku(`${prefix}-${Math.floor(100 + Math.random() * 900)}`);

    const defaultImages: Record<string, string> = {
      'alat-tulis': 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80',
      sembako: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
      listrik: 'https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=600&q=80',
      snack: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=600&q=80',
      minuman: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80',
      perawatan: 'https://images.unsplash.com/photo-1608248597359-5975d04588df?auto=format&fit=crop&w=600&q=80',
      'rumah-tangga': 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80'
    };
    if (defaultImages[cat]) {
      setNewImage(defaultImages[cat]);
    }

    const defaultUnits: Record<string, string> = {
      'alat-tulis': 'pcs',
      sembako: 'kemasan',
      listrik: 'unit',
      snack: 'bungkus',
      minuman: 'botol',
      perawatan: 'botol',
      'rumah-tangga': 'pcs'
    };
    if (defaultUnits[cat]) {
      setNewUnit(defaultUnits[cat]);
    }
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addProduct({
      sku: newSku,
      title: newTitle,
      category: newCategory,
      price: Number(newPrice),
      originalPrice: newOriginalPrice ? Number(newOriginalPrice) : undefined,
      stock: Number(newStock),
      lowStockThreshold: 5,
      description: newDesc || 'Produk kualitas terjamin pilihan Toko Galas.',
      specifications: {
        'Kategori': newCategory,
        'Satuan': newUnit,
        'Asal': 'Gudang Pusat Toko Galas'
      },
      image: newImage || 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80',
      unit: newUnit,
      isFeatured: newIsFeatured,
      tags: ['Baru', 'Stok Siap']
    });

    setIsAddModalOpen(false);
    // Reset form
    setNewTitle('');
    setNewDesc('');
    setNewOriginalPrice('');
  };

  const handleOpenEdit = (p: Product) => {
    setEditingItem({ ...p });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    updateProduct(editingItem.id, editingItem);
    setIsEditModalOpen(false);
    setEditingItem(null);
  };

  const handleDuplicateProduct = (p: Product) => {
    const prefix = p.sku.split('-')[0] || 'GLS';
    addProduct({
      sku: `${prefix}-${Math.floor(100 + Math.random() * 900)}`,
      title: `${p.title} (Salinan)`,
      category: p.category,
      price: p.price,
      originalPrice: p.originalPrice,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      description: p.description,
      specifications: { ...p.specifications },
      image: p.image,
      unit: p.unit,
      isFeatured: false,
      tags: [...(p.tags || []), 'Duplikat']
    });
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;

    addCoupon({
      code: newCouponCode.trim().toUpperCase(),
      discountType: newCouponType,
      discountValue: Number(newCouponValue),
      minPurchase: Number(newCouponMin),
      maxDiscount: newCouponType === 'percentage' ? Number(newCouponMax) : undefined,
      description: newCouponDesc || `Diskon ${newCouponType === 'percentage' ? `${newCouponValue}%` : `Rp ${Number(newCouponValue).toLocaleString('id-ID')}`} dengan minimal belanja Rp ${Number(newCouponMin).toLocaleString('id-ID')}`
    });

    setIsAddCouponModalOpen(false);
    setNewCouponCode('');
    setNewCouponDesc('');
  };

  // Sales Analytics Calculations
  const completedOrders = orders.filter(o => o.paymentStatus === 'paid');
  const totalRevenue = completedOrders.reduce((sum, ord) => sum + ord.totalAmount, 0);
  const totalItemsSold = completedOrders.reduce((sum, ord) => 
    sum + ord.items.reduce((acc, it) => acc + it.quantity, 0), 0
  );
  const averageOrderValue = completedOrders.length > 0 ? Math.round(totalRevenue / completedOrders.length) : 0;

  // Low stock products
  const lowStockProducts = products.filter(p => p.stock > 0 && p.stock <= p.lowStockThreshold);
  const outOfStockProducts = products.filter(p => p.stock <= 0);

  // Stock, Category & Sort Filter
  const filteredProducts = products.filter(p => {
    if (stockFilter === 'low' && (p.stock <= 0 || p.stock > p.lowStockThreshold)) return false;
    if (stockFilter === 'out' && p.stock > 0) return false;
    if (categoryFilter !== 'semua' && p.category !== categoryFilter) return false;
    if (stockSearchQuery.trim()) {
      const q = stockSearchQuery.toLowerCase();
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchSku = p.sku.toLowerCase().includes(q);
      const matchTag = p.tags && p.tags.some(t => t.toLowerCase().includes(q));
      return matchTitle || matchSku || matchTag;
    }
    return true;
  }).sort((a, b) => {
    if (stockSortBy === 'name-asc') return a.title.localeCompare(b.title);
    if (stockSortBy === 'stock-asc') return a.stock - b.stock;
    if (stockSortBy === 'stock-desc') return b.stock - a.stock;
    if (stockSortBy === 'price-asc') return a.price - b.price;
    if (stockSortBy === 'price-desc') return b.price - a.price;
    if (stockSortBy === 'sold-desc') return b.soldCount - a.soldCount;
    return 0;
  });

  // Pagination State for Admin Inventory Table
  const [adminPage, setAdminPage] = useState(1);
  const [adminItemsPerPage, setAdminItemsPerPage] = useState(10);

  // Auto-reset to page 1 on filter/search change
  useEffect(() => {
    setAdminPage(1);
  }, [stockFilter, categoryFilter, stockSearchQuery, stockSortBy, adminItemsPerPage]);

  const adminTotalPages = Math.ceil(filteredProducts.length / adminItemsPerPage) || 1;
  const adminStartIndex = (adminPage - 1) * adminItemsPerPage;
  const adminEndIndex = Math.min(adminStartIndex + adminItemsPerPage, filteredProducts.length);
  const paginatedProducts = filteredProducts.slice(adminStartIndex, adminEndIndex);

  // Pagination State for Admin Orders Tab
  const [adminOrderPage, setAdminOrderPage] = useState(1);
  const adminOrdersPerPage = 6;
  const adminOrderTotalPages = Math.ceil(orders.length / adminOrdersPerPage) || 1;
  const paginatedAdminOrders = orders.slice((adminOrderPage - 1) * adminOrdersPerPage, adminOrderPage * adminOrdersPerPage);

  // PDF Export Modal State for Admin
  const [isAdminPdfModalOpen, setIsAdminPdfModalOpen] = useState(false);
  const [adminPdfType, setAdminPdfType] = useState<'daily' | 'monthly'>('daily');
  const [adminPdfPeriod, setAdminPdfPeriod] = useState<string>(() => {
    return new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  });
  const [isAdminExportingPdf, setIsAdminExportingPdf] = useState(false);

  // Low Stock Alert Notification State
  const [dismissLowStockBanner, setDismissLowStockBanner] = useState(false);
  const [expandLowStockList, setExpandLowStockList] = useState(false);

  const handleAdminDownloadPDF = () => {
    setIsAdminExportingPdf(true);
    try {
      generateSalesReportPDF({
        reportType: adminPdfType,
        periodLabel: adminPdfPeriod,
        generatedBy: `Administrator: ${currentUser?.name || 'Admin'} (Toko Galas)`,
        orders,
        products,
        totalRevenue,
        totalOrdersCount: orders.length,
        totalItemsSold,
        averageOrderValue
      });
      setIsAdminPdfModalOpen(false);
    } catch (err) {
      console.error('Error generating PDF report:', err);
    } finally {
      setIsAdminExportingPdf(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      
      {/* Top Banner / Role Notice (Navy & Sky Blue) */}
      <div className="p-5 mb-6 rounded-3xl bg-gradient-to-r from-[#060e1f] via-[#0c2246] to-[#0284c7] text-white border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md text-sky-300 flex items-center justify-center font-bold border border-white/15">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-base text-white font-display">
                Portal Khusus Admin & Pemilik Toko Galas
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-sky-400 text-slate-950 font-bold text-[10px]">
                Admin Aktif
              </span>
            </div>
            <p className="text-xs text-sky-200/90 mt-0.5">
              Kelola stok fisik gudang real-time, pantau analitik omset, dan mutakhirkan status pengiriman pesanan pembeli.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setIsAdminPdfModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs backdrop-blur-sm transition-all border border-white/20 flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
          >
            <Download className="w-4 h-4 text-sky-300" />
            <span>Unduh Laporan PDF</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-400 via-sky-300 to-cyan-200 hover:from-sky-300 hover:to-white text-slate-950 font-bold text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Produk Baru</span>
          </button>

          <button
            onClick={() => {
              setCurrentView('store');
            }}
            className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs backdrop-blur-sm transition-colors border border-white/20 flex items-center gap-1.5 cursor-pointer"
            title="Buka etalase toko untuk melihat katalog produk"
          >
            <Store className="w-3.5 h-3.5" />
            <span>Lihat Katalog Toko</span>
          </button>
          
          <button
            onClick={() => {
              switchUserRole('owner');
              setCurrentView('owner');
            }}
            className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/30 font-semibold text-xs transition-colors flex items-center gap-1 cursor-pointer"
            title="Buka Executive Owner Dashboard"
          >
            <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
            <span>Ke Owner</span>
          </button>
        </div>
      </div>

      {/* Admin Nav Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-sky-100 dark:border-sky-950/80 pb-4 mb-6 gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveAdminTab('inventory')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              activeAdminTab === 'inventory'
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/20'
                : 'bg-white dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Manajemen Produk & Stok ({products.length})</span>
            {lowStockProducts.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            )}
          </button>

          <button
            onClick={() => setActiveAdminTab('orders')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              activeAdminTab === 'orders'
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/20'
                : 'bg-white dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Kelola Pesanan & Resi ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveAdminTab('coupons')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              activeAdminTab === 'coupons'
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/20'
                : 'bg-white dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400'
            }`}
          >
            <BadgePercent className="w-4 h-4" />
            <span>Kupon & Promo Diskon ({coupons.length})</span>
          </button>

          <button
            onClick={() => setActiveAdminTab('analytics')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
              activeAdminTab === 'analytics'
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/20'
                : 'bg-white dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analitik Penjualan</span>
          </button>
        </div>

        <div>
          {activeAdminTab === 'inventory' && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-sky-500/20 transition-transform active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Produk Baru</span>
            </button>
          )}

          {activeAdminTab === 'coupons' && (
            <button
              onClick={() => setIsAddCouponModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-sky-500/20 transition-transform active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Voucher Kupon Baru</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: REAL-TIME INVENTORY MANAGEMENT */}
      {activeAdminTab === 'inventory' && (
        <div className="space-y-6">
          {/* NOTIFIKASI OTOMATIS: LOW STOCK ALERT BANNER */}
          {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && !dismissLowStockBanner && (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-red-500/10 to-amber-500/5 border border-amber-500/30 dark:border-amber-400/30 shadow-md space-y-3 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-500 dark:text-amber-400 shrink-0 border border-amber-500/30 animate-pulse">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5 font-display">
                        ⚠️ Notifikasi Otomatis: Peringatan Stok Minimum (Low Stock Alert)
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] uppercase tracking-wider animate-pulse">
                        Perlu Tindakan Segera
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Ditemukan <strong className="text-amber-600 dark:text-amber-400">{lowStockProducts.length} SKU mendekati batas minimum</strong> {outOfStockProducts.length > 0 ? `dan ${outOfStockProducts.length} SKU telah habis (0 unit)` : ''}. Segera lakukan pemesanan atau restock gudang.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={() => setExpandLowStockList(prev => !prev)}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-300 font-bold text-xs hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
                  >
                    {expandLowStockList ? 'Tutup Rincian' : `Lihat ${lowStockProducts.length + outOfStockProducts.length} Barang Kritis`}
                  </button>
                  <button
                    onClick={() => setDismissLowStockBanner(true)}
                    title="Tutup Notifikasi Sementara"
                    className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Expandable Table / List of Low Stock Products */}
              {expandLowStockList && (
                <div className="pt-2 border-t border-amber-200/60 dark:border-amber-500/20 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {[...outOfStockProducts, ...lowStockProducts].slice(0, 6).map(p => {
                    const isOut = p.stock <= 0;
                    return (
                      <div
                        key={p.id}
                        className="p-2.5 rounded-xl bg-white dark:bg-[#0c182c] border border-amber-200 dark:border-amber-500/30 flex items-center justify-between gap-2 shadow-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img src={p.image} alt={p.title} className="w-8 h-8 rounded-lg object-cover bg-slate-100 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">{p.title}</p>
                            <span className="text-[10px] font-mono text-slate-400">{p.sku} · Batas: {p.lowStockThreshold} {p.unit}</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className={`inline-block px-2 py-0.5 rounded-md font-mono font-bold text-[10px] ${
                            isOut ? 'bg-red-500 text-white' : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                          }`}>
                            {p.stock} {p.unit}
                          </span>
                          <button
                            onClick={() => restockProduct(p.id, 10)}
                            className="block text-[10px] text-sky-600 dark:text-sky-400 font-bold hover:underline mt-0.5 cursor-pointer"
                          >
                            +10 Unit
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Inventory Overview Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500">Total Jenis SKU</span>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {products.length}
              </p>
            </div>

            <div className="p-4 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm">
              <span className="text-xs text-slate-500">Total Unit Fisik</span>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                {products.reduce((acc, p) => acc + p.stock, 0)}
              </p>
            </div>

            <div className="p-4 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-200 dark:border-sky-900/60 shadow-sm">
              <span className="text-xs text-sky-700 dark:text-sky-300 font-semibold">Stok Kritis (&le; 5)</span>
              <p className="text-2xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400 mt-1">
                {lowStockProducts.length} SKU
              </p>
            </div>

            <div className="p-4 bg-white dark:bg-[#0a1628] rounded-2xl border border-red-200 dark:border-red-950/60 shadow-sm">
              <span className="text-xs text-red-500 font-semibold">Stok Habis (0)</span>
              <p className="text-2xl font-bold font-mono tabular-nums text-red-500 mt-1">
                {outOfStockProducts.length} SKU
              </p>
            </div>
          </div>

          {/* Filter Bar & Search */}
          <div className="p-4 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-sky-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari nama, SKU, atau tag produk..."
                  value={stockSearchQuery}
                  onChange={(e) => setStockSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900/70 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div className="flex items-center gap-1.5 w-full sm:w-auto text-xs overflow-x-auto no-scrollbar">
                <button
                  onClick={() => setStockFilter('all')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    stockFilter === 'all'
                      ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  Semua Stok ({products.length})
                </button>
                <button
                  onClick={() => setStockFilter('low')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    stockFilter === 'low'
                      ? 'bg-sky-500 text-white font-bold shadow-sm'
                      : 'text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/30'
                  }`}
                >
                  Kritis ({lowStockProducts.length})
                </button>
                <button
                  onClick={() => setStockFilter('out')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    stockFilter === 'out'
                      ? 'bg-red-500 text-white font-bold'
                      : 'text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30'
                  }`}
                >
                  Habis ({outOfStockProducts.length})
                </button>
              </div>
            </div>

            {/* Category Filter Chips & Sort Select */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-sky-100 dark:border-sky-950/70 text-xs">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                {[
                  { id: 'semua', label: 'Semua Kategori' },
                  { id: 'alat-tulis', label: 'Alat Tulis' },
                  { id: 'sembako', label: 'Sembako' },
                  { id: 'listrik', label: 'Listrik' },
                  { id: 'snack', label: 'Jajan' },
                  { id: 'minuman', label: 'Minuman' },
                  { id: 'perawatan', label: 'Perawatan' },
                  { id: 'rumah-tangga', label: 'Rumah Tangga' }
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategoryFilter(c.id as any)}
                    className={`px-2.5 py-1 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer text-[11px] ${
                      categoryFilter === c.id
                        ? 'bg-sky-500 text-white font-bold shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 border border-sky-100 dark:border-sky-900/60 hover:text-sky-600'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-slate-400 text-[11px] font-mono">Urutan:</span>
                <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-900/70 border border-sky-100 dark:border-sky-900/60 rounded-xl px-2.5 py-1">
                  <ArrowUpDown className="w-3.5 h-3.5 text-sky-500" />
                  <select
                    value={stockSortBy}
                    onChange={(e) => setStockSortBy(e.target.value as any)}
                    className="bg-transparent text-xs text-slate-700 dark:text-slate-300 focus:outline-none cursor-pointer"
                  >
                    <option value="default" className="dark:bg-[#0a1628]">SKU Default</option>
                    <option value="name-asc" className="dark:bg-[#0a1628]">Nama (A-Z)</option>
                    <option value="stock-asc" className="dark:bg-[#0a1628]">Stok Terendah</option>
                    <option value="stock-desc" className="dark:bg-[#0a1628]">Stok Terbanyak</option>
                    <option value="price-asc" className="dark:bg-[#0a1628]">Harga Termurah</option>
                    <option value="price-desc" className="dark:bg-[#0a1628]">Harga Tertinggi</option>
                    <option value="sold-desc" className="dark:bg-[#0a1628]">Paling Laris</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Real-time Inventory Table */}
          <div className="bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-900/80 border-b border-sky-100 dark:border-sky-950/80 text-slate-500">
                  <tr>
                    <th className="p-3.5 pl-5">Produk & SKU</th>
                    <th className="p-3.5">Kategori</th>
                    <th className="p-3.5 text-right">Harga Jual</th>
                    <th className="p-3.5 text-center">Stok Real-Time</th>
                    <th className="p-3.5 text-center">Aksi Cepat Restock</th>
                    <th className="p-3.5 pr-5 text-right">Kelola</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedProducts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400">
                        Tidak ada barang yang sesuai dengan filter pencarian.
                      </td>
                    </tr>
                  ) : (
                    paginatedProducts.map((p) => {
                      const isLow = p.stock > 0 && p.stock <= p.lowStockThreshold;
                      const isOut = p.stock <= 0;

                      return (
                        <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                          {/* Title & SKU */}
                          <td className="p-3.5 pl-5">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image}
                                alt={p.title}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 rounded-lg object-cover bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700"
                              />
                              <div>
                                <p className="font-semibold text-slate-900 dark:text-white line-clamp-1 max-w-xs">
                                  {p.title}
                                </p>
                                <span className="font-mono text-[11px] text-slate-400">
                                  {p.sku} · {p.soldCount} terjual
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Category */}
                          <td className="p-3.5 text-slate-600 dark:text-slate-400 capitalize">
                            {p.category}
                          </td>

                          {/* Price */}
                          <td className="p-3.5 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                            Rp {p.price.toLocaleString('id-ID')}
                          </td>

                          {/* Stock status badge */}
                          <td className="p-3.5 text-center">
                            <span
                              className={`font-mono tabular-nums font-bold px-2.5 py-1 rounded-full text-xs ${
                                isOut
                                  ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                                  : isLow
                                  ? 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-400/30'
                                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              }`}
                            >
                              {p.stock} {p.unit}
                            </span>
                          </td>

                          {/* Quick Restock Buttons: -1, +1, +10, +25 */}
                          <td className="p-3.5 text-center">
                            <div className="flex items-center justify-center gap-1 font-mono text-[11px]">
                              <button
                                onClick={() => restockProduct(p.id, -1)}
                                disabled={p.stock <= 0}
                                className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors disabled:opacity-30 cursor-pointer"
                                title="Kurangi 1 stok"
                              >
                                -1
                              </button>
                              <button
                                onClick={() => restockProduct(p.id, 1)}
                                className="px-1.5 py-0.5 rounded bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/50 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 transition-colors border border-sky-300/40 cursor-pointer"
                                title="Tambah 1 stok"
                              >
                                +1
                              </button>
                              <button
                                onClick={() => restockProduct(p.id, 10)}
                                className="px-2 py-0.5 rounded bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold transition-all shadow-sm shadow-sky-500/20 cursor-pointer"
                                title="Tambah 10 stok"
                              >
                                +10
                              </button>
                              <button
                                onClick={() => restockProduct(p.id, 25)}
                                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                                title="Tambah 25 stok"
                              >
                                +25
                              </button>
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="p-3.5 pr-5 text-right whitespace-nowrap">
                            <button
                              onClick={() => handleOpenEdit(p)}
                              className="p-1.5 text-slate-400 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-950/40 rounded-lg transition-colors cursor-pointer mr-1"
                              title="Edit detail produk"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => deleteProduct(p.id)}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                              title="Hapus produk"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls for Admin Inventory Table */}
            {adminTotalPages > 1 && (
              <div className="p-3.5 border-t border-sky-100 dark:border-sky-950 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-slate-50/50 dark:bg-slate-900/40">
                <span className="text-[11px] text-slate-500 font-mono">
                  Menampilkan <strong className="text-slate-800 dark:text-white">{adminStartIndex + 1}-{adminEndIndex}</strong> dari <strong className="text-slate-800 dark:text-white">{filteredProducts.length}</strong> SKU barang
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setAdminPage(1)}
                    disabled={adminPage === 1}
                    title="Halaman Pertama"
                    className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ChevronsLeft className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setAdminPage(prev => Math.max(1, prev - 1))}
                    disabled={adminPage === 1}
                    title="Halaman Sebelumnya"
                    className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: adminTotalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setAdminPage(page)}
                        className={`min-w-7 h-7 px-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                          page === adminPage
                            ? 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white shadow-xs'
                            : 'bg-white dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setAdminPage(prev => Math.min(adminTotalPages, prev + 1))}
                    disabled={adminPage === adminTotalPages}
                    title="Halaman Selanjutnya"
                    className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setAdminPage(adminTotalPages)}
                    disabled={adminPage === adminTotalPages}
                    title="Halaman Terakhir"
                    className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    <ChevronsRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SALES ANALYTICS */}
      {activeAdminTab === 'analytics' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#0a1628] border border-sky-100 dark:border-sky-900/60 shadow-xs">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-sky-500" />
                <span>Analitik & Rekapitulasi Penjualan Toko Galas</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pantau konversi pesanan, rata-rata keranjang, dan unduh laporan resmi untuk arsip & pembukuan.
              </p>
            </div>
            <button
              onClick={() => setIsAdminPdfModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white font-bold text-xs shadow-md shadow-sky-500/20 active:scale-95 transition-transform cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Laporan PDF (Harian / Bulanan)</span>
            </button>
          </div>

          {/* Executive Analytics Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-1">
              <span className="text-xs text-slate-500 flex items-center justify-between">
                <span>Total Omset Penjualan</span>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </span>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                Rp {totalRevenue.toLocaleString('id-ID')}
              </p>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                +24.8% dibanding bulan lalu
              </span>
            </div>

            <div className="p-5 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-1">
              <span className="text-xs text-slate-500 flex items-center justify-between">
                <span>Pesanan Selesai Lunas</span>
                <CheckCircle2 className="w-4 h-4 text-sky-500" />
              </span>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {completedOrders.length} Pesanan
              </p>
              <span className="text-[11px] text-slate-400">
                Tingkat konversi checkout 94.2%
              </span>
            </div>

            <div className="p-5 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-1">
              <span className="text-xs text-slate-500 flex items-center justify-between">
                <span>Rata-Rata Nilai Order (AOV)</span>
                <DollarSign className="w-4 h-4 text-sky-500" />
              </span>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                Rp {averageOrderValue.toLocaleString('id-ID')}
              </p>
              <span className="text-[11px] text-slate-400">
                Optimal dengan voucher GALASHEMAT
              </span>
            </div>

            <div className="p-5 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-1">
              <span className="text-xs text-slate-500 flex items-center justify-between">
                <span>Total Barang Terjual</span>
                <Package className="w-4 h-4 text-blue-500" />
              </span>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {totalItemsSold} Unit
              </p>
              <span className="text-[11px] text-slate-400">
                Paling tinggi: Sembako & Jajanan
              </span>
            </div>
          </div>

          {/* Visual Sales Chart (Clean SVG Histogram with Sky & Navy Gradients) */}
          <div className="p-6 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Grafik Tren Omset Mingguan (Real-Time)
                </h3>
                <p className="text-xs text-slate-500">Performa transaksi 7 hari terakhir Toko Galas</p>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full">
                Trend Naik ↑
              </span>
            </div>

            {/* SVG Visual Bars */}
            <div className="pt-4 overflow-x-auto no-scrollbar">
              <div className="h-44 min-w-[420px] flex items-end justify-between gap-2 sm:gap-4 px-2">
                {[
                  { day: 'Kamis', val: 420000, height: '45%' },
                  { day: 'Jumat', val: 680000, height: '65%' },
                  { day: 'Sabtu', val: 890000, height: '82%' },
                  { day: 'Minggu', val: 1150000, height: '98%' },
                  { day: 'Senin', val: 510000, height: '50%' },
                  { day: 'Selasa', val: 740000, height: '70%' },
                  { day: 'Hari Ini', val: 960000, height: '88%', isToday: true }
                ].map((item, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                    <span className="text-[10px] font-mono text-slate-400 group-hover:text-sky-500 transition-colors tabular-nums">
                      {(item.val / 1000).toFixed(0)}k
                    </span>
                    <div className="w-full bg-slate-100 dark:bg-slate-900/70 rounded-xl h-32 flex items-end p-1">
                      <div
                        className={`w-full rounded-lg transition-all duration-500 ${
                          item.isToday
                            ? 'bg-gradient-to-t from-blue-700 via-sky-500 to-cyan-400 shadow-md shadow-sky-500/30'
                            : 'bg-slate-800 dark:bg-slate-700 group-hover:bg-sky-500/70'
                        }`}
                        style={{ height: item.height }}
                      />
                    </div>
                    <span className={`text-[11px] font-medium ${item.isToday ? 'text-sky-600 dark:text-sky-400 font-bold' : 'text-slate-500'}`}>
                      {item.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Top Selling Products List & Category Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top 5 Products */}
            <div className="p-5 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                5 Produk Terlaris (Top Volume)
              </h3>
              <div className="space-y-3 pt-2">
                {[...products]
                  .sort((a, b) => b.soldCount - a.soldCount)
                  .slice(0, 5)
                  .map((prod, idx) => (
                    <div key={prod.id} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono font-bold text-slate-400 w-4">{idx + 1}.</span>
                        <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-xs">
                          {prod.title}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums font-bold text-sky-600 dark:text-sky-400 shrink-0">
                        {prod.soldCount} terjual
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Category Share Distribution */}
            <div className="p-5 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Distribusi Kategori Penjualan
              </h3>
              <div className="space-y-3 pt-2 text-xs">
                {[
                  { cat: 'Sembako (Minyak, Mie, Gula)', pct: 45, color: 'bg-gradient-to-r from-sky-400 to-blue-600' },
                  { cat: 'Listrik (Kabel, Stop Kontak, Charger)', pct: 25, color: 'bg-gradient-to-r from-blue-600 to-indigo-600' },
                  { cat: 'Jajan & Camilan', pct: 15, color: 'bg-gradient-to-r from-cyan-400 to-teal-500' },
                  { cat: 'Perawatan (Sabun & Shampo)', pct: 15, color: 'bg-gradient-to-r from-sky-300 to-blue-400' }
                ].map((c) => (
                  <div key={c.cat} className="space-y-1">
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>{c.cat}</span>
                      <span className="font-mono font-bold">{c.pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className={`${c.color} h-full rounded-full`} style={{ width: `${c.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ORDER MANAGEMENT & LIVE STATUS DISPATCH */}
      {activeAdminTab === 'orders' && (
        <div className="space-y-4">
          <div className="p-4 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Manajemen Antrean Pesanan & Pengiriman
              </h3>
              <p className="text-xs text-slate-500">
                Setiap pembaruan status pengiriman akan langsung memicu notifikasi push ke pelanggan secara real-time.
              </p>
            </div>
            <span className="self-start sm:self-auto text-xs font-mono font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 px-2.5 py-1 rounded-full border border-sky-200 dark:border-sky-800 shrink-0">
              Total {orders.length} Pesanan
            </span>
          </div>

          <div className="space-y-3">
            {paginatedAdminOrders.map((ord) => (
              <div
                key={ord.id}
                className="p-5 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-sky-100 dark:border-sky-950/80">
                  <div>
                    <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
                      #{ord.orderNumber}
                    </span>
                    <span className="text-slate-400 ml-2">Pemesan: {ord.customerName} ({ord.customerPhone})</span>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-sky-600 dark:text-sky-400 text-sm">
                    Rp {ord.totalAmount.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-slate-600 dark:text-slate-400">
                      Barang: <strong>{ord.items.map(i => `${i.product.title} (${i.quantity})`).join(', ')}</strong>
                    </p>
                    <p className="text-slate-400 text-[11px] mt-0.5">
                      Alamat: {ord.shippingAddress.street}, {ord.shippingAddress.city}
                    </p>
                  </div>

                  {/* Status Updater Action Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-slate-500 mr-1 font-semibold">Ubah Status:</span>
                    
                    <button
                      onClick={() => updateOrderStatus(ord.id, 'diproses', 'Tim gudang Toko Galas sedang mengemas barang')}
                      className={`px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer ${
                        ord.orderStatus === 'diproses'
                          ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      Diproses
                    </button>

                    <button
                      onClick={() => updateOrderStatus(ord.id, 'dikirim', 'Paket diserahkan ke kurir JNE Express (Resi: JNE882910442JKT)')}
                      className={`px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer ${
                        ord.orderStatus === 'dikirim'
                          ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white border-sky-400 font-bold shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      Kirim (Resi Aktif)
                    </button>

                    <button
                      onClick={() => updateOrderStatus(ord.id, 'selesai', 'Pesanan telah diterima oleh pelanggan dengan selamat.')}
                      className={`px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer ${
                        ord.orderStatus === 'selesai'
                          ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      Selesai
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls for Orders List */}
          {adminOrderTotalPages > 1 && (
            <div className="p-4 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="text-[11px] text-slate-500 font-mono">
                Halaman <strong className="text-slate-800 dark:text-white">{adminOrderPage}</strong> dari {adminOrderTotalPages} ({orders.length} total pesanan)
              </span>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  onClick={() => setAdminOrderPage(1)}
                  disabled={adminOrderPage === 1}
                  title="Halaman Pertama"
                  className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setAdminOrderPage(prev => Math.max(1, prev - 1))}
                  disabled={adminOrderPage === 1}
                  title="Halaman Sebelumnya"
                  className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <div className="flex flex-wrap items-center gap-1">
                  {Array.from({ length: adminOrderTotalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setAdminOrderPage(page)}
                      className={`min-w-7 h-7 px-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                        page === adminOrderPage
                          ? 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white shadow-xs'
                          : 'bg-white dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setAdminOrderPage(prev => Math.min(adminOrderTotalPages, prev + 1))}
                  disabled={adminOrderPage === adminOrderTotalPages}
                  title="Halaman Selanjutnya"
                  className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setAdminOrderPage(adminOrderTotalPages)}
                  disabled={adminOrderPage === adminOrderTotalPages}
                  title="Halaman Terakhir"
                  className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ADD PRODUCT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div 
            className="bg-white dark:bg-[#091528] rounded-3xl max-w-lg w-full p-6 border border-sky-200 dark:border-sky-900 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-sky-100 dark:border-sky-950/80">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-sky-500/20 text-sky-500">
                  <Plus className="w-4 h-4" />
                </div>
                <span>Tambah Produk ke Inventaris Toko Galas</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="pt-4 space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Nama Produk</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Buku Tulis Sinar Dunia 38 Lembar (Paket 10 Buku)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Kategori</label>
                  <select
                    value={newCategory}
                    onChange={(e) => handleCategoryChange(e.target.value as CategoryType)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500 font-medium"
                  >
                    <option value="alat-tulis">✏️ Alat Tulis & Kantor</option>
                    <option value="sembako">🌾 Sembako (Minyak, Mie, Gula)</option>
                    <option value="listrik">⚡ Listrik (Kabel, Stop Kontak, Charger)</option>
                    <option value="snack">🍿 Jajan & Camilan</option>
                    <option value="minuman">🥤 Minuman Segar</option>
                    <option value="perawatan">🧼 Sabun & Shampo</option>
                    <option value="rumah-tangga">🏠 Alat Rumah Tangga</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Satuan (Unit)</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: pak 10 pcs, lusin, botol"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Kode SKU</label>
                  <input
                    type="text"
                    required
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Stok Awal</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newStock}
                    onChange={(e) => setNewStock(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Harga Jual (Rp)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Harga Coret / Normal (Rp)</label>
                  <input
                    type="number"
                    placeholder="Opsional (untuk diskon)"
                    value={newOriginalPrice}
                    onChange={(e) => setNewOriginalPrice(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              {/* Photo Input & Preview */}
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">URL Foto Produk</label>
                <div className="flex gap-2.5 items-center">
                  <img
                    src={newImage}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80';
                    }}
                    className="w-12 h-12 rounded-xl object-cover border border-sky-200 dark:border-sky-800 shrink-0 bg-slate-100 dark:bg-slate-800"
                  />
                  <input
                    type="url"
                    required
                    placeholder="https://images.unsplash.com/..."
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    className="flex-1 px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white text-[11px]"
                  />
                </div>

                {/* Quick Presets for Images */}
                <div className="mt-2 flex flex-wrap gap-1 text-[10px]">
                  <span className="text-slate-400 py-0.5">Preset Cepat:</span>
                  <button
                    type="button"
                    onClick={() => setNewImage('https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80')}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 text-slate-600 dark:text-slate-300"
                  >
                    Buku Tulis
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewImage('https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80')}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 text-slate-600 dark:text-slate-300"
                  >
                    Pulpen
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewImage('https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80')}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 text-slate-600 dark:text-slate-300"
                  >
                    Pensil 2B
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewImage('https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?auto=format&fit=crop&w=600&q=80')}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 text-slate-600 dark:text-slate-300"
                  >
                    Stop Kontak
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewImage('https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80')}
                    className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-sky-100 dark:hover:bg-sky-900/40 text-slate-600 dark:text-slate-300"
                  >
                    Minyak
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={newDesc}
                  placeholder="Jelaskan keunggulan produk untuk pembeli..."
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="featured-check"
                  checked={newIsFeatured}
                  onChange={(e) => setNewIsFeatured(e.target.checked)}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="featured-check" className="text-slate-700 dark:text-slate-300 cursor-pointer font-medium">
                  Tandai sebagai Produk Pilihan Warga (Featured di Beranda)
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-sky-400 via-sky-500 to-blue-600 hover:from-sky-300 hover:to-blue-500 text-slate-950 font-extrabold rounded-xl shadow-lg shadow-sky-500/25 transition-transform active:scale-98 cursor-pointer flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Simpan & Terbitkan ke Etalase Toko Galas</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {isEditModalOpen && editingItem && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div 
            className="bg-white dark:bg-[#091528] rounded-3xl max-w-lg w-full p-6 border border-sky-200 dark:border-sky-900 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-sky-100 dark:border-sky-950/80">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-sky-500/20 text-sky-500">
                  <Edit className="w-4 h-4" />
                </div>
                <span>Edit Produk #{editingItem.sku}</span>
              </h3>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingItem(null);
                }}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="pt-4 space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Nama Produk</label>
                <input
                  type="text"
                  required
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Kategori</label>
                  <select
                    value={editingItem.category}
                    onChange={(e) => setEditingItem({ ...editingItem, category: e.target.value as CategoryType })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                  >
                    <option value="alat-tulis">✏️ Alat Tulis & Kantor</option>
                    <option value="sembako">🌾 Sembako (Minyak, Mie, Gula)</option>
                    <option value="listrik">⚡ Listrik (Kabel, Stop Kontak, Charger)</option>
                    <option value="snack">🍿 Jajan & Camilan</option>
                    <option value="minuman">🥤 Minuman Segar</option>
                    <option value="perawatan">🧼 Sabun & Shampo</option>
                    <option value="rumah-tangga">🏠 Alat Rumah Tangga</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Satuan (Unit)</label>
                  <input
                    type="text"
                    required
                    value={editingItem.unit}
                    onChange={(e) => setEditingItem({ ...editingItem, unit: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Harga Jual (Rp)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingItem.price}
                    onChange={(e) => setEditingItem({ ...editingItem, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Harga Normal / Coret (Rp)</label>
                  <input
                    type="number"
                    value={editingItem.originalPrice || ''}
                    onChange={(e) => setEditingItem({ ...editingItem, originalPrice: e.target.value ? Number(e.target.value) : undefined })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Stok Saat Ini</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingItem.stock}
                    onChange={(e) => setEditingItem({ ...editingItem, stock: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Ambang Batas Stok Kritis</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingItem.lowStockThreshold}
                    onChange={(e) => setEditingItem({ ...editingItem, lowStockThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">URL Foto Produk</label>
                <div className="flex gap-2.5 items-center">
                  <img
                    src={editingItem.image}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-sky-200 dark:border-sky-800 shrink-0 bg-slate-100 dark:bg-slate-800"
                  />
                  <input
                    type="url"
                    required
                    value={editingItem.image}
                    onChange={(e) => setEditingItem({ ...editingItem, image: e.target.value })}
                    className="flex-1 px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">Deskripsi</label>
                <textarea
                  rows={2}
                  value={editingItem.description}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edit-featured-check"
                  checked={Boolean(editingItem.isFeatured)}
                  onChange={(e) => setEditingItem({ ...editingItem, isFeatured: e.target.checked })}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="edit-featured-check" className="text-slate-700 dark:text-slate-300 cursor-pointer font-medium">
                  Produk Pilihan Warga (Featured)
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingItem(null);
                  }}
                  className="flex-1 py-3 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-md shadow-sky-500/25 transition-transform active:scale-98"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL UNDUH LAPORAN PENJUALAN PDF ADMIN */}
      {isAdminPdfModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div 
            className="bg-white dark:bg-[#091528] rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 border border-sky-200 dark:border-sky-900 shadow-2xl relative space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-sky-100 dark:border-sky-950">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-sky-500/10 text-sky-500">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Unduh Laporan Penjualan Toko Galas (PDF)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Otorisasi Admin · Format cetak faktur & ringkasan penjualan
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAdminPdfModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1.5 font-semibold">
                  Tipe Laporan:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAdminPdfType('daily');
                      setAdminPdfPeriod(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }));
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      adminPdfType === 'daily'
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="block text-xs font-bold">📅 Laporan Harian</span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Hari ini & pesanan aktif</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAdminPdfType('monthly');
                      setAdminPdfPeriod('Oktober 2026 (Bulan Berjalan)');
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      adminPdfType === 'monthly'
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="block text-xs font-bold">📊 Laporan Bulanan</span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Rekapitulasi total periode</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Keterangan Periode:
                </label>
                <input
                  type="text"
                  value={adminPdfPeriod}
                  onChange={(e) => setAdminPdfPeriod(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              {/* Data Preview */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-sky-100 dark:border-sky-900/50 space-y-1.5 text-[11px]">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Total Omset Tercatat:</span>
                  <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                    Rp {totalRevenue.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Jumlah Pesanan:</span>
                  <span className="font-mono font-bold">{orders.length} Pesanan</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Format Cetak:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">PDF Tabel A4 Resmi Toko Galas</span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdminPdfModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleAdminDownloadPDF}
                  disabled={isAdminExportingPdf}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white font-bold shadow-md shadow-sky-500/20 active:scale-95 transition-transform disabled:opacity-50 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{isAdminExportingPdf ? 'Membuat PDF...' : 'Unduh File PDF Sekarang'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
