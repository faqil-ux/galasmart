import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  StoreProvider, 
  useStore 
} from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { HeroSection } from './components/HeroSection';
import { FlashDealsSection } from './components/FlashDealsSection';
import { RecommendationsSection } from './components/RecommendationsSection';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { PaymentGatewayModal } from './components/PaymentGatewayModal';
import { OrderHistoryView } from './components/OrderHistoryView';
import { AdminDashboard } from './components/AdminDashboard';
import { KasirView } from './components/KasirView';
import { StaffGudangView } from './components/StaffGudangView';
import { OwnerView } from './components/OwnerView';
import { ReviewModal } from './components/ReviewModal';
import { EmailViewerModal } from './components/EmailViewerModal';
import { NotificationCenter } from './components/NotificationCenter';
import { SecurityModal } from './components/SecurityModal';
import { AuthModal } from './components/AuthModal';
import { LiveChatWidget } from './components/LiveChatWidget';
import { ProductComparisonModal } from './components/ProductComparisonModal';
import { ComparisonBar } from './components/ComparisonBar';
import { CategoryType } from './types';
import { 
  ShieldCheck, 
  Truck, 
  RefreshCw, 
  Headphones, 
  Filter, 
  ArrowUpDown, 
  ShoppingBag,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  LayoutDashboard
} from 'lucide-react';

const StoreContent: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    userRole,
    currentUser,
    products,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    activeProductDetail,
    setActiveProductDetail,
    setIsSecurityModalOpen
  } = useStore();

  const [isNotifCenterOpen, setIsNotifCenterOpen] = useState(false);

  // Filter products by category & search
  const filteredProducts = products.filter(p => {
    if (selectedCategory !== 'semua' && p.category !== selectedCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchDesc = p.description.toLowerCase().includes(q);
      const matchSku = p.sku.toLowerCase().includes(q);
      return matchTitle || matchDesc || matchSku;
    }
    return true;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'stock') return b.stock - a.stock;
    return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
  });

  // Pagination State for Catalog
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);

  // Auto-reset to page 1 whenever category, search, sort, or items-per-page changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, sortBy, itemsPerPage]);

  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, sortedProducts.length);
  const paginatedProducts = sortedProducts.slice(startIndex, endIndex);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    setCurrentPage(newPage);
    const catalogEl = document.getElementById('katalog-produk');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (currentPage > 3) {
        pages.push('...');
      }
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      if (currentPage < totalPages - 2) {
        pages.push('...');
      }
      pages.push(totalPages);
    }
    return pages;
  };

  const categories: { id: CategoryType; label: string }[] = [
    { id: 'semua', label: 'Semua Kategori' },
    { id: 'sembako', label: 'Minyak, Mie & Gula' },
    { id: 'listrik', label: 'Kabel, Stop Kontak & Charger' },
    { id: 'alat-tulis', label: 'Alat Tulis & Kantor' },
    { id: 'snack', label: 'Jajan & Camilan' },
    { id: 'minuman', label: 'Minuman Segar' },
    { id: 'perawatan', label: 'Sabun & Shampo' },
    { id: 'rumah-tangga', label: 'Alat Rumah Tangga' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors pb-16 md:pb-0">
      
      {/* Top Navbar */}
      <Navbar onOpenNotifications={() => setIsNotifCenterOpen(true)} />

      {/* Banner Khusus: Kembali ke Dashboard jika sedang melihat etalase belanja sebagai Pengelola */}
      {currentView === 'store' && userRole !== 'customer' && (
        <div className="bg-gradient-to-r from-[#061327] via-[#0c2650] to-[#0284c7] text-white px-4 py-2.5 border-b border-sky-400/30 text-xs shadow-md">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shrink-0" />
              <span className="text-slate-200">
                Anda sedang meninjau etalase belanja sebagai <strong className="text-white font-bold">{currentUser.name}</strong> ({userRole === 'owner' ? '👑 Owner' : userRole === 'admin' ? '⚙️ Admin Toko' : userRole === 'kasir' ? '📠 Kasir POS' : '📦 Staff Gudang'}).
              </span>
            </div>
            <button
              onClick={() => {
                if (userRole === 'owner') setCurrentView('owner');
                else if (userRole === 'admin') setCurrentView('admin');
                else if (userRole === 'kasir') setCurrentView('kasir');
                else if (userRole === 'staff_gudang') setCurrentView('staff_gudang');
              }}
              className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/25 active:scale-95 transition-all cursor-pointer"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Kembali ke Dashboard {userRole === 'owner' ? 'Owner' : userRole === 'admin' ? 'Admin' : userRole === 'kasir' ? 'Kasir' : 'Gudang'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'store' && (
          <div className="space-y-8 pb-12">
            
            {/* Hero Section */}
            <HeroSection />

            {/* Daily Flash Deals Section with Countdown Timer & Percentage Discount */}
            <FlashDealsSection />

            {/* Personalized Recommendations Section */}
            <RecommendationsSection />

            {/* Catalog Section */}
            <section id="katalog-produk" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Category Filter Bar & Sorting */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
                
                {/* Categories Tab Pill-less Segmented Buttons */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                  {categories.map((cat) => (
                    <motion.button
                      key={cat.id}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-all duration-200 cursor-pointer ${
                        selectedCategory === cat.id
                          ? 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white font-bold shadow-md shadow-sky-500/25'
                          : 'bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 border border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      {cat.label}
                    </motion.button>
                  ))}
                </div>

                {/* Sorting Dropdown, Items Per Page & Product Count */}
                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 text-xs">
                  <span className="text-slate-400 font-mono tabular-nums">
                    {sortedProducts.length === 0 
                      ? '0 produk' 
                      : `Menampilkan ${startIndex + 1} - ${endIndex} dari ${sortedProducts.length} produk`}
                  </span>

                  {/* Items per Page Dropdown */}
                  <div className="flex items-center gap-1.5 bg-white dark:bg-[#0a1527] border border-sky-100 dark:border-sky-950/80 rounded-xl px-2.5 py-1.5 shadow-sm text-slate-600 dark:text-slate-300">
                    <span className="text-[11px] text-slate-400 hidden sm:inline">Per hal:</span>
                    <select
                      value={itemsPerPage}
                      onChange={(e) => setItemsPerPage(Number(e.target.value))}
                      className="bg-transparent text-xs font-bold text-sky-600 dark:text-sky-400 focus:outline-none cursor-pointer"
                      title="Jumlah barang per halaman"
                    >
                      <option value={8} className="dark:bg-[#0a1527]">8</option>
                      <option value={12} className="dark:bg-[#0a1527]">12</option>
                      <option value={16} className="dark:bg-[#0a1527]">16</option>
                      <option value={24} className="dark:bg-[#0a1527]">24</option>
                    </select>
                  </div>

                  {/* Sorting dropdown */}
                  <div className="flex items-center gap-1.5 bg-white dark:bg-[#0a1527] border border-sky-100 dark:border-sky-950/80 rounded-xl px-2.5 py-1.5 shadow-sm">
                    <ArrowUpDown className="w-3.5 h-3.5 text-sky-500" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as any)}
                      className="bg-transparent text-xs text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                    >
                      <option value="featured" className="dark:bg-[#0a1527]">Paling Populer</option>
                      <option value="price-asc" className="dark:bg-[#0a1527]">Harga: Termurah</option>
                      <option value="price-desc" className="dark:bg-[#0a1527]">Harga: Tertinggi</option>
                      <option value="rating" className="dark:bg-[#0a1527]">Rating Tertinggi</option>
                      <option value="stock" className="dark:bg-[#0a1527]">Stok Terbanyak</option>
                    </select>
                  </div>
                </div>

              </div>

              {/* Active Search Filter Chip */}
              {searchQuery && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 flex items-center gap-2 text-xs"
                >
                  <span className="text-slate-500">Hasil pencarian:</span>
                  <span className="font-semibold text-sky-800 dark:text-sky-300 bg-sky-500/10 border border-sky-400/20 px-2 py-0.5 rounded-md">
                    "{searchQuery}"
                  </span>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-slate-400 hover:text-slate-600 underline ml-1 cursor-pointer"
                  >
                    Reset
                  </button>
                </motion.div>
              )}

              {/* Products Grid with Framer Motion Layout & Transition */}
              <AnimatePresence mode="wait">
                {sortedProducts.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -15 }}
                    transition={{ duration: 0.25 }}
                    className="py-20 text-center bg-white dark:bg-[#0a1628] rounded-3xl border border-sky-100 dark:border-sky-900/60 mt-6 p-8"
                  >
                    <ShoppingBag className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                    <h3 className="font-bold text-slate-800 dark:text-slate-200 text-base font-display">
                      Produk tidak ditemukan
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      Coba ubah kata kunci pencarian atau pilih kategori toko lainnya.
                    </p>
                    <button
                      onClick={() => { setSelectedCategory('semua'); setSearchQuery(''); }}
                      className="mt-4 px-4 py-2 bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white text-xs font-bold rounded-xl shadow-md shadow-sky-500/20 cursor-pointer"
                    >
                      Tampilkan Semua Produk
                    </button>
                  </motion.div>
                ) : (
                  <>
                    <motion.div 
                      key={`page-grid-${currentPage}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6"
                    >
                      {paginatedProducts.map((product, idx) => (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, scale: 0.95, y: 12 }}
                          animate={{ 
                            opacity: 1, 
                            scale: 1, 
                            y: 0,
                            transition: {
                              duration: 0.3,
                              delay: idx * 0.03,
                              ease: [0.25, 1, 0.5, 1]
                            }
                          }}
                          whileHover={{ y: -5, transition: { duration: 0.2 } }}
                          className="h-full"
                        >
                          <ProductCard product={product} />
                        </motion.div>
                      ))}
                    </motion.div>

                    {/* Pagination Navigation Bar */}
                    {totalPages > 1 && (
                      <div className="mt-10 pt-6 border-t border-sky-100 dark:border-sky-950/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                        
                        {/* Page Counter Summary */}
                        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                          <span>
                            Halaman <strong className="text-slate-900 dark:text-white font-mono">{currentPage}</strong> dari{' '}
                            <strong className="text-slate-900 dark:text-white font-mono">{totalPages}</strong>
                          </span>
                          <span>·</span>
                          <span className="text-sky-600 dark:text-sky-400 font-semibold font-mono">
                            Total {sortedProducts.length} barang
                          </span>
                        </div>

                        {/* Pagination Buttons */}
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          {/* First Page Button */}
                          <button
                            onClick={() => handlePageChange(1)}
                            disabled={currentPage === 1}
                            title="Halaman Pertama"
                            className="p-2 rounded-xl border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600 dark:hover:text-sky-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
                          >
                            <ChevronsLeft className="w-4 h-4" />
                          </button>

                          {/* Previous Page Button */}
                          <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            title="Halaman Sebelumnya"
                            className="p-2 rounded-xl border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600 dark:hover:text-sky-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>

                          {/* Page Number Chips */}
                          <div className="flex items-center gap-1">
                            {getPageNumbers().map((page, i) => {
                              if (typeof page === 'string') {
                                return (
                                  <span key={`ellipsis-${i}`} className="px-2 text-slate-400 text-xs font-mono select-none">
                                    ...
                                  </span>
                                );
                              }
                              const isActive = page === currentPage;
                              return (
                                <button
                                  key={`page-${page}`}
                                  onClick={() => handlePageChange(page)}
                                  className={`min-w-9 h-9 px-2.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                                    isActive
                                      ? 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white shadow-md shadow-sky-500/25 scale-105'
                                      : 'bg-white dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 text-slate-700 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600 dark:hover:text-sky-400'
                                  }`}
                                >
                                  {page}
                                </button>
                              );
                            })}
                          </div>

                          {/* Next Page Button */}
                          <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            title="Halaman Selanjutnya"
                            className="p-2 rounded-xl border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600 dark:hover:text-sky-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>

                          {/* Last Page Button */}
                          <button
                            onClick={() => handlePageChange(totalPages)}
                            disabled={currentPage === totalPages}
                            title="Halaman Terakhir"
                            className="p-2 rounded-xl border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600 dark:hover:text-sky-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
                          >
                            <ChevronsRight className="w-4 h-4" />
                          </button>
                        </div>

                      </div>
                    )}
                  </>
                )}
              </AnimatePresence>

            </section>

            {/* Quality Story & Proof Adjacency Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
              <div className="bg-white dark:bg-[#081427] rounded-3xl border border-sky-100 dark:border-sky-900/70 p-5 sm:p-10 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-sky-400/10 via-blue-500/5 to-transparent rounded-full blur-2xl pointer-events-none" />
                <div className="max-w-3xl relative z-10">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-600 dark:text-sky-400 mb-2">
                    <span className="font-bold">Toserba Komplet & Terpercaya</span>
                    <span aria-hidden="true">·</span>
                    <span>Segala Ada Langsung Sampai</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white">
                    Toko Galas (GALAS Mart): Sembako, Jajanan & Alat Listrik
                  </h2>
                  <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Terinspirasi dari filosofi <em>"menggalas"</em> (berniaga menyediakan segala rupa keperluan warga), Toko Galas menghadirkan stok real-time untuk minyak goreng, mie instan, gula, jajan renyah, susu, minuman dingin, sabun mandi, shampo, hingga perkakas listrik rumah tangga seperti kabel tembaga, stop kontak arde, dan charger GaN fast charging.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      Produk SNI & BPOM Resmi
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-4 h-4 text-sky-500" />
                      Pengiriman Cepat Siap Antar
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Headphones className="w-4 h-4 text-blue-500" />
                      Layanan CS Toko Galas 24/7
                    </span>
                  </div>
                </div>
              </div>
            </section>

          </div>
        )}

        {currentView === 'orders' && <OrderHistoryView />}

        {currentView === 'admin' && <AdminDashboard />}

        {currentView === 'kasir' && <KasirView />}

        {currentView === 'staff_gudang' && <StaffGudangView />}

        {currentView === 'owner' && <OwnerView />}
      </main>

      {/* Footer (Clean, Quiet, Anti-Slop) */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 py-8 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center gap-2 text-center">
            <span className="font-bold text-slate-900 dark:text-white font-display">
              Toko Galas (GALAS Mart)
            </span>
            <span aria-hidden="true">·</span>
            <span>Segala Ada, Langsung Sampai</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] text-center">
            <button
              onClick={() => setIsSecurityModalOpen(true)}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Kebijakan Enkripsi Data
            </button>
            <span>·</span>
            <button
              onClick={() => setCurrentView('orders')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Lacak Pesanan
            </button>
            <span>·</span>
            <span>© 2026 Toko Galas Retail Indonesia</span>
          </div>
        </div>
      </footer>

      {/* Modals & Slide-overs */}
      {activeProductDetail && (
        <ProductDetailModal
          product={activeProductDetail}
          onClose={() => setActiveProductDetail(null)}
        />
      )}

      <CartDrawer />
      <WishlistDrawer />
      <CheckoutModal />
      <PaymentGatewayModal />
      <ReviewModal />
      <EmailViewerModal />
      <SecurityModal />
      <AuthModal />
      <NotificationCenter
        isOpen={isNotifCenterOpen}
        onClose={() => setIsNotifCenterOpen(false)}
      />
      <LiveChatWidget />
      <ProductComparisonModal />
      <ComparisonBar />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />

    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <StoreContent />
    </StoreProvider>
  );
}
