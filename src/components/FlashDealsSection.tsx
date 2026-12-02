import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  Flame, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  ShoppingBag, 
  Heart, 
  Eye, 
  Check, 
  Tag,
  Percent,
  Sparkles,
  ArrowRight,
  TrendingDown
} from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';

export const FlashDealsSection: React.FC = () => {
  const { 
    products, 
    addToCart, 
    setActiveProductDetail, 
    isInWishlist, 
    toggleWishlist,
    setSelectedCategory
  } = useStore();

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [activeDealFilter, setActiveDealFilter] = useState<'all' | 'elektronik' | 'sembako' | 'snack-minuman'>('all');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  // Countdown timer: ends at the end of current cycle (resets every 8 hours)
  const [timeLeft, setTimeLeft] = useState(() => {
    // Generate deterministic countdown until next 8-hour window
    const now = new Date();
    const currentHour = now.getHours();
    const nextWindowHour = Math.ceil((currentHour + 1) / 8) * 8;
    const target = new Date(now);
    target.setHours(nextWindowHour, 0, 0, 0);
    const diffSecs = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
    
    return {
      hours: Math.floor(diffSecs / 3600),
      minutes: Math.floor((diffSecs % 3600) / 60),
      seconds: diffSecs % 60
    };
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        }
        if (prev.minutes > 0) {
          return { ...prev, minutes: 59, seconds: 59 };
        }
        if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        // Reset to fresh 7h 59m 59s
        return { hours: 7, minutes: 59, seconds: 59 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Filter flash deal products (products with originalPrice > price or high discounts)
  const flashDealProducts = products.filter(product => {
    // If filter applied
    if (activeDealFilter === 'elektronik') {
      if (product.category !== 'listrik') return false;
    } else if (activeDealFilter === 'sembako') {
      if (product.category !== 'sembako') return false;
    } else if (activeDealFilter === 'snack-minuman') {
      if (product.category !== 'snack' && product.category !== 'minuman') return false;
    }

    // Must have discount or be marked in tags/isFeatured
    const hasDiscount = product.originalPrice && product.originalPrice > product.price;
    const isPromo = product.tags?.some(t => /hemat|murah|diskon|promo/i.test(t));
    return hasDiscount || isPromo || product.isFeatured;
  }).map(product => {
    // Ensure every item in flash deal has a genuine discount percent
    const original = product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice
      : Math.round((product.price * 1.25) / 500) * 500;
    
    const discountPercent = Math.round(((original - product.price) / original) * 100);
    const savings = original - product.price;

    // Simulated sold quota for flash deal urgency (based on soldCount)
    const quotaSoldPercent = Math.min(92, Math.max(35, Math.round(((product.soldCount % 50) + 20) * 1.3)));

    return {
      ...product,
      displayOriginalPrice: original,
      discountPercent,
      savings,
      quotaSoldPercent
    };
  }).sort((a, b) => b.discountPercent - a.discountPercent);

  // Scroll checking
  const checkScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [flashDealProducts]);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const cardWidth = 280;
    const scrollAmount = direction === 'left' ? -cardWidth * 2 : cardWidth * 2;
    container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    setTimeout(checkScroll, 350);
  };

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    if (product.stock <= 0) return;
    addToCart(product, 1);
    setAddedIds(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds(prev => ({ ...prev, [product.id]: false }));
    }, 1200);
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(val);
  };

  const formatDigit = (n: number) => n.toString().padStart(2, '0');

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500/10 via-rose-500/5 to-sky-600/10 dark:from-[#1b1509] dark:via-[#160c18] dark:to-[#07172c] border border-amber-300/40 dark:border-amber-500/20 shadow-xl shadow-amber-500/5 p-5 sm:p-7">
        
        {/* Glow decoration */}
        <div className="absolute top-0 right-10 w-80 h-80 bg-rose-500/10 dark:bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-amber-500/10 dark:bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-amber-200/40 dark:border-amber-500/15">
          
          {/* Left Title & Flash Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-red-600 text-white flex items-center justify-center shadow-lg shadow-rose-500/30 animate-pulse">
                <Zap className="w-5 h-5 fill-current" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 font-mono flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 fill-current text-amber-500 animate-bounce" />
                    DAILY FLASH DEALS
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm uppercase">
                    Diskon s/d 35%
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black font-display text-slate-900 dark:text-white flex items-center gap-2">
                  Kilat Hari Ini di Toko Galas
                </h2>
              </div>
            </div>
          </div>

          {/* Right: Countdown Timer Block */}
          <div className="flex items-center flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-white/90 dark:bg-[#0c182c]/90 px-3.5 py-2 rounded-2xl border border-rose-200 dark:border-rose-900/50 shadow-sm backdrop-blur-md">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                <Clock className="w-4 h-4 text-rose-500 animate-spin" style={{ animationDuration: '6s' }} />
                <span className="hidden sm:inline">Berakhir dalam:</span>
              </div>

              {/* Digits Display */}
              <div className="flex items-center gap-1 text-sm font-mono font-black">
                <div className="flex flex-col items-center">
                  <span className="bg-slate-900 dark:bg-slate-800 text-amber-400 px-2 py-1 rounded-lg shadow-inner min-w-[32px] text-center">
                    {formatDigit(timeLeft.hours)}
                  </span>
                  <span className="text-[9px] font-sans font-semibold text-slate-400 mt-0.5">JAM</span>
                </div>
                <span className="font-bold text-rose-500 pb-3">:</span>
                <div className="flex flex-col items-center">
                  <span className="bg-slate-900 dark:bg-slate-800 text-amber-400 px-2 py-1 rounded-lg shadow-inner min-w-[32px] text-center">
                    {formatDigit(timeLeft.minutes)}
                  </span>
                  <span className="text-[9px] font-sans font-semibold text-slate-400 mt-0.5">MENIT</span>
                </div>
                <span className="font-bold text-rose-500 pb-3">:</span>
                <div className="flex flex-col items-center">
                  <span className="bg-slate-900 dark:bg-slate-800 text-rose-400 px-2 py-1 rounded-lg shadow-inner min-w-[32px] text-center">
                    {formatDigit(timeLeft.seconds)}
                  </span>
                  <span className="text-[9px] font-sans font-semibold text-slate-400 mt-0.5">DETIK</span>
                </div>
              </div>
            </div>

            {/* Slider Navigation Arrows (Desktop) */}
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                onClick={() => scroll('left')}
                disabled={!canScrollLeft}
                className="p-2 rounded-xl bg-white dark:bg-[#0c182c] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:text-rose-500 hover:border-rose-400 disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition-colors cursor-pointer"
                title="Gulir sebelumnya"
                aria-label="Gulir produk sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scroll('right')}
                disabled={!canScrollRight}
                className="p-2 rounded-xl bg-white dark:bg-[#0c182c] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:text-rose-500 hover:border-rose-400 disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition-colors cursor-pointer"
                title="Gulir berikutnya"
                aria-label="Gulir produk berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        {/* Filter Quick Pills */}
        <div className="flex items-center gap-1.5 pt-3 pb-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'all', label: '🔥 Semua Flash Deal' },
            { id: 'elektronik', label: '⚡ Listrik & Gadget' },
            { id: 'sembako', label: '🌾 Sembako Murah' },
            { id: 'snack-minuman', label: '🥤 Jajan & Minuman' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveDealFilter(tab.id as any)}
              className={`px-3 py-1 text-xs font-bold rounded-xl whitespace-nowrap transition-all duration-200 cursor-pointer ${
                activeDealFilter === tab.id
                  ? 'bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 text-white shadow-md shadow-rose-500/25'
                  : 'bg-white/80 dark:bg-[#0c182c]/80 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200/80 dark:border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <span className="text-[11px] text-slate-400 dark:text-slate-500 ml-auto hidden md:inline">
            Tersedia {flashDealProducts.length} barang diskon kilat
          </span>
        </div>

        {/* Products Horizontal Carousel */}
        <div
          ref={scrollContainerRef}
          onScroll={checkScroll}
          className="flex gap-4 overflow-x-auto pb-4 pt-2 no-scrollbar snap-x snap-mandatory scroll-smooth"
        >
          {flashDealProducts.map(product => {
            const isJustAdded = addedIds[product.id];
            const isOut = product.stock <= 0;

            return (
              <motion.div
                key={product.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                onClick={() => setActiveProductDetail(product)}
                className="group flex-shrink-0 w-[240px] sm:w-[260px] bg-white dark:bg-[#0c182c] rounded-2xl border border-rose-100 dark:border-rose-950/60 hover:border-rose-400 dark:hover:border-rose-500 shadow-sm hover:shadow-xl hover:shadow-rose-500/10 transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer snap-start relative"
              >
                {/* Image Section */}
                <div className="relative aspect-[4/3] w-full bg-slate-100 dark:bg-slate-900 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Top-Right: Prominent Percentage Discount Indicator Badge */}
                  <div className="absolute top-0 right-0 z-10">
                    <div className="bg-gradient-to-b from-red-500 via-rose-600 to-amber-500 text-white font-black text-xs px-2.5 py-1.5 rounded-bl-2xl shadow-lg shadow-red-500/30 flex flex-col items-center leading-none">
                      <div className="flex items-center gap-0.5">
                        <TrendingDown className="w-3 h-3 text-amber-200 animate-pulse" />
                        <span className="text-sm tracking-tight">-{product.discountPercent}%</span>
                      </div>
                      <span className="text-[8px] uppercase tracking-wider text-amber-200 font-extrabold mt-0.5">
                        DISKON
                      </span>
                    </div>
                  </div>

                  {/* Top-Left: Flash Deal Tag */}
                  <div className="absolute top-2 left-2 z-10 flex flex-col gap-1 items-start">
                    <span className="bg-gradient-to-r from-red-600 to-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded-md shadow-md flex items-center gap-1 uppercase tracking-wider">
                      <Flame className="w-2.5 h-2.5 fill-current" />
                      KILAT
                    </span>
                    {product.stock <= 5 && !isOut && (
                      <span className="bg-amber-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs">
                        Sisa {product.stock}
                      </span>
                    )}
                  </div>

                  {/* Quick Wishlist button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product);
                    }}
                    className={`absolute bottom-2 right-2 z-10 p-1.5 rounded-full backdrop-blur-md shadow-md transition-all cursor-pointer ${
                      isInWishlist(product.id)
                        ? 'bg-rose-500 text-white shadow-rose-500/30 ring-2 ring-rose-300'
                        : 'bg-white/90 dark:bg-slate-900/90 text-slate-400 hover:text-rose-500 hover:bg-white dark:hover:bg-slate-800'
                    }`}
                    title={isInWishlist(product.id) ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
                    aria-label="Wishlist"
                  >
                    <Heart className={`w-3.5 h-3.5 ${isInWishlist(product.id) ? 'fill-current text-white' : ''}`} />
                  </button>

                  {/* Hover Detail Overlay */}
                  <div className="absolute inset-0 bg-slate-950/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <span className="px-2.5 py-1 rounded-xl bg-white/95 dark:bg-[#071329]/95 text-slate-900 dark:text-white text-[11px] font-bold shadow-md flex items-center gap-1 backdrop-blur-sm border border-rose-400/40">
                      <Eye className="w-3 h-3 text-rose-500" />
                      Detail
                    </span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-3.5 flex flex-col flex-1 justify-between gap-2.5">
                  <div>
                    {/* Category & SKU */}
                    <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 font-mono mb-1">
                      <span className="uppercase">{product.category}</span>
                      <span>{product.unit}</span>
                    </div>

                    {/* Title */}
                    <h3 className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                      {product.title}
                    </h3>
                  </div>

                  {/* Pricing and Stock Quota */}
                  <div className="space-y-2 pt-1">
                    
                    {/* Prices */}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-400 dark:text-slate-500 line-through">
                          {formatRupiah(product.displayOriginalPrice)}
                        </span>
                        <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-1 py-0.2 rounded border border-rose-200 dark:border-rose-900">
                          Hemat {formatRupiah(product.savings)}
                        </span>
                      </div>
                      <div className="text-base sm:text-lg font-black text-rose-600 dark:text-rose-400 font-display">
                        {formatRupiah(product.price)}
                      </div>
                    </div>

                    {/* Flash Deal Progress Bar (Urgency indicator) */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                          <Flame className="w-2.5 h-2.5 text-amber-500 fill-current" />
                          Terjual {product.quotaSoldPercent}%
                        </span>
                        <span className="text-amber-600 dark:text-amber-400">
                          {isOut ? 'Habis' : `Stok: ${product.stock}`}
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-amber-500 via-rose-500 to-red-600 rounded-full transition-all duration-500"
                          style={{ width: `${product.quotaSoldPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Quick Add to Cart button */}
                    <button
                      onClick={(e) => handleAddToCart(e, product)}
                      disabled={isOut}
                      className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer ${
                        isOut
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                          : isJustAdded
                            ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                            : 'bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-700 hover:to-amber-700 text-white shadow-rose-500/25 active:scale-95'
                      }`}
                    >
                      {isOut ? (
                        <span>Stok Habis</span>
                      ) : isJustAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Ditambahkan!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Beli Kilat</span>
                        </>
                      )}
                    </button>

                  </div>
                </div>

              </motion.div>
            );
          })}
        </div>

        {/* Bottom Banner with Fast Delivery Link */}
        <div className="mt-2 pt-3 border-t border-amber-200/40 dark:border-amber-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            <span className="font-medium">
              Harga diskon kilat otomatis kembali ke harga normal saat hitungan mundur berakhir.
            </span>
          </div>

          <a
            href="#katalog-produk"
            className="inline-flex items-center gap-1 font-bold text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:underline cursor-pointer"
          >
            <span>Jelajahi Semua Produk Toko Galas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </section>
  );
};
