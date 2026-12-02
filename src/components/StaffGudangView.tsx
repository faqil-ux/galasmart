import React, { useState, useEffect } from 'react';
import { 
  Package, 
  AlertTriangle, 
  CheckCircle2, 
  Search, 
  Plus, 
  ArrowDownCircle, 
  Boxes, 
  Layers, 
  RefreshCw, 
  Truck, 
  Filter,
  ArrowUpDown,
  Tag,
  Edit,
  Trash2,
  X,
  PlusCircle,
  Building2,
  MapPin,
  Barcode,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Bot,
  Sparkles,
  Wand2,
  Lightbulb,
  TrendingUp,
  Store,
  Phone,
  FileCheck,
  TrendingDown,
  Calendar,
  AlertCircle,
  Clock,
  ExternalLink,
  Zap,
  ShieldCheck,
  FileSpreadsheet,
  Copy,
  Check,
  UploadCloud,
  FileText
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Legend
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { Product, CategoryType } from '../types';

export const StaffGudangView: React.FC = () => {
  const { 
    products, 
    addProduct,
    updateProduct,
    deleteProduct,
    restockProduct, 
    setProductStock,
    bulkUpdateStock,
    currentUser,
    setCurrentView,
    switchUserRole
  } = useStore();

  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryType>('semua');
  const [sortBy, setSortBy] = useState<'stock-asc' | 'stock-desc' | 'name-asc'>('stock-asc');

  // Modal 1: Tambah Barang Baru (CREATE)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSku, setNewSku] = useState('');
  const [newCategory, setNewCategory] = useState<CategoryType>('sembako');
  const [newPrice, setNewPrice] = useState<number>(15000);
  const [newStock, setNewStock] = useState<number>(50);
  const [newThreshold, setNewThreshold] = useState<number>(10);
  const [newUnit, setNewUnit] = useState('pcs');
  const [newImage, setNewImage] = useState('');
  const [newDescription, setNewDescription] = useState('');

  // Modal 2: Edit Detail Barang (UPDATE)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSku, setEditSku] = useState('');
  const [editCategory, setEditCategory] = useState<CategoryType>('sembako');
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editStock, setEditStock] = useState<number>(0);
  const [editThreshold, setEditThreshold] = useState<number>(5);
  const [editUnit, setEditUnit] = useState('pcs');
  const [editImage, setEditImage] = useState('');

  // Modal 3: Hapus Barang (DELETE)
  const [deleteCandidate, setDeleteCandidate] = useState<Product | null>(null);

  // Modal 4: Penerimaan Pasokan Supplier (INBOUND RESTOCK)
  const [isInboundModalOpen, setIsInboundModalOpen] = useState(false);
  const [selectedInboundProduct, setSelectedInboundProduct] = useState<string>(products[0]?.id || '');
  const [inboundAmount, setInboundAmount] = useState<number>(25);
  const [supplierName, setSupplierName] = useState('Distributor Resmi Galas');
  const [supplierNote, setSupplierNote] = useState('');
  const [inboundSuccess, setInboundSuccess] = useState(false);

  // Modal 5: AI Stock Forecasting & Reorder Level Planner (Low-Stock Date Prediction & Recharts Trend)
  const [isForecastModalOpen, setIsForecastModalOpen] = useState(false);
  const [isForecasting, setIsForecasting] = useState(false);
  const [forecastData, setForecastData] = useState<any | null>(null);
  const [selectedForecastProductId, setSelectedForecastProductId] = useState<string>('');

  // Modal 6: AI Supplier & Local Vendor Finder
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [isFindingSupplier, setIsFindingSupplier] = useState(false);
  const [selectedSupplierProduct, setSelectedSupplierProduct] = useState<Product | null>(null);
  const [supplierData, setSupplierData] = useState<any | null>(null);

  // AI Auto-Tagging state
  const [newTags, setNewTags] = useState<string[]>(['Baru', 'Stok Siap']);
  const [isAutoTagging, setIsAutoTagging] = useState(false);

  // Low Stock Alert Notification State
  const [dismissLowStockBanner, setDismissLowStockBanner] = useState(false);
  const [expandLowStockList, setExpandLowStockList] = useState(false);

  // Handlers for AI Tools
  const handleGenerateForecast = async (preferredProductId?: string) => {
    setIsForecasting(true);
    try {
      const res = await fetch('/api/ai/warehouse-forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          products, 
          selectedProductId: preferredProductId || selectedForecastProductId 
        })
      });
      const data = await res.json();
      if (data.success) {
        setForecastData(data);
        const targetId = preferredProductId || selectedForecastProductId || data.recommendations?.[0]?.productId || '';
        if (targetId) {
          setSelectedForecastProductId(targetId);
        }
      }
    } catch (err) {
      console.error('Failed to generate forecast', err);
    } finally {
      setIsForecasting(false);
    }
  };

  const handleOpenForecastForProduct = (productId: string) => {
    setSelectedForecastProductId(productId);
    setIsForecastModalOpen(true);
    if (!forecastData) {
      handleGenerateForecast(productId);
    }
  };

  const handleOpenSupplierFinder = async (product: Product) => {
    setSelectedSupplierProduct(product);
    setIsSupplierModalOpen(true);
    setIsFindingSupplier(true);
    try {
      const res = await fetch('/api/ai/supplier-finder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productTitle: product.title,
          category: product.category,
          currentPrice: product.price,
          sku: product.sku
        })
      });
      const data = await res.json();
      if (data.success) {
        setSupplierData(data);
      }
    } catch (err) {
      console.error('Failed to find suppliers', err);
    } finally {
      setIsFindingSupplier(false);
    }
  };

  const handleAutoTagProduct = async () => {
    if (!newTitle.trim()) return;
    setIsAutoTagging(true);
    try {
      const res = await fetch('/api/ai/auto-tagging', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          description: newDescription,
          category: newCategory,
          unit: newUnit,
          sku: newSku
        })
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.tags)) {
        setNewTags(data.tags);
      }
    } catch (err) {
      console.error('Failed to auto tag', err);
    } finally {
      setIsAutoTagging(false);
    }
  };

  // User Request 5: Configurable Warning Threshold (default 5 units)
  const [warningThreshold, setWarningThreshold] = useState<number>(5);
  const [filterBelowThresholdOnly, setFilterBelowThresholdOnly] = useState<boolean>(false);

  // User Request 4: Inventory Bulk Upload Modal (CSV text paste)
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkCsvText, setBulkCsvText] = useState('');
  const [bulkMode, setBulkMode] = useState<'set' | 'add'>('set');
  const [bulkCopied, setBulkCopied] = useState(false);
  const [bulkSummary, setBulkSummary] = useState<{ updated: number; failed: number } | null>(null);

  // Parse CSV rows dynamically
  const parsedBulkRows = React.useMemo(() => {
    if (!bulkCsvText.trim()) return [];
    const lines = bulkCsvText.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
    
    return lines.map((line, index) => {
      let parts = line.split(/[,;\t]/).map(p => p.trim());
      if (parts.length === 1) {
        const match = line.match(/^(.*?)[\s]+([0-9]+)$/);
        if (match) {
          parts = [match[1].trim(), match[2].trim()];
        }
      }

      const rawId = parts[0] || '';
      const rawVal = parts[1] || '';

      const lowerId = rawId.toLowerCase();
      if (index === 0 && (lowerId === 'sku' || lowerId === 'id' || lowerId === 'kode' || lowerId === 'nama barang')) {
        return null;
      }

      const stockNum = parseInt(rawVal, 10);
      const isNumValid = !isNaN(stockNum) && stockNum >= 0;

      const matched = products.find(p => 
        p.sku.toLowerCase() === rawId.toLowerCase() ||
        p.id.toLowerCase() === rawId.toLowerCase() ||
        p.title.toLowerCase() === rawId.toLowerCase()
      );

      let projectedStock = 0;
      if (matched && isNumValid) {
        projectedStock = bulkMode === 'add' ? matched.stock + stockNum : stockNum;
      }

      let status: 'valid' | 'not_found' | 'invalid_number' = 'valid';
      if (!isNumValid) status = 'invalid_number';
      else if (!matched) status = 'not_found';

      return {
        rowNumber: index + 1,
        rawText: line,
        identifier: rawId,
        stockInput: isNumValid ? stockNum : 0,
        product: matched || null,
        projectedStock,
        status
      };
    }).filter(Boolean) as {
      rowNumber: number;
      rawText: string;
      identifier: string;
      stockInput: number;
      product: Product | null;
      projectedStock: number;
      status: 'valid' | 'not_found' | 'invalid_number';
    }[];
  }, [bulkCsvText, products, bulkMode]);

  const validBulkItems = parsedBulkRows.filter(r => r.status === 'valid' && r.product);

  const handleApplyBulkUpdate = () => {
    if (validBulkItems.length === 0) return;
    const updates = validBulkItems.map(r => ({
      id: r.product!.id,
      stock: r.stockInput,
      mode: bulkMode
    }));
    const result = bulkUpdateStock(updates);
    setBulkSummary({ updated: result.updatedCount, failed: result.failedCount });
  };

  const handleCopySampleCsv = () => {
    const sample = products.slice(0, 4).map(p => `${p.sku}, 45`).join('\n');
    navigator.clipboard?.writeText(sample);
    setBulkCopied(true);
    setTimeout(() => setBulkCopied(false), 2000);
  };

  const handleLoadSampleFromCatalog = () => {
    const sample = products.slice(0, 6).map(p => `${p.sku}, ${Math.max(10, p.stock + 20)}`).join('\n');
    setBulkCsvText(sample);
    setBulkSummary(null);
  };

  // Filtered products
  const lowStockProducts = products.filter(p => p.stock > 0 && p.stock <= p.lowStockThreshold);
  const outOfStockProducts = products.filter(p => p.stock <= 0);
  const productsBelowWarningThreshold = products.filter(p => p.stock <= warningThreshold);

  const filteredProducts = products.filter(p => {
    if (filterBelowThresholdOnly && p.stock > warningThreshold) return false;
    if (stockFilter === 'low' && (p.stock <= 0 || p.stock > p.lowStockThreshold)) return false;
    if (stockFilter === 'out' && p.stock > 0) return false;
    if (categoryFilter !== 'semua' && p.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    }
    return true;
  }).sort((a, b) => {
    if (sortBy === 'stock-asc') return a.stock - b.stock;
    if (sortBy === 'stock-desc') return b.stock - a.stock;
    if (sortBy === 'name-asc') return a.title.localeCompare(b.title);
    return 0;
  });

  // Pagination State for Gudang Inventory Table
  const [gudangPage, setGudangPage] = useState(1);
  const [gudangItemsPerPage, setGudangItemsPerPage] = useState(10);

  useEffect(() => {
    setGudangPage(1);
  }, [search, stockFilter, categoryFilter, sortBy, gudangItemsPerPage, filterBelowThresholdOnly, warningThreshold]);

  const gudangTotalPages = Math.ceil(filteredProducts.length / gudangItemsPerPage) || 1;
  const gudangStartIndex = (gudangPage - 1) * gudangItemsPerPage;
  const gudangEndIndex = Math.min(gudangStartIndex + gudangItemsPerPage, filteredProducts.length);
  const paginatedGudangProducts = filteredProducts.slice(gudangStartIndex, gudangEndIndex);

  // Handlers for CRUD
  const handleOpenAddModal = () => {
    const randomSku = `GLS-${Math.random().toString(36).substring(2, 6).toUpperCase()}-01`;
    setNewTitle('');
    setNewSku(randomSku);
    setNewCategory('sembako');
    setNewPrice(15000);
    setNewStock(50);
    setNewThreshold(10);
    setNewUnit('pcs');
    setNewImage('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80');
    setNewDescription('');
    setIsAddModalOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSku.trim()) return;

    addProduct({
      title: newTitle.trim(),
      sku: newSku.trim().toUpperCase(),
      category: newCategory,
      price: Number(newPrice),
      stock: Number(newStock),
      lowStockThreshold: Number(newThreshold),
      unit: newUnit.trim() || 'pcs',
      image: newImage.trim() || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80',
      description: newDescription.trim() || `Barang fisik stok resmi gudang Toko Galas: ${newTitle}`,
      tags: newTags.length > 0 ? newTags : ['Baru', 'Stok Siap'],
      specifications: {
        'Satuan': newUnit.trim() || 'pcs',
        'Gudang': 'Gudang Logistik Galas Mart',
        'Kondisi': '100% Baru & Bersertifikasi SNI'
      }
    });

    setIsAddModalOpen(false);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setEditTitle(p.title);
    setEditSku(p.sku);
    setEditCategory(p.category);
    setEditPrice(p.price);
    setEditStock(p.stock);
    setEditThreshold(p.lowStockThreshold);
    setEditUnit(p.unit);
    setEditImage(p.image);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    updateProduct(editingProduct.id, {
      title: editTitle.trim(),
      sku: editSku.trim().toUpperCase(),
      category: editCategory,
      price: Number(editPrice),
      stock: Number(editStock),
      lowStockThreshold: Number(editThreshold),
      unit: editUnit.trim() || 'pcs',
      image: editImage.trim() || editingProduct.image
    });

    setIsEditModalOpen(false);
    setEditingProduct(null);
  };

  const handleDeleteConfirm = () => {
    if (!deleteCandidate) return;
    deleteProduct(deleteCandidate.id);
    setDeleteCandidate(null);
  };

  const handleInboundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInboundProduct || inboundAmount <= 0) return;
    restockProduct(selectedInboundProduct, inboundAmount);
    setInboundSuccess(true);
    setTimeout(() => {
      setInboundSuccess(false);
      setIsInboundModalOpen(false);
      setSupplierNote('');
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner Staff Gudang (Biru Gradasi Khas Toko Galas) */}
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-[#071329] via-[#0c234a] to-[#0284c7] text-white border border-sky-400/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center font-bold text-sky-300 border border-white/20 shrink-0">
            <Boxes className="w-6 h-6 text-cyan-300" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-bold text-lg sm:text-xl text-white font-display">
                Manajemen Stok Gudang & CRUD Barang
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-400 text-slate-950 font-extrabold text-[10px] tracking-wide uppercase">
                Akses Penuh CRUD Staff Gudang
              </span>
            </div>
            <p className="text-xs text-sky-200 mt-1">
              Petugas: <strong className="text-white">{currentUser.name}</strong> · Tambah/Edit/Hapus Barang, Input Pasokan Masuk & Live Monitoring Fisik
            </p>
          </div>
        </div>

        {/* Action Buttons: Tambah Barang Baru, AI Forecast & Terima Pasokan */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => setCurrentView('store')}
            className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Kembali ke Etalase Katalog Belanja Toko Galas"
          >
            <Store className="w-4 h-4 text-sky-300" />
            <span>Ke Katalog Belanja</span>
          </button>

          <button
            onClick={() => {
              setIsForecastModalOpen(true);
              if (!forecastData) handleGenerateForecast();
            }}
            className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-black text-xs shadow-md flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>AI Peramalan Stok</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-cyan-300" />
            <span>+ Tambah Barang</span>
          </button>

          <button
            onClick={() => setIsInboundModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowDownCircle className="w-4 h-4 text-cyan-300" />
            <span>Penerimaan Supplier</span>
          </button>

          <button
            onClick={() => {
              setIsBulkModalOpen(true);
              setBulkSummary(null);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/40 text-cyan-200 border border-cyan-400/40 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            title="Update banyak stok sekaligus dengan menempel teks CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-cyan-300" />
            <span>Bulk Upload CSV Stok</span>
          </button>
        </div>
      </div>

      {/* NOTIFIKASI OTOMATIS: LOW STOCK ALERT BANNER STAFF GUDANG */}
      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && !dismissLowStockBanner && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-red-500/10 to-amber-500/5 border border-amber-500/30 dark:border-amber-400/30 shadow-md space-y-3 animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-500 dark:text-amber-400 shrink-0 border border-amber-500/30 animate-pulse">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5 font-display">
                    ⚠️ Notifikasi Otomatis: Peringatan Stok Minimum Gudang (Low Stock Alert)
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px] uppercase tracking-wider animate-pulse">
                    Tindakan Logistik Diperlukan
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Terdapat <strong className="text-amber-600 dark:text-amber-400">{lowStockProducts.length} barang di bawah batas minimum</strong> {outOfStockProducts.length > 0 ? `dan ${outOfStockProducts.length} barang berstatus kosong (0 pcs)` : ''}. Hubungi distributor atau gunakan AI Supplier Finder.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 self-end sm:self-center shrink-0">
              <button
                onClick={() => {
                  setIsForecastModalOpen(true);
                  if (!forecastData) handleGenerateForecast();
                }}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-red-500 hover:from-amber-400 hover:to-red-400 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Prediksi AI & Tren</span>
              </button>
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
            <div className="pt-2 border-t border-amber-200/60 dark:border-amber-500/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {[...outOfStockProducts, ...lowStockProducts].slice(0, 6).map(p => {
                const isOut = p.stock <= 0;
                return (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-white dark:bg-[#0c182c] border border-amber-200 dark:border-amber-500/30 flex items-center justify-between gap-2 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={p.image} alt={p.title} className="w-9 h-9 rounded-lg object-cover bg-slate-100 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">{p.title}</p>
                        <span className="text-[10px] font-mono text-slate-400 block">{p.sku} · Min: {p.lowStockThreshold} {p.unit}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0 flex flex-col items-end gap-1">
                      <span className={`inline-block px-2 py-0.5 rounded-md font-mono font-bold text-[10px] ${
                        isOut ? 'bg-red-500 text-white' : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                      }`}>
                        {p.stock} {p.unit}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenForecastForProduct(p.id)}
                          title="Lihat Proyeksi Penurunan Stok & Tanggal Kritis Recharts"
                          className="text-[10px] text-amber-600 dark:text-amber-400 font-bold hover:underline cursor-pointer"
                        >
                          Tren AI
                        </button>
                        <span className="text-slate-300">·</span>
                        <button
                          onClick={() => handleOpenSupplierFinder(p)}
                          title="Cari Supplier Rekanan AI"
                          className="text-[10px] text-cyan-600 dark:text-cyan-400 font-bold hover:underline cursor-pointer"
                        >
                          Cari Vendor
                        </button>
                        <span className="text-slate-300">·</span>
                        <button
                          onClick={() => restockProduct(p.id, 25)}
                          title="Tambah 25 unit fisik"
                          className="text-[10px] text-sky-600 dark:text-sky-400 font-bold hover:underline cursor-pointer"
                        >
                          +25 Unit
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4 KPI Cards Stok Gudang */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Total Ragam SKU</span>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
            {products.length} SKU
          </p>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Katalog terdaftar aktif</span>
        </div>

        <div className="p-4 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm">
          <span className="text-xs text-slate-500 font-medium">Total Unit Fisik</span>
          <p className="text-2xl font-bold font-mono text-sky-600 dark:text-sky-400 mt-1">
            {products.reduce((acc, p) => acc + p.stock, 0).toLocaleString('id-ID')} Unit
          </p>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5 block">Tersedia di rak gudang</span>
        </div>

        <div className="p-4 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm">
          <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            Stok Kritis Menipis
          </span>
          <p className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
            {lowStockProducts.length} Produk
          </p>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Di bawah batas minimum</span>
        </div>

        <div className="p-4 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm">
          <span className="text-xs text-red-500 font-semibold">Stok Habis (Kosong)</span>
          <p className="text-2xl font-bold font-mono text-red-600 mt-1">
            {outOfStockProducts.length} Produk
          </p>
          <span className="text-[10px] text-slate-400 mt-0.5 block">Perlu order ke supplier</span>
        </div>
      </div>

      {/* Control Bar: Pencarian, Filter Status & Kategori */}
      <div className="bg-white dark:bg-[#0a1628] p-4 rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* Input Search */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-sky-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Cari barang gudang berdasarkan nama atau kode SKU (misal: Sembako, Buku, Kabel)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-900/80 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>

          {/* Filter Status Stok */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs font-semibold shrink-0">
            <button
              onClick={() => setStockFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                stockFilter === 'all'
                  ? 'bg-blue-600 text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Semua ({products.length})
            </button>
            <button
              onClick={() => setStockFilter('low')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                stockFilter === 'low'
                  ? 'bg-amber-500 text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Kritis ({lowStockProducts.length})
            </button>
            <button
              onClick={() => setStockFilter('out')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                stockFilter === 'out'
                  ? 'bg-red-500 text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Habis ({outOfStockProducts.length})
            </button>
          </div>

          {/* Sorting */}
          <div className="flex items-center gap-1.5 shrink-0 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-sky-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-xs font-medium focus:outline-none cursor-pointer"
            >
              <option value="stock-asc">Stok Terkecil (Prioritas)</option>
              <option value="stock-desc">Stok Terbanyak</option>
              <option value="name-asc">Nama A-Z</option>
            </select>
          </div>

        </div>

        {/* Filter Kategori Barang Gudang */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 text-[11px]">
          {[
            { id: 'semua', label: 'Semua Kategori' },
            { id: 'sembako', label: '🍚 Sembako & Mie' },
            { id: 'alat-tulis', label: '✏️ Alat Tulis ATK' },
            { id: 'listrik', label: '⚡ Listrik & Kabel' },
            { id: 'snack', label: '🍪 Snack & Jajan' },
            { id: 'minuman', label: '🥤 Minuman Dingin' },
            { id: 'perawatan', label: '🧼 Sabun & Shampo' },
            { id: 'rumah-tangga', label: '🧹 Rumah Tangga' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id as any)}
              className={`px-2.5 py-1 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                categoryFilter === cat.id
                  ? 'bg-sky-500/20 text-sky-700 dark:text-sky-300 font-bold border border-sky-400/40'
                  : 'bg-slate-50 dark:bg-slate-900/60 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tabel Inventaris Stok Barang (Lengkap dengan Aksi CRUD) */}
      <div className="bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-sky-100 dark:border-sky-950 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-500" />
            <h2 className="font-bold text-sm text-slate-900 dark:text-white">
              Daftar Barang & Inventaris Fisik ({filteredProducts.length} Item)
            </h2>
          </div>

          {/* User Request 5: Warning Threshold Controls Toolbar */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="flex items-center gap-1.5 bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/30 rounded-xl px-2.5 py-1 text-xs">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="font-bold text-amber-800 dark:text-amber-200 text-[11px]">Batas Peringatan:</span>
              <select
                value={warningThreshold}
                onChange={(e) => setWarningThreshold(Number(e.target.value))}
                className="bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-600 rounded-lg px-1.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300 cursor-pointer focus:outline-none"
              >
                <option value={3}>&le; 3 Unit</option>
                <option value={5}>&le; 5 Unit (Default)</option>
                <option value={10}>&le; 10 Unit</option>
                <option value={15}>&le; 15 Unit</option>
                <option value={20}>&le; 20 Unit</option>
              </select>
            </div>

            <button
              onClick={() => setFilterBelowThresholdOnly(prev => !prev)}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                filterBelowThresholdOnly
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-amber-200 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40'
              }`}
            >
              <AlertTriangle className="w-3 h-3" />
              <span>Hanya &le; {warningThreshold} Unit ({productsBelowWarningThreshold.length})</span>
            </button>

            <div className="flex items-center gap-3 text-[11px] text-slate-500 ml-auto">
              <span>
                {filteredProducts.length === 0 
                  ? '0 item' 
                  : `Menampilkan ${gudangStartIndex + 1} - ${gudangEndIndex} dari ${filteredProducts.length} SKU`}
              </span>
              <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-900 border border-sky-100 dark:border-sky-900/60 rounded-lg px-2 py-1">
                <span className="text-slate-400">Baris:</span>
                <select
                  value={gudangItemsPerPage}
                  onChange={(e) => setGudangItemsPerPage(Number(e.target.value))}
                  className="bg-transparent font-bold text-sky-600 dark:text-sky-400 focus:outline-none cursor-pointer"
                >
                  <option value={5} className="dark:bg-[#0a1628]">5</option>
                  <option value={10} className="dark:bg-[#0a1628]">10</option>
                  <option value={20} className="dark:bg-[#0a1628]">20</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/80 border-b border-sky-100 dark:border-sky-950 text-slate-500">
              <tr>
                <th className="p-3.5 pl-5">Nama Barang & SKU</th>
                <th className="p-3.5">Kategori</th>
                <th className="p-3.5 text-right">Harga Jual</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-center">Stok Fisik</th>
                <th className="p-3.5 text-center">Penyesuaian Cepat</th>
                <th className="p-3.5 text-center">Set Nominal</th>
                <th className="p-3.5 pr-5 text-right">Aksi CRUD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 text-xs">
                    Tidak ada barang yang sesuai dengan filter atau batas peringatan stok.
                  </td>
                </tr>
              ) : (
                paginatedGudangProducts.map(p => {
                  const isBelowThreshold = p.stock <= warningThreshold;
                  const isOut = p.stock <= 0;
                  const isLow = p.stock > 0 && p.stock <= p.lowStockThreshold;

                  return (
                    <tr 
                      key={p.id} 
                      className={`transition-colors ${
                        isBelowThreshold 
                          ? 'bg-amber-50/70 dark:bg-amber-950/25 border-l-4 border-l-amber-500 hover:bg-amber-100/60 dark:hover:bg-amber-900/30' 
                          : 'hover:bg-slate-50/50 dark:hover:bg-slate-900/30'
                      }`}
                    >
                      
                      {/* Produk & SKU */}
                      <td className="p-3.5 pl-5">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.image}
                            alt={p.title}
                            className="w-11 h-11 rounded-xl object-cover bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 shrink-0"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="font-semibold text-slate-900 dark:text-white line-clamp-1 max-w-xs">
                                {p.title}
                              </p>
                              {isBelowThreshold && (
                                <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 font-mono font-bold text-[9px] shrink-0">
                                  &le; {warningThreshold}
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-[11px] text-slate-400">
                              {p.sku} · Kemasan: {p.unit}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Kategori */}
                      <td className="p-3.5 text-slate-600 dark:text-slate-400 capitalize">
                        {p.category.replace('-', ' ')}
                      </td>

                      {/* Harga Jual */}
                      <td className="p-3.5 text-right font-mono font-bold text-slate-900 dark:text-white">
                        Rp {p.price.toLocaleString('id-ID')}
                      </td>

                      {/* Status (Dengan Indikator Peringatan Khusus Jika di Bawah Ambang) */}
                      <td className="p-3.5 text-center">
                        {isBelowThreshold ? (
                          <div className="inline-flex flex-col items-center gap-0.5">
                            <span className="px-2 py-0.5 rounded-full font-extrabold text-[10px] bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-400/50 flex items-center gap-1 animate-pulse shadow-xs">
                              <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                              <span>&le; {warningThreshold} UNIT</span>
                            </span>
                            <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400">
                              {isOut ? 'STOK KOSONG' : 'KRITIS'}
                            </span>
                          </div>
                        ) : (
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            isLow 
                              ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                              : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                          }`}>
                            {isLow ? 'KRITIS' : 'AMAN'}
                          </span>
                        )}
                      </td>

                      {/* Stok Fisik (Dengan Highlight & Ikon Peringatan) */}
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {isBelowThreshold && (
                            <span 
                              title={`Peringatan: Stok hanya ${p.stock} ${p.unit} (Di bawah ambang ${warningThreshold} unit)`}
                              className="p-1 rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400 animate-bounce"
                            >
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                            </span>
                          )}
                          <span className={`font-mono text-sm ${
                            isBelowThreshold ? 'text-amber-600 dark:text-amber-400 font-black' : 'font-bold text-slate-900 dark:text-white'
                          }`}>
                            {p.stock}
                          </span>
                          <span className="text-slate-400 text-[11px]">
                            {p.unit}
                          </span>
                        </div>
                      </td>

                      {/* Quick Restock Buttons */}
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1 font-mono text-[11px]">
                          <button
                            onClick={() => restockProduct(p.id, -1)}
                            disabled={p.stock <= 0}
                            className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors disabled:opacity-30 cursor-pointer"
                            title="Kurangi 1 unit"
                          >
                            -1
                          </button>
                          <button
                            onClick={() => restockProduct(p.id, 1)}
                            className="px-1.5 py-0.5 rounded bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/60 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 font-bold cursor-pointer"
                            title="Tambah 1 unit"
                          >
                            +1
                          </button>
                          <button
                            onClick={() => restockProduct(p.id, 10)}
                            className="px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold cursor-pointer"
                            title="Tambah 10 unit pasokan"
                          >
                            +10
                          </button>
                          <button
                            onClick={() => restockProduct(p.id, 50)}
                            className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 font-bold cursor-pointer"
                            title="Tambah 50 unit"
                          >
                            +50
                          </button>
                        </div>
                      </td>

                      {/* Direct Set Stock Input */}
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <input
                            type="number"
                            min={0}
                            defaultValue={p.stock}
                            key={`stock-${p.id}-${p.stock}`}
                            onBlur={(e) => {
                              const val = Number(e.target.value);
                              if (!isNaN(val) && val >= 0 && val !== p.stock) {
                                setProductStock(p.id, val);
                              }
                            }}
                            className="w-16 px-2 py-1 text-center font-mono font-bold text-xs bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-lg text-slate-900 dark:text-white"
                          />
                          <span className="text-[10px] text-slate-400">set</span>
                        </div>
                      </td>

                      {/* Aksi CRUD Staff Gudang (Edit & Hapus) + AI Tools */}
                      <td className="p-3.5 pr-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenForecastForProduct(p.id)}
                            className="p-1.5 rounded-lg bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500 hover:text-slate-950 transition-colors cursor-pointer"
                            title="Prediksi AI & Tren Penurunan Stok (Recharts)"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenSupplierFinder(p)}
                            className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors cursor-pointer"
                            title="Cari Supplier Lokal AI"
                          >
                            <Truck className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenEditModal(p)}
                            className="p-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 hover:bg-sky-500 hover:text-white transition-colors cursor-pointer"
                            title="Edit data barang ini"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteCandidate(p)}
                            className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                            title="Hapus barang dari gudang"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar for Gudang Table */}
        {gudangTotalPages > 1 && (
          <div className="p-3.5 border-t border-sky-100 dark:border-sky-950 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs bg-slate-50/50 dark:bg-slate-900/40">
            <span className="text-[11px] text-slate-500 font-mono">
              Halaman <strong className="text-slate-800 dark:text-white">{gudangPage}</strong> dari {gudangTotalPages} ({filteredProducts.length} total SKU)
            </span>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                onClick={() => setGudangPage(1)}
                disabled={gudangPage === 1}
                title="Halaman Pertama"
                className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setGudangPage(prev => Math.max(1, prev - 1))}
                disabled={gudangPage === 1}
                title="Halaman Sebelumnya"
                className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <div className="flex flex-wrap items-center gap-1">
                {Array.from({ length: gudangTotalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setGudangPage(page)}
                    className={`min-w-7 h-7 px-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                      page === gudangPage
                        ? 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white shadow-xs'
                        : 'bg-white dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setGudangPage(prev => Math.min(gudangTotalPages, prev + 1))}
                disabled={gudangPage === gudangTotalPages}
                title="Halaman Selanjutnya"
                className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setGudangPage(gudangTotalPages)}
                disabled={gudangPage === gudangTotalPages}
                title="Halaman Terakhir"
                className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL 1: TAMBAH BARANG BARU KE GUDANG (CREATE) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#0a1628] rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 border border-sky-200 dark:border-sky-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-sky-100 dark:border-sky-950">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-600 text-white">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Tambah Barang Baru ke Gudang (CRUD)
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Masukkan data barang baru untuk dicatat di katalog & sistem stok Toko Galas
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                  Nama Barang / Produk
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Kertas HVS PaperOne A4 75gsm"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Kode SKU Gudang
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: ATK-HVS-02"
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Kategori Barang
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white cursor-pointer"
                  >
                    <option value="sembako">Sembako & Mie</option>
                    <option value="alat-tulis">Alat Tulis & Kantor (ATK)</option>
                    <option value="listrik">Alat Listrik & Kabel</option>
                    <option value="snack">Jajanan & Camilan</option>
                    <option value="minuman">Minuman Segar</option>
                    <option value="perawatan">Sabun & Perawatan</option>
                    <option value="rumah-tangga">Alat Rumah Tangga</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    min={500}
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Stok Awal Fisik
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={newStock}
                    onChange={(e) => setNewStock(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Satuan Kemasan
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="pcs / kg / rim"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Batas Minimum (Kritis)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newThreshold}
                    onChange={(e) => setNewThreshold(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    URL Foto Produk
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                  Deskripsi / Catatan Fisik
                </label>
                <textarea
                  rows={2}
                  placeholder="Keterangan spesifikasi barang, letak rak gudang..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white text-xs"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white font-bold cursor-pointer"
                >
                  Simpan Barang ke Gudang
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT DETAIL BARANG (UPDATE) */}
      {isEditModalOpen && editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#0a1628] rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 border border-sky-200 dark:border-sky-900 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-sky-100 dark:border-sky-950">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-sky-500 text-white">
                  <Edit className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Edit Data Barang Gudang
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Memperbarui data fisik SKU #{editingProduct.sku}
                  </p>
                </div>
              </div>
              <button
                onClick={() => { setIsEditModalOpen(false); setEditingProduct(null); }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                  Nama Barang
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Kode SKU
                  </label>
                  <input
                    type="text"
                    required
                    value={editSku}
                    onChange={(e) => setEditSku(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Kategori
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white cursor-pointer"
                  >
                    <option value="sembako">Sembako & Mie</option>
                    <option value="alat-tulis">Alat Tulis & Kantor (ATK)</option>
                    <option value="listrik">Alat Listrik & Kabel</option>
                    <option value="snack">Jajanan & Camilan</option>
                    <option value="minuman">Minuman Segar</option>
                    <option value="perawatan">Sabun & Perawatan</option>
                    <option value="rumah-tangga">Alat Rumah Tangga</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    min={500}
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Stok Fisik
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editStock}
                    onChange={(e) => setEditStock(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Satuan
                  </label>
                  <input
                    type="text"
                    value={editUnit}
                    onChange={(e) => setEditUnit(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Batas Minimum Kritis
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editThreshold}
                    onChange={(e) => setEditThreshold(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    URL Foto Produk
                  </label>
                  <input
                    type="url"
                    value={editImage}
                    onChange={(e) => setEditImage(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white font-bold cursor-pointer"
                >
                  Simpan Perubahan
                </button>
                <button
                  type="button"
                  onClick={() => { setIsEditModalOpen(false); setEditingProduct(null); }}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: KONFIRMASI HAPUS BARANG (DELETE) */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0a1628] rounded-3xl max-w-sm w-full p-6 border border-red-500/30 shadow-2xl space-y-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-7 h-7" />
            </div>

            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Hapus Barang dari Gudang?
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Apakah Anda yakin ingin menghapus barang <strong className="text-slate-800 dark:text-slate-200">"{deleteCandidate.title}"</strong> (SKU: {deleteCandidate.sku})? Tindakan ini tidak dapat dibatalkan.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md cursor-pointer"
              >
                Ya, Hapus Barang
              </button>
              <button
                onClick={() => setDeleteCandidate(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: PENERIMAAN PASOKAN BARANG MASUK DARI SUPPLIER */}
      {isInboundModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white dark:bg-[#0a1628] rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 border border-sky-200 dark:border-sky-900 shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-sky-100 dark:border-sky-950">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-cyan-500 text-slate-950">
                  <ArrowDownCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Penerimaan Pasokan Masuk Supplier
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Tambah stok fisik barang langsung saat armada supplier tiba di gudang
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsInboundModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inboundSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  Pasokan Berhasil Diterima & Stok Bertambah!
                </h4>
                <p className="text-xs text-slate-500">
                  Data stok fisik gudang telah terbarui di seluruh sistem.
                </p>
              </div>
            ) : (
              <form onSubmit={handleInboundSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Pilih Barang yang Diterima
                  </label>
                  <select
                    value={selectedInboundProduct}
                    onChange={(e) => setSelectedInboundProduct(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white cursor-pointer"
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.title} (Saat ini: {p.stock} {p.unit})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                      Jumlah Unit Masuk
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={inboundAmount}
                      onChange={(e) => setInboundAmount(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl font-mono text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                      Nama Supplier / Distributor
                    </label>
                    <input
                      type="text"
                      value={supplierName}
                      onChange={(e) => setSupplierName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                    Nomor Surat Jalan / Catatan Penerimaan
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: SJ-2026/09/GALAS-88"
                    value={supplierNote}
                    onChange={(e) => setSupplierNote(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-slate-950 font-black cursor-pointer"
                  >
                    Konfirmasi Pasokan Masuk (+{inboundAmount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsInboundModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

      {/* MODAL 5: AI STOCK FORECASTING & LOW-STOCK DATE PREDICTION WITH RECHARTS TREND LINE CHART */}
      {isForecastModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white dark:bg-[#081224] rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto border border-sky-300/40 dark:border-sky-800/60 shadow-2xl space-y-5 text-slate-900 dark:text-white">
            
            {/* Header Modal */}
            <div className="sticky top-0 z-20 p-4 sm:p-5 bg-gradient-to-r from-[#071329] via-[#0c234a] to-[#0284c7] text-white border-b border-sky-400/30 flex flex-wrap items-center justify-between gap-3 rounded-t-3xl">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-cyan-300 shrink-0">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-sm sm:text-lg">
                      AI Peramalan Stok & Prediksi Tanggal Kritis
                    </h3>
                    <span className="px-2 py-0.5 rounded-md bg-cyan-400 text-slate-950 font-black text-[10px] tracking-wider uppercase">
                      Google Gemini 3.8 Flash
                    </span>
                  </div>
                  <p className="text-xs text-sky-200 mt-0.5">
                    Memprediksi tanggal persis stok mencapai batas minimum dan habis total berdasarkan pola historis penjualan & musiman.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleGenerateForecast()}
                  disabled={isForecasting}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
                  title="Segarkan data prediksi AI"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-cyan-300 ${isForecasting ? 'animate-spin' : ''}`} />
                  <span className="hidden sm:inline">Perbarui Prediksi</span>
                </button>
                <button
                  onClick={() => setIsForecastModalOpen(false)}
                  className="p-1.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              
              {/* Loading State */}
              {isForecasting && !forecastData && (
                <div className="py-16 text-center space-y-4">
                  <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-cyan-400 via-sky-500 to-blue-600 flex items-center justify-center text-white mx-auto animate-spin shadow-lg shadow-sky-500/25">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-slate-900 dark:text-white">
                      Gemini AI Sedang Menganalisis Pola Penjualan Historis...
                    </h4>
                    <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                      Menghitung sales velocity, tren musiman akhir pekan, dan memproyeksikan kurva penurunan stok 14 hari ke depan.
                    </p>
                  </div>
                </div>
              )}

              {/* Data Content */}
              {forecastData && (
                <>
                  {/* Summary Banner */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-sky-500/10 via-cyan-500/10 to-blue-500/10 border border-sky-400/30 flex items-start gap-3">
                    <Bot className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-slate-900 dark:text-white">
                        Ringkasan Intelijen Pasokan Gudang
                      </p>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {forecastData.summary}
                      </p>
                    </div>
                  </div>

                  {/* Product Selector Chips */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-sky-500" />
                        Pilih Produk untuk Melihat Proyeksi Tren:
                      </label>
                      <span className="text-[11px] text-slate-400">
                        {forecastData.recommendations?.length || 0} barang teranalisis
                      </span>
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
                      {(forecastData.recommendations || []).map((rec: any) => {
                        const isSelected = (selectedForecastProductId === rec.productId) || 
                          (!selectedForecastProductId && forecastData.recommendations[0]?.productId === rec.productId);
                        const isKritis = rec.urgency === 'KRITIS' || rec.urgency?.includes('Kritis');
                        const isRestock = rec.urgency === 'PERLU RESTOCK';

                        return (
                          <button
                            key={rec.productId}
                            onClick={() => setSelectedForecastProductId(rec.productId)}
                            className={`px-3.5 py-2 rounded-2xl text-xs font-bold shrink-0 transition-all flex items-center gap-2 cursor-pointer border ${
                              isSelected
                                ? 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white border-transparent shadow-md shadow-sky-500/25 scale-[1.02]'
                                : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-sky-400/60'
                            }`}
                          >
                            <span className="line-clamp-1 max-w-[140px]">{rec.title}</span>
                            <span className={`px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase ${
                              isKritis
                                ? 'bg-red-500 text-white'
                                : isRestock
                                ? 'bg-amber-500 text-slate-950'
                                : isSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                            }`}>
                              {rec.urgency}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Product Deep-Dive & Recharts Visualization */}
                  {(() => {
                    const activeRec = (forecastData.recommendations || []).find(
                      (r: any) => r.productId === selectedForecastProductId
                    ) || forecastData.recommendations?.[0];

                    if (!activeRec) return null;

                    const associatedProduct = products.find(p => p.id === activeRec.productId);

                    return (
                      <div className="space-y-5 p-5 rounded-3xl bg-slate-50 dark:bg-slate-900/50 border border-sky-100 dark:border-sky-950">
                        
                        {/* Title & Current Status Row */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white">
                                {activeRec.title}
                              </h4>
                              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
                                {activeRec.sku}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Stok Fisik Saat Ini: <strong className="text-slate-900 dark:text-white font-mono">{activeRec.currentStock} {activeRec.unit}</strong> · Ambang Batas Kritis: <strong className="text-amber-500 font-mono">{activeRec.threshold} {activeRec.unit}</strong>
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {associatedProduct && (
                              <button
                                onClick={() => handleOpenSupplierFinder(associatedProduct)}
                                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                              >
                                <Truck className="w-3.5 h-3.5" />
                                <span>Cari Supplier AI</span>
                              </button>
                            )}
                            <button
                              onClick={() => {
                                if (associatedProduct) {
                                  setSelectedInboundProduct(associatedProduct.id);
                                }
                                setIsInboundModalOpen(true);
                              }}
                              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                            >
                              <ArrowDownCircle className="w-3.5 h-3.5" />
                              <span>Input Pasokan</span>
                            </button>
                          </div>
                        </div>

                        {/* 4 Prediction KPI Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          
                          {/* 1. Prediksi Capai Batas Minimum */}
                          <div className="p-4 rounded-2xl bg-white dark:bg-[#0c182c] border border-amber-500/30 shadow-xs space-y-1">
                            <div className="flex items-center justify-between text-amber-500">
                              <span className="text-[11px] font-bold uppercase tracking-wider">
                                Prediksi Batas Kritis
                              </span>
                              <Calendar className="w-4 h-4" />
                            </div>
                            <div className="text-lg font-black text-amber-600 dark:text-amber-400 font-mono">
                              {activeRec.predictedLowStockDate}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {activeRec.daysUntilLowStock === 0 
                                ? '⚠️ Sudah di bawah batas minimum!' 
                                : `Estimasi ${activeRec.daysUntilLowStock} hari lagi (Ambang: ${activeRec.threshold} ${activeRec.unit})`}
                            </p>
                          </div>

                          {/* 2. Prediksi Habis Total */}
                          <div className="p-4 rounded-2xl bg-white dark:bg-[#0c182c] border border-red-500/30 shadow-xs space-y-1">
                            <div className="flex items-center justify-between text-red-500">
                              <span className="text-[11px] font-bold uppercase tracking-wider">
                                Prediksi Stok Habis (0)
                              </span>
                              <AlertCircle className="w-4 h-4" />
                            </div>
                            <div className="text-lg font-black text-red-600 dark:text-red-400 font-mono">
                              {activeRec.predictedStockoutDate}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {activeRec.daysUntilStockout === 0 
                                ? '⚠️ Stok fisik saat ini sudah habis' 
                                : `Estimasi ${activeRec.daysUntilStockout} hari lagi sampai nol`}
                            </p>
                          </div>

                          {/* 3. Laju Penjualan Historis */}
                          <div className="p-4 rounded-2xl bg-white dark:bg-[#0c182c] border border-sky-400/30 shadow-xs space-y-1">
                            <div className="flex items-center justify-between text-sky-500">
                              <span className="text-[11px] font-bold uppercase tracking-wider">
                                Laju Konsumsi (Burn Rate)
                              </span>
                              <Zap className="w-4 h-4" />
                            </div>
                            <div className="text-lg font-black text-sky-600 dark:text-sky-400 font-mono">
                              {activeRec.dailyBurnRateLabel || `${activeRec.dailyBurnRate} ${activeRec.unit}/hari`}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Memperhitungkan lonjakan akhir pekan & perputaran 30 hari
                            </p>
                          </div>

                          {/* 4. Rekomendasi Reorder */}
                          <div className="p-4 rounded-2xl bg-white dark:bg-[#0c182c] border border-emerald-500/30 shadow-xs space-y-1">
                            <div className="flex items-center justify-between text-emerald-500">
                              <span className="text-[11px] font-bold uppercase tracking-wider">
                                Rekomendasi Reorder
                              </span>
                              <Truck className="w-4 h-4" />
                            </div>
                            <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">
                              +{activeRec.recommendedReorderQty} {activeRec.unit}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Batas order supplier: <strong className="text-slate-700 dark:text-slate-200">{activeRec.recommendedOrderDeadline || 'Segera'}</strong>
                            </p>
                          </div>

                        </div>

                        {/* RECHARTS TREND LINE CHART */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c182c] border border-slate-200 dark:border-slate-800 space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div>
                              <h5 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                                <TrendingDown className="w-4 h-4 text-cyan-500" />
                                Kurva Proyeksi Sisa Stok Harian (14 Hari ke Depan)
                              </h5>
                              <p className="text-[11px] text-slate-400">
                                Grafik tren prediksi interaktif Recharts memperlihatkan tanggal proyeksi stok menyentuh batas minimum ({activeRec.threshold} {activeRec.unit})
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-slate-500">
                              <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-full bg-sky-500"></span>
                                <span>Proyeksi Stok</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="w-3 h-0.5 bg-amber-500 border-b border-dashed border-amber-500"></span>
                                <span className="text-amber-500">Batas Kritis ({activeRec.threshold})</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="w-3 h-0.5 bg-red-500 border-b border-dashed border-red-500"></span>
                                <span className="text-red-500">Habis (0)</span>
                              </div>
                            </div>
                          </div>

                          <div className="h-[280px] w-full pt-2">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={activeRec.timeline || []} margin={{ top: 15, right: 20, left: -10, bottom: 5 }}>
                                <defs>
                                  <linearGradient id="forecastStockGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.55}/>
                                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02}/>
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                                <XAxis 
                                  dataKey="date" 
                                  tick={{ fill: '#94a3b8', fontSize: 11 }} 
                                  tickLine={false}
                                />
                                <YAxis 
                                  tick={{ fill: '#94a3b8', fontSize: 11 }} 
                                  tickLine={false}
                                  domain={[0, 'auto']}
                                />
                                <Tooltip
                                  content={({ active, payload }) => {
                                    if (active && payload && payload.length) {
                                      const dataPoint = payload[0].payload;
                                      return (
                                        <div className="bg-slate-900/95 border border-sky-400/40 p-3 rounded-2xl shadow-xl text-xs backdrop-blur-md text-white min-w-[210px] space-y-1.5">
                                          <div className="flex items-center justify-between pb-1 border-b border-slate-700/60">
                                            <span className="font-bold text-sky-300">
                                              {dataPoint.dayLabel} ({dataPoint.fullDate || dataPoint.date})
                                            </span>
                                            {dataPoint.isOutOfStock ? (
                                              <span className="px-1.5 py-0.5 rounded bg-red-500 text-white text-[9px] font-black">HABIS</span>
                                            ) : dataPoint.isLowStock ? (
                                              <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[9px] font-black">DI BAWAH BATAS</span>
                                            ) : (
                                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[9px] font-bold">AMAN</span>
                                            )}
                                          </div>
                                          <div className="flex justify-between items-center text-slate-300">
                                            <span>Proyeksi Sisa Stok:</span>
                                            <span className="font-black text-cyan-400 text-sm font-mono">
                                              {dataPoint.projectedStock} {activeRec.unit}
                                            </span>
                                          </div>
                                          <div className="flex justify-between items-center text-slate-400 text-[11px]">
                                            <span>Batas Minimum Kritis:</span>
                                            <span className="font-mono text-amber-400 font-bold">{activeRec.threshold} {activeRec.unit}</span>
                                          </div>
                                        </div>
                                      );
                                    }
                                    return null;
                                  }}
                                />
                                <ReferenceLine 
                                  y={activeRec.threshold} 
                                  stroke="#f59e0b" 
                                  strokeDasharray="4 4" 
                                  strokeWidth={2}
                                  label={{ 
                                    value: `Batas Kritis (${activeRec.threshold})`, 
                                    fill: '#f59e0b', 
                                    fontSize: 11,
                                    position: 'insideTopRight'
                                  }} 
                                />
                                <ReferenceLine 
                                  y={0} 
                                  stroke="#ef4444" 
                                  strokeDasharray="3 3"
                                  strokeWidth={1.5}
                                  label={{ 
                                    value: 'Stok Kosong (0)', 
                                    fill: '#ef4444', 
                                    fontSize: 10,
                                    position: 'insideBottomRight'
                                  }} 
                                />
                                <Area 
                                  type="monotone" 
                                  dataKey="projectedStock" 
                                  name="Proyeksi Stok" 
                                  stroke="#38bdf8" 
                                  strokeWidth={3} 
                                  fillOpacity={1} 
                                  fill="url(#forecastStockGrad)" 
                                  dot={{ r: 3.5, fill: '#38bdf8' }}
                                  activeDot={{ r: 6, fill: '#0284c7', stroke: '#fff', strokeWidth: 2 }}
                                />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                        </div>

                        {/* AI Reasoning / Strategic Note */}
                        <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 flex items-start gap-3">
                          <Lightbulb className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                          <div className="space-y-1 text-xs">
                            <span className="font-bold text-slate-900 dark:text-white">
                              Analisis Pola & Rekomendasi Rantai Pasok Gemini
                            </span>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                              {activeRec.reasoning}
                            </p>
                          </div>
                        </div>

                      </div>
                    );
                  })()}

                  {/* All Products Depletion Table */}
                  <div className="space-y-2 pt-2">
                    <h5 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Tabel Lengkap Peramalan & Prediksi Tanggal Seluruh Barang
                    </h5>

                    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-800">
                          <tr>
                            <th className="p-3 pl-4">Barang & SKU</th>
                            <th className="p-3 text-center">Stok Fisik</th>
                            <th className="p-3 text-center">Laju / Hari</th>
                            <th className="p-3 text-center">Prediksi Capai Batas Minimum</th>
                            <th className="p-3 text-center">Prediksi Stok Habis</th>
                            <th className="p-3 text-center">Saran Reorder</th>
                            <th className="p-3 text-center">Status</th>
                            <th className="p-3 pr-4 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                          {(forecastData.recommendations || []).map((rec: any) => {
                            const isSelected = selectedForecastProductId === rec.productId;
                            const isKritis = rec.urgency === 'KRITIS' || rec.urgency?.includes('Kritis');
                            const isRestock = rec.urgency === 'PERLU RESTOCK';

                            return (
                              <tr 
                                key={rec.productId}
                                className={`hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors ${
                                  isSelected ? 'bg-sky-50/60 dark:bg-sky-950/30' : ''
                                }`}
                              >
                                <td className="p-3 pl-4">
                                  <div className="font-semibold text-slate-900 dark:text-white line-clamp-1 max-w-xs">
                                    {rec.title}
                                  </div>
                                  <div className="font-mono text-[10px] text-slate-400">
                                    {rec.sku} · Ambang: {rec.threshold} {rec.unit}
                                  </div>
                                </td>

                                <td className="p-3 text-center font-mono font-bold text-slate-900 dark:text-white">
                                  {rec.currentStock} {rec.unit}
                                </td>

                                <td className="p-3 text-center font-mono text-slate-600 dark:text-slate-400">
                                  {rec.dailyBurnRateLabel || `${rec.dailyBurnRate} /hr`}
                                </td>

                                <td className="p-3 text-center">
                                  <span className={`px-2 py-0.5 rounded-md font-mono font-bold text-[11px] ${
                                    rec.daysUntilLowStock === 0
                                      ? 'bg-red-500/15 text-red-600 border border-red-500/30'
                                      : rec.daysUntilLowStock <= 5
                                      ? 'bg-amber-500/15 text-amber-600 border border-amber-500/30'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}>
                                    {rec.predictedLowStockDate}
                                  </span>
                                </td>

                                <td className="p-3 text-center font-mono text-slate-600 dark:text-slate-400">
                                  {rec.predictedStockoutDate}
                                </td>

                                <td className="p-3 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                  +{rec.recommendedReorderQty} {rec.unit}
                                </td>

                                <td className="p-3 text-center">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                    isKritis
                                      ? 'bg-red-500 text-white'
                                      : isRestock
                                      ? 'bg-amber-500 text-slate-950'
                                      : 'bg-emerald-500/15 text-emerald-600'
                                  }`}>
                                    {rec.urgency}
                                  </span>
                                </td>

                                <td className="p-3 pr-4 text-right">
                                  <button
                                    onClick={() => setSelectedForecastProductId(rec.productId)}
                                    className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-500 hover:text-white dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 font-bold text-[11px] transition-colors cursor-pointer"
                                  >
                                    Lihat Grafik
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </>
              )}

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-100/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-b-3xl text-xs">
              <span className="text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cyan-500 shrink-0" />
                <span>Data diselaraskan secara realtime dengan riwayat mutasi & order Toko Galas</span>
              </span>
              <button
                onClick={() => setIsForecastModalOpen(false)}
                className="self-end sm:self-auto px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer shrink-0"
              >
                Tutup Jendela
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 6: AI SUPPLIER & LOCAL VENDOR FINDER */}
      {isSupplierModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#0a1628] rounded-3xl max-w-xl w-full p-6 border border-emerald-500/30 shadow-2xl space-y-4 text-slate-900 dark:text-white max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-emerald-500 text-white">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    Pencari Vendor & Supplier Lokal AI
                  </h3>
                  <p className="text-xs text-slate-400">
                    Rekomendasi distributor terverifikasi untuk restock efisien
                  </p>
                </div>
              </div>
              <button
                onClick={() => { setIsSupplierModalOpen(false); setSelectedSupplierProduct(null); }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedSupplierProduct && (
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Target Barang Restock</span>
                  <p className="font-bold text-slate-900 dark:text-white text-sm">{selectedSupplierProduct.title}</p>
                  <p className="text-slate-500 font-mono text-[11px]">{selectedSupplierProduct.sku} · Stok: {selectedSupplierProduct.stock} {selectedSupplierProduct.unit}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-400">Harga Retail</span>
                  <p className="font-bold text-sky-600 dark:text-sky-400 font-mono">Rp {selectedSupplierProduct.price.toLocaleString('id-ID')}</p>
                </div>
              </div>
            )}

            {isFindingSupplier ? (
              <div className="py-10 text-center space-y-3">
                <RefreshCw className="w-10 h-10 text-emerald-500 animate-spin mx-auto" />
                <p className="text-xs text-slate-500">
                  Gemini AI sedang memindai direktori vendor distributor logistik terdekat...
                </p>
              </div>
            ) : supplierData?.suppliers ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Ditemukan <strong className="text-slate-900 dark:text-white">{supplierData.suppliers.length} supplier terpercaya</strong> dengan penawaran harga grosir terbaik:
                </p>

                <div className="space-y-2.5">
                  {supplierData.suppliers.map((s: any, idx: number) => (
                    <div 
                      key={idx}
                      className="p-4 rounded-2xl bg-white dark:bg-[#0c182c] border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 transition-all space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white">{s.name}</h4>
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/10 text-amber-500 font-bold flex items-center gap-0.5">
                              ★ {s.rating || 4.8}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3 text-emerald-500" />
                            {s.location} · {s.distance || '3-8 km'}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400">Estimasi Grosir</span>
                          <p className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400 font-mono">
                            {typeof s.estimatedPrice === 'number' ? `Rp ${s.estimatedPrice.toLocaleString('id-ID')}` : s.estimatedPrice}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl text-slate-500">
                        <div>Min. Pemesanan (MOQ): <strong className="text-slate-800 dark:text-slate-200">{s.minimumOrder || '20 unit'}</strong></div>
                        <div>Lead Time: <strong className="text-slate-800 dark:text-slate-200">{s.leadTime || '1-2 Hari Kerja'}</strong></div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                          <Phone className="w-3 h-3 text-sky-500" />
                          {s.phone || '+62 812-3456-7890'}
                        </span>
                        <button
                          onClick={() => {
                            if (selectedSupplierProduct) {
                              setSelectedInboundProduct(selectedSupplierProduct.id);
                              setSupplierName(s.name);
                            }
                            setIsSupplierModalOpen(false);
                            setIsInboundModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <span>Pesan dari Supplier Ini</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-slate-400">
                Pilih barang untuk melihat vendor yang direkomendasikan.
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => { setIsSupplierModalOpen(false); setSelectedSupplierProduct(null); }}
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold cursor-pointer"
              >
                Tutup
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 7: INVENTORY BULK UPLOAD (PASTE CSV / TEXT) */}
      {isBulkModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#0a1628] rounded-3xl max-w-3xl w-full p-5 sm:p-6 border border-cyan-500/30 shadow-2xl space-y-4 text-slate-900 dark:text-white max-h-[92vh] overflow-y-auto">
            
            {/* Header Modal */}
            <div className="flex items-center justify-between pb-3.5 border-b border-sky-100 dark:border-sky-950">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white font-display">
                      Pembaruan Stok Massal (Inventory Bulk Upload)
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 font-mono font-bold text-[10px]">
                      CSV / Teks
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Perbarui banyak stok barang sekaligus dengan menempelkan teks format CSV tanpa perlu input satu per satu.
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsBulkModalOpen(false);
                  setBulkSummary(null);
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mode Operasi: Ganti Stok vs Tambah ke Stok */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setBulkMode('set')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                  bulkMode === 'set'
                    ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-500 dark:border-sky-400 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:bg-slate-100/50'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-sky-500" />
                    <span>Ganti Total Stok (Set Value)</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Stok barang akan diubah langsung menjadi angka di CSV
                  </p>
                </div>
                {bulkMode === 'set' && <Check className="w-4 h-4 text-sky-500" />}
              </button>

              <button
                type="button"
                onClick={() => setBulkMode('add')}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                  bulkMode === 'add'
                    ? 'bg-cyan-50 dark:bg-cyan-950/60 border-cyan-500 dark:border-cyan-400 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:bg-slate-100/50'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-500" />
                    <span>Tambah Pasokan (Append / Restock)</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Jumlah di CSV akan ditambahkan ke stok yang sudah ada
                  </p>
                </div>
                {bulkMode === 'add' && <Check className="w-4 h-4 text-cyan-500" />}
              </button>
            </div>

            {/* Quick Helper Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 text-[11px] font-medium">
                Format yang didukung: <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-mono text-cyan-600 dark:text-cyan-400 font-bold">SKU, Jumlah</code> atau dipisahkan titik-koma <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-mono">;</code> / tab
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadSampleFromCatalog}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Muat Sampel SKU Toko</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopySampleCsv}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {bulkCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-sky-500" />}
                  <span>{bulkCopied ? 'Tersalin!' : 'Salin Contoh CSV'}</span>
                </button>
                {bulkCsvText && (
                  <button
                    type="button"
                    onClick={() => { setBulkCsvText(''); setBulkSummary(null); }}
                    className="px-2 py-1 text-[11px] text-red-500 hover:underline cursor-pointer"
                  >
                    Hapus Teks
                  </button>
                )}
              </div>
            </div>

            {/* Area Paste CSV Text */}
            <div className="relative">
              <textarea
                rows={6}
                value={bulkCsvText}
                onChange={(e) => { setBulkCsvText(e.target.value); setBulkSummary(null); }}
                placeholder={`Tempel baris CSV di sini...\nContoh:\nSEM-BERAS-01, 50\nATK-PULP-01, 120\nMIN-TEHB-01, 75\nLIS-LAMPU-01, 40`}
                className="w-full p-3.5 bg-slate-50 dark:bg-[#071329] border border-sky-200 dark:border-sky-900 rounded-2xl text-slate-900 dark:text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500 leading-relaxed shadow-inner"
              />
            </div>

            {/* Success Summary Alert */}
            {bulkSummary && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center justify-between animate-in fade-in">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>
                    Berhasil memperbarui {bulkSummary.updated} produk inventaris gudang secara massal!
                  </span>
                </div>
                <span className="font-mono text-[10px] bg-emerald-500/20 px-2 py-0.5 rounded-full font-extrabold">
                  {bulkMode === 'set' ? 'Nilai Diatur' : 'Pasokan Ditambahkan'}
                </span>
              </div>
            )}

            {/* Live Parsing Preview & Statistics */}
            {parsedBulkRows.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      Hasil Pemeriksaan Data:
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-mono">
                      {parsedBulkRows.length} Baris
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-[11px] font-mono">
                      ✓ {validBulkItems.length} Valid
                    </span>
                    {parsedBulkRows.length - validBulkItems.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-600 dark:text-red-400 font-bold text-[11px] font-mono">
                        ✕ {parsedBulkRows.length - validBulkItems.length} Bermasalah
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400">
                    Menampilkan pratinjau maksimal 8 baris
                  </span>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <tr>
                        <th className="p-2 pl-3">Baris</th>
                        <th className="p-2">SKU / ID</th>
                        <th className="p-2">Nama Barang Terdeteksi</th>
                        <th className="p-2 text-center">Stok Sekarang</th>
                        <th className="p-2 text-center">Nilai CSV</th>
                        <th className="p-2 text-center">Stok Akhir</th>
                        <th className="p-2 pr-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                      {parsedBulkRows.slice(0, 10).map((row) => (
                        <tr key={row.rowNumber} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/40">
                          <td className="p-2 pl-3 font-mono text-slate-400">#{row.rowNumber}</td>
                          <td className="p-2 font-mono font-bold text-slate-800 dark:text-slate-200">{row.identifier}</td>
                          <td className="p-2 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                            {row.product ? row.product.title : <span className="text-red-400 italic">Tidak ditemukan</span>}
                          </td>
                          <td className="p-2 text-center font-mono text-slate-500">
                            {row.product ? `${row.product.stock} ${row.product.unit}` : '-'}
                          </td>
                          <td className="p-2 text-center font-mono font-bold text-cyan-600 dark:text-cyan-400">
                            {row.status !== 'invalid_number' ? row.stockInput : <span className="text-red-500">NaN</span>}
                          </td>
                          <td className="p-2 text-center font-mono font-bold">
                            {row.product && row.status === 'valid' ? (
                              <span className="text-emerald-600 dark:text-emerald-400">
                                {row.projectedStock} {row.product.unit}
                              </span>
                            ) : '-'}
                          </td>
                          <td className="p-2 pr-3 text-right">
                            {row.status === 'valid' ? (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">
                                Siap Update
                              </span>
                            ) : row.status === 'not_found' ? (
                              <span className="px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 font-bold text-[10px]">
                                SKU Tak Ada
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 font-bold text-[10px]">
                                Angka Salah
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Footer Modal Action Buttons */}
            <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800/80">
              <button
                type="button"
                onClick={() => {
                  setIsBulkModalOpen(false);
                  setBulkSummary(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer"
              >
                Tutup
              </button>

              <button
                type="button"
                disabled={validBulkItems.length === 0}
                onClick={handleApplyBulkUpdate}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-slate-950 font-black text-xs shadow-md shadow-cyan-500/25 flex items-center gap-2 cursor-pointer transition-transform active:scale-98"
              >
                <UploadCloud className="w-4 h-4 text-slate-950" />
                <span>
                  {validBulkItems.length > 0
                    ? `Terapkan Pembaruan Massal (${validBulkItems.length} Produk)`
                    : 'Tempel CSV Valid untuk Mulai'}
                </span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
