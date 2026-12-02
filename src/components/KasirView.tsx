import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  CheckCircle2, 
  Receipt, 
  QrCode, 
  Banknote, 
  Printer, 
  Clock, 
  ArrowRight,
  ShoppingBag,
  RotateCcw,
  Sparkles,
  Store,
  DollarSign,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product, CartItem, Order } from '../types';

export const KasirView: React.FC = () => {
  const { 
    products, 
    orders, 
    recordCashierTransaction, 
    currentUser,
    switchUserRole,
    setCurrentView 
  } = useStore();

  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('semua');
  const [cashierItems, setCashierItems] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState('Pelanggan Kasir');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris' | 'transfer'>('cash');
  const [cashGiven, setCashGiven] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [filterTodayTab, setFilterTodayTab] = useState<'pos' | 'history'>('pos');
  const [cashierError, setCashierError] = useState<string | null>(null);

  // Pagination state for cashier items
  const [cashierPage, setCashierPage] = useState(1);
  const cashierItemsPerPage = 6;

  // Filter items for cashier grid
  const filteredProducts = products.filter(p => {
    if (selectedCat !== 'semua' && p.category !== selectedCat) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    }
    return true;
  });

  useEffect(() => {
    setCashierPage(1);
  }, [selectedCat, search]);

  const cashierTotalPages = Math.ceil(filteredProducts.length / cashierItemsPerPage) || 1;
  const paginatedCashierProducts = filteredProducts.slice(
    (cashierPage - 1) * cashierItemsPerPage,
    cashierPage * cashierItemsPerPage
  );

  const subtotal = cashierItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const change = Math.max(0, cashGiven - subtotal);

  const handleAddItem = (prod: Product) => {
    if (prod.stock <= 0) return;
    setCashierItems(prev => {
      const existing = prev.find(i => i.product.id === prod.id);
      if (existing) {
        if (existing.quantity >= prod.stock) return prev;
        return prev.map(i => i.product.id === prod.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { product: prod, quantity: 1 }];
    });
  };

  const handleUpdateQty = (prodId: string, delta: number) => {
    setCashierItems(prev => {
      return prev
        .map(i => {
          if (i.product.id === prodId) {
            const nextQty = i.quantity + delta;
            return nextQty > 0 ? { ...i, quantity: Math.min(i.product.stock, nextQty) } : null;
          }
          return i;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveItem = (prodId: string) => {
    setCashierItems(prev => prev.filter(i => i.product.id !== prodId));
  };

  const handleClear = () => {
    setCashierItems([]);
    setCashGiven(0);
    setCustomerName('Pelanggan Kasir');
  };

  const handleCompleteTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (cashierItems.length === 0) {
      setCashierError('Keranjang kasir masih kosong. Silakan tambahkan barang belanjaan.');
      return;
    }
    if (paymentMethod === 'cash' && cashGiven < subtotal) {
      setCashierError(`Uang tunai yang diberikan (Rp ${cashGiven.toLocaleString('id-ID')}) kurang dari total belanja (Rp ${subtotal.toLocaleString('id-ID')})`);
      return;
    }

    setCashierError(null);
    setIsProcessing(true);
    setTimeout(() => {
      const newOrder = recordCashierTransaction({
        items: cashierItems,
        total: subtotal,
        paymentMethod,
        customerName: customerName.trim() || 'Pelanggan Kasir',
        cashGiven: paymentMethod === 'cash' ? cashGiven : undefined,
        change: paymentMethod === 'cash' ? change : undefined
      });

      setReceiptOrder(newOrder);
      setShowReceiptModal(true);
      setIsProcessing(false);
      handleClear();
    }, 600);
  };

  // Cashier transactions today
  const todayPosOrders = orders.filter(o => 
    o.orderNumber.startsWith('KSR-') || 
    o.shippingAddress.street.includes('Meja Kasir') ||
    o.userId === 'pos-cashier'
  );
  const totalPosRevenueToday = todayPosOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  // Pagination for cashier transaction history table
  const [cashierHistoryPage, setCashierHistoryPage] = useState(1);
  const cashierHistoryPerPage = 5;
  const cashierHistoryTotalPages = Math.ceil(todayPosOrders.length / cashierHistoryPerPage) || 1;
  const paginatedTodayPosOrders = todayPosOrders.slice(
    (cashierHistoryPage - 1) * cashierHistoryPerPage,
    cashierHistoryPage * cashierHistoryPerPage
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-in fade-in duration-300">
      
      {/* Kasir Top Banner */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#060e1f] via-[#0c2246] to-[#0284c7] text-white border border-sky-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center font-bold text-sky-300 border border-white/20 shrink-0">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg text-white font-display">
                POS Kasir Toko Galas
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950 font-bold text-[10px]">
                Kasir Online
              </span>
            </div>
            <p className="text-xs text-sky-200/90 mt-0.5">
              Operator: <strong className="text-white">{currentUser.name}</strong> · Terminal POS Gerai 01 · Transaksi Masuk Real-Time
            </p>
          </div>
        </div>

        {/* Quick Tabs & Switch */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => setCurrentView('store')}
            className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer border border-white/15"
            title="Kembali ke Etalase Katalog Belanja Toko Galas"
          >
            <Store className="w-3.5 h-3.5 text-sky-300" />
            <span>Ke Toko</span>
          </button>
          <button
            onClick={() => setFilterTodayTab('pos')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterTodayTab === 'pos'
                ? 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 shadow-md font-extrabold'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Terminal Kasir (Input Transaksi)
          </button>
          <button
            onClick={() => setFilterTodayTab('history')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterTodayTab === 'history'
                ? 'bg-gradient-to-r from-sky-400 to-cyan-300 text-slate-950 shadow-md font-extrabold'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            Riwayat Struk Hari Ini ({todayPosOrders.length})
          </button>
        </div>
      </div>

      {filterTodayTab === 'pos' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Kolom Kiri: Katalog & Pencarian Barang (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* Search & Categories Bar */}
            <div className="bg-white dark:bg-[#0a1628] p-4 rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-sky-500 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Ketik nama barang atau kode SKU (misal: minyak, buku, stop kontak)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-900/80 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px]">
                {[
                  { id: 'semua', label: 'Semua Barang' },
                  { id: 'alat-tulis', label: '✏️ Alat Tulis' },
                  { id: 'sembako', label: '🌾 Sembako' },
                  { id: 'listrik', label: '⚡ Listrik' },
                  { id: 'snack', label: '🍿 Jajan' },
                  { id: 'minuman', label: '🥤 Minuman' },
                  { id: 'perawatan', label: '🧼 Perawatan' }
                ].map(c => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCat(c.id)}
                    className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      selectedCat === c.id
                        ? 'bg-sky-500 text-white shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Products Quick Click Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 min-h-[380px]">
              {paginatedCashierProducts.length === 0 ? (
                <div className="col-span-full py-16 text-center text-slate-400 text-xs bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 p-6">
                  <ShoppingBag className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                  <p className="font-semibold text-slate-700 dark:text-slate-300">Barang tidak ditemukan</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Ubah kata kunci pencarian atau kategori.</p>
                </div>
              ) : (
                paginatedCashierProducts.map(prod => {
                  const isOut = prod.stock <= 0;
                  return (
                    <div
                      key={prod.id}
                      onClick={() => !isOut && handleAddItem(prod)}
                      className={`p-3 bg-white dark:bg-[#0a1628] rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                        isOut
                          ? 'opacity-40 border-slate-200 dark:border-slate-800 cursor-not-allowed'
                          : 'border-sky-100 dark:border-sky-900/60 hover:border-sky-400 hover:shadow-md'
                      }`}
                    >
                      <div>
                        <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-2 relative">
                          <img 
                            src={prod.image} 
                            alt={prod.title} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          <span className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold font-mono ${
                            prod.stock <= 5 ? 'bg-amber-500 text-slate-950' : 'bg-slate-900/70 text-white'
                          }`}>
                            Stok: {prod.stock}
                          </span>
                        </div>
                        <h4 className="font-semibold text-xs text-slate-900 dark:text-white line-clamp-2">
                          {prod.title}
                        </h4>
                      </div>

                      <div className="mt-2 pt-2 border-t border-sky-100 dark:border-sky-950/70 flex items-center justify-between">
                        <span className="font-bold text-xs text-sky-600 dark:text-sky-400 font-mono">
                          Rp {prod.price.toLocaleString('id-ID')}
                        </span>
                        <button 
                          disabled={isOut}
                          className="w-6 h-6 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold hover:bg-sky-500 hover:text-white transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Pagination Controls for Kasir Terminal */}
            {cashierTotalPages > 1 && (
              <div className="p-3 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[11px] text-slate-400 font-mono">
                  Hal <strong className="text-slate-800 dark:text-white">{cashierPage}</strong> dari {cashierTotalPages} ({filteredProducts.length} barang)
                </span>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => setCashierPage(prev => Math.max(1, prev - 1))}
                    disabled={cashierPage === 1}
                    className="p-1.5 rounded-xl border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    title="Halaman Sebelumnya"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex flex-wrap items-center gap-1">
                    {Array.from({ length: cashierTotalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCashierPage(page)}
                        className={`w-7 h-7 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                          page === cashierPage
                            ? 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setCashierPage(prev => Math.min(cashierTotalPages, prev + 1))}
                    disabled={cashierPage === cashierTotalPages}
                    className="p-1.5 rounded-xl border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    title="Halaman Selanjutnya"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Keranjang Transaksi Kasir (5 cols) */}
          <div className="lg:col-span-5 bg-white dark:bg-[#0a1628] rounded-3xl border border-sky-100 dark:border-sky-900/60 shadow-lg p-4 sm:p-5 space-y-4 lg:sticky lg:top-20">
            
            <div className="flex items-center justify-between pb-3 border-b border-sky-100 dark:border-sky-950/70">
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-sky-500" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Struk Transaksi Pembelian
                </h3>
              </div>
              {cashierItems.length > 0 && (
                <button
                  onClick={handleClear}
                  className="text-xs text-red-500 hover:text-red-700 font-semibold cursor-pointer"
                >
                  Reset Struk
                </button>
              )}
            </div>

            {/* Nama Pelanggan */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Nama Pembeli / No. Antrean
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Pak Joko / Meja 02"
                className="w-full px-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900/80 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-medium"
              />
            </div>

            {/* Daftar Barang Belanja */}
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1 divide-y divide-slate-100 dark:divide-slate-800/80">
              {cashierItems.length === 0 ? (
                <div className="py-10 text-center text-slate-400 text-xs">
                  <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  Belum ada barang dipilih.<br />Klik barang di katalog sebelah kiri untuk menambahkan.
                </div>
              ) : (
                cashierItems.map(item => (
                  <div key={item.product.id} className="pt-2 first:pt-0 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">
                        {item.product.title}
                      </p>
                      <span className="font-mono text-[11px] text-slate-400">
                        Rp {item.product.price.toLocaleString('id-ID')} x {item.quantity}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleUpdateQty(item.product.id, -1)}
                        className="w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold flex items-center justify-center cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-6 text-center font-mono font-bold">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQty(item.product.id, 1)}
                        className="w-6 h-6 rounded bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold flex items-center justify-center cursor-pointer"
                      >
                        +
                      </button>
                      <button
                        onClick={() => handleRemoveItem(item.product.id)}
                        className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Total Perhitungan */}
            <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-sky-100 dark:border-sky-900/60 space-y-2 text-xs">
              <div className="flex justify-between font-bold text-sm text-slate-900 dark:text-white">
                <span>Total Bayar:</span>
                <span className="font-mono text-sky-600 dark:text-sky-400 text-base">
                  Rp {subtotal.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {/* Pilihan Metode Pembayaran Kasir */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                Metode Pembayaran
              </label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`py-2 px-2 rounded-xl border font-bold flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    paymentMethod === 'cash'
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  <span>Tunai / Cash</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('qris');
                    setCashGiven(subtotal);
                  }}
                  className={`py-2 px-2 rounded-xl border font-bold flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    paymentMethod === 'qris'
                      ? 'border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-400 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>QRIS Kasir</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('transfer');
                    setCashGiven(subtotal);
                  }}
                  className={`py-2 px-2 rounded-xl border font-bold flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    paymentMethod === 'transfer'
                      ? 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Transfer Bank</span>
                </button>
              </div>
            </div>

            {/* Input Nominal Tunai jika Bayar Cash */}
            {paymentMethod === 'cash' && (
              <div className="space-y-2 pt-2 border-t border-sky-100 dark:border-sky-950/70 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">
                    Uang Tunai Diterima:
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="font-mono text-slate-400">Rp</span>
                    <input
                      type="number"
                      value={cashGiven || ''}
                      onChange={(e) => setCashGiven(Number(e.target.value))}
                      placeholder="0"
                      className="w-28 px-2 py-1 text-right font-mono font-bold text-xs bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-lg text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Preset Tombol Cepat Uang Pas */}
                <div className="flex flex-wrap gap-1.5 pt-1 text-[10px]">
                  <button
                    type="button"
                    onClick={() => setCashGiven(subtotal)}
                    className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 font-mono hover:bg-sky-100 dark:hover:bg-sky-950 cursor-pointer"
                  >
                    Uang Pas (Rp {subtotal.toLocaleString('id-ID')})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCashGiven(50000)}
                    className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 font-mono hover:bg-sky-100 dark:hover:bg-sky-950 cursor-pointer"
                  >
                    50.000
                  </button>
                  <button
                    type="button"
                    onClick={() => setCashGiven(100000)}
                    className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 font-mono hover:bg-sky-100 dark:hover:bg-sky-950 cursor-pointer"
                  >
                    100.000
                  </button>
                </div>

                {/* Kembalian */}
                <div className="flex items-center justify-between pt-1 font-bold text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Uang Kembalian:</span>
                  <span className={`font-mono text-sm ${cashGiven >= subtotal ? 'text-emerald-600' : 'text-red-500'}`}>
                    Rp {change.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            )}

            {/* Pesan Kesalahan Validasi Kasir */}
            {cashierError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-medium">
                {cashierError}
              </div>
            )}

            {/* Tombol Proses Struk Transaksi */}
            <button
              onClick={handleCompleteTransaction}
              disabled={cashierItems.length === 0 || isProcessing}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-600 hover:from-emerald-400 hover:to-sky-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-transform active:scale-98 disabled:opacity-40 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isProcessing ? 'Memproses Transaksi...' : 'Selesaikan Transaksi & Cetak Struk'}</span>
            </button>

          </div>

        </div>
      ) : (
        /* Riwayat Transaksi Kasir Hari Ini */
        <div className="bg-white dark:bg-[#0a1628] rounded-3xl border border-sky-100 dark:border-sky-900/60 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-sky-100 dark:border-sky-950/70">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Rekap Transaksi Kasir Hari Ini
              </h3>
              <p className="text-xs text-slate-500">
                Total uang masuk di laci kasir hari ini: <strong className="text-sky-600 dark:text-sky-400 font-mono text-sm">Rp {totalPosRevenueToday.toLocaleString('id-ID')}</strong>
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold text-xs">
              {todayPosOrders.length} Struk Tercatat
            </span>
          </div>

          {todayPosOrders.length === 0 ? (
            <div className="py-16 text-center text-slate-400 text-xs">
              Belum ada transaksi kasir yang selesai hari ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-900/80 border-b border-sky-100 dark:border-sky-950 text-slate-500">
                  <tr>
                    <th className="p-3">No. Struk</th>
                    <th className="p-3">Waktu</th>
                    <th className="p-3">Nama Pembeli</th>
                    <th className="p-3">Item Barang</th>
                    <th className="p-3 text-right">Total Bayar</th>
                    <th className="p-3 text-center">Metode</th>
                    <th className="p-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedTodayPosOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                      <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">
                        #{ord.orderNumber}
                      </td>
                      <td className="p-3 text-slate-500">
                        {ord.createdAt}
                      </td>
                      <td className="p-3 font-medium text-slate-700 dark:text-slate-300">
                        {ord.customerName}
                      </td>
                      <td className="p-3 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                        {ord.items.map(it => `${it.product.title} (${it.quantity})`).join(', ')}
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-sky-600 dark:text-sky-400">
                        Rp {ord.totalAmount.toLocaleString('id-ID')}
                      </td>
                      <td className="p-3 text-center">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-mono text-[10px] font-bold">
                          {ord.paymentMethod.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => {
                            setReceiptOrder(ord);
                            setShowReceiptModal(true);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 font-semibold hover:bg-sky-500 hover:text-white transition-colors cursor-pointer"
                        >
                          Lihat Struk
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination Controls for Kasir History */}
              {cashierHistoryTotalPages > 1 && (
                <div className="p-3 border-t border-sky-100 dark:border-sky-950/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs bg-slate-50/50 dark:bg-slate-900/40">
                  <span className="text-[11px] text-slate-500 font-mono">
                    Halaman <strong className="text-slate-800 dark:text-white">{cashierHistoryPage}</strong> dari {cashierHistoryTotalPages} ({todayPosOrders.length} transaksi)
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      onClick={() => setCashierHistoryPage(prev => Math.max(1, prev - 1))}
                      disabled={cashierHistoryPage === 1}
                      className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex flex-wrap items-center gap-1">
                      {Array.from({ length: cashierHistoryTotalPages }, (_, i) => i + 1).map(page => (
                        <button
                          key={page}
                          onClick={() => setCashierHistoryPage(page)}
                          className={`w-6 h-6 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                            page === cashierHistoryPage
                              ? 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white shadow-xs'
                              : 'bg-white dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600'
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setCashierHistoryPage(prev => Math.min(cashierHistoryTotalPages, prev + 1))}
                      disabled={cashierHistoryPage === cashierHistoryTotalPages}
                      className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODAL STRUK KASIR THERMAL STYLE */}
      {showReceiptModal && receiptOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-sm w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl relative font-mono text-xs space-y-4">
            
            <div className="text-center border-b pb-3 border-dashed border-slate-300">
              <h2 className="font-extrabold text-base tracking-wider font-display">
                TOKOGALAS MART
              </h2>
              <p className="text-[10px] text-slate-500">
                Pusat Sembako, Alat Tulis & Listrik Warga
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Jl. Niaga Raya No. 18, Jakarta · 0812-3456-7890
              </p>
            </div>

            <div className="space-y-1 text-[11px] border-b pb-3 border-dashed border-slate-300">
              <div className="flex justify-between">
                <span>No. Struk:</span>
                <span className="font-bold">{receiptOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Waktu:</span>
                <span>{receiptOrder.createdAt}</span>
              </div>
              <div className="flex justify-between">
                <span>Kasir:</span>
                <span>{currentUser.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Pelanggan:</span>
                <span>{receiptOrder.customerName}</span>
              </div>
            </div>

            {/* Items list */}
            <div className="space-y-2 border-b pb-3 border-dashed border-slate-300 text-[11px]">
              {receiptOrder.items.map((it, idx) => (
                <div key={idx} className="space-y-0.5">
                  <div className="flex justify-between">
                    <span className="font-semibold truncate max-w-[200px]">{it.product.title}</span>
                    <span>Rp {(it.product.price * it.quantity).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="text-slate-500 text-[10px]">
                    {it.quantity} x Rp {it.product.price.toLocaleString('id-ID')}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-1 text-[11px]">
              <div className="flex justify-between font-bold text-sm">
                <span>TOTAL:</span>
                <span>Rp {receiptOrder.totalAmount.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Metode Bayar:</span>
                <span>{receiptOrder.paymentMethod.toUpperCase()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Status:</span>
                <span className="font-bold text-emerald-600">LUNAS</span>
              </div>
            </div>

            <div className="text-center pt-2 border-t border-dashed border-slate-300 text-[10px] text-slate-400 space-y-1">
              <p>Terima kasih telah berbelanja di Toko Galas!</p>
              <p>Barang yang sudah dibeli dapat ditukar jika cacat dengan membawa struk ini.</p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak Struk</span>
              </button>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 cursor-pointer"
              >
                Tutup
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
