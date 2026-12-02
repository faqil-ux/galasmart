import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  X,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ArrowLeftRight,
  AlertTriangle,
  Check,
  Package,
  Sparkles,
  ExternalLink,
  RefreshCw
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';

export const WishlistDrawer: React.FC = () => {
  const {
    isWishlistOpen,
    setIsWishlistOpen,
    wishlistProducts,
    wishlistCount,
    removeFromWishlist,
    clearWishlist,
    addToCart,
    setIsCartOpen,
    setActiveProductDetail,
    toggleCompareProduct,
    isComparing,
    setCurrentView,
    syncWishlistFromStorage
  } = useStore();

  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);
  const [isSyncedAnim, setIsSyncedAnim] = useState(false);

  if (!isWishlistOpen) return null;

  const handleAddToCart = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock <= 0) return;

    addToCart(product, 1);
    setAddedIds(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds(prev => ({ ...prev, [product.id]: false }));
    }, 1500);
  };

  const handleMoveAllToCart = () => {
    const readyProducts = wishlistProducts.filter(p => p.stock > 0);
    if (readyProducts.length === 0) return;

    readyProducts.forEach(p => {
      addToCart(p, 1);
    });

    const newAddedState: Record<string, boolean> = {};
    readyProducts.forEach(p => {
      newAddedState[p.id] = true;
    });
    setAddedIds(newAddedState);

    setTimeout(() => {
      setAddedIds({});
      setIsWishlistOpen(false);
      setIsCartOpen(true);
    }, 900);
  };

  const totalValue = wishlistProducts.reduce((sum, p) => sum + p.price, 0);
  const inStockCount = wishlistProducts.filter(p => p.stock > 0).length;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-sm transition-opacity">
      {/* Backdrop overlay */}
      <div 
        className="absolute inset-0" 
        onClick={() => {
          setIsWishlistOpen(false);
          setIsConfirmingClear(false);
        }} 
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 26, stiffness: 260 }}
          className="w-screen max-w-md bg-white dark:bg-[#081224] border-l border-slate-200 dark:border-sky-950/80 shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-sky-950/80 bg-white/80 dark:bg-[#081224]/80 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center text-rose-500 shadow-xs shrink-0">
                  <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base leading-tight truncate">
                      Wishlist & Favorit
                    </h2>
                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 shrink-0">
                      {wishlistCount} item
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    Produk incaran yang Anda simpan di Toko Galas
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {wishlistCount > 0 && (
                  <>
                    {isConfirmingClear ? (
                      <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/60 p-1 rounded-xl border border-rose-300 dark:border-rose-900">
                        <span className="text-[10px] text-rose-600 dark:text-rose-300 font-bold px-1">
                          Hapus semua?
                        </span>
                        <button
                          onClick={() => {
                            clearWishlist();
                            setIsConfirmingClear(false);
                          }}
                          className="px-2 py-1 text-[10px] font-bold bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors"
                        >
                          Ya
                        </button>
                        <button
                          onClick={() => setIsConfirmingClear(false)}
                          className="px-1.5 py-1 text-[10px] text-slate-500 dark:text-slate-300 hover:text-slate-700"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setIsConfirmingClear(true)}
                        className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                        title="Kosongkan seluruh Wishlist"
                        aria-label="Kosongkan Wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </>
                )}

                <button
                  onClick={() => setIsWishlistOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Tutup Wishlist"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* LocalStorage Synchronization Status Bar */}
          <div className="px-4 py-2 bg-slate-50/90 dark:bg-[#07101f] border-b border-slate-200/80 dark:border-sky-950/70 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Tersimpan otomatis (Local Storage)</span>
            </div>
            <button
              onClick={() => {
                syncWishlistFromStorage();
                setIsSyncedAnim(true);
                setTimeout(() => setIsSyncedAnim(false), 1200);
              }}
              className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors flex items-center gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              title="Perbarui sinkronisasi dari penyimpanan lokal browser"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncedAnim ? 'animate-spin text-rose-500' : ''}`} />
              <span>{isSyncedAnim ? 'Tersinkron!' : 'Sinkronkan Sesi'}</span>
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
            {wishlistCount === 0 ? (
              <div className="py-16 px-4 text-center flex flex-col items-center justify-center">
                <div className="w-20 h-20 rounded-full bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 flex items-center justify-center text-rose-400 mb-4 shadow-inner">
                  <Heart className="w-9 h-9 stroke-1 text-rose-400" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                  Wishlist Anda Masih Kosong
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed mb-6">
                  Klik ikon hati pada produk di etalase Toko Galas untuk menyimpannya di sini. Anda bisa memantau stok, membandingkan harga, dan memindahkannya ke troli kapan saja.
                </p>
                <button
                  onClick={() => {
                    setIsWishlistOpen(false);
                    setCurrentView('store');
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white font-bold text-xs shadow-md shadow-sky-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Jelajahi Katalog Toko Galas</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
                  <span>{inStockCount} dari {wishlistCount} produk siap dibeli</span>
                  <span className="font-mono font-medium">
                    Total: Rp {totalValue.toLocaleString('id-ID')}
                  </span>
                </div>

                <AnimatePresence>
                  {wishlistProducts.map((product) => {
                    const isLowStock = product.stock > 0 && product.stock <= product.lowStockThreshold;
                    const isOutOfStock = product.stock <= 0;
                    const isJustAdded = addedIds[product.id];

                    return (
                      <motion.div
                        key={product.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0c182c] border border-sky-100/80 dark:border-sky-950/60 hover:border-sky-400/50 transition-all flex gap-3 relative group"
                      >
                        {/* Thumbnail */}
                        <div
                          onClick={() => {
                            setActiveProductDetail(product);
                            setIsWishlistOpen(false);
                          }}
                          className="w-20 h-20 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700 cursor-pointer relative"
                        >
                          <img
                            src={product.image}
                            alt={product.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                          {isOutOfStock && (
                            <div className="absolute inset-0 bg-slate-950/70 flex items-center justify-center">
                              <span className="text-[9px] font-bold text-white px-1 py-0.5 rounded bg-red-600">
                                Habis
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-1 mb-0.5">
                              <span className="text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider">
                                {product.category.replace('-', ' ')}
                              </span>

                              {/* Remove from wishlist */}
                              <button
                                onClick={() => removeFromWishlist(product.id)}
                                className="text-slate-400 hover:text-rose-500 p-1 -mr-1 transition-colors cursor-pointer"
                                title="Hapus dari wishlist"
                                aria-label="Hapus dari wishlist"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <h4
                              onClick={() => {
                                setActiveProductDetail(product);
                                setIsWishlistOpen(false);
                              }}
                              className="font-bold text-xs text-slate-900 dark:text-white line-clamp-2 cursor-pointer hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
                            >
                              {product.title}
                            </h4>

                            {/* Stock Indicator */}
                            <div className="mt-1 flex items-center gap-1.5 text-[10px]">
                              {isOutOfStock ? (
                                <span className="text-red-500 font-semibold flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3" /> Stok Habis
                                </span>
                              ) : isLowStock ? (
                                <span className="text-amber-500 font-semibold flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3" /> Sisa {product.stock} {product.unit}
                                </span>
                              ) : (
                                <span className="text-emerald-500 font-medium flex items-center gap-1">
                                  <Check className="w-3 h-3" /> Tersedia ({product.stock} {product.unit})
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Price & Actions Row */}
                          <div className="mt-2.5 pt-2 border-t border-sky-100 dark:border-sky-950 flex items-center justify-between gap-2">
                            <div>
                              <div className="text-xs sm:text-sm font-extrabold text-sky-600 dark:text-sky-400 font-mono">
                                Rp {product.price.toLocaleString('id-ID')}
                              </div>
                              {product.originalPrice && product.originalPrice > product.price && (
                                <div className="text-[10px] text-slate-400 line-through font-mono">
                                  Rp {product.originalPrice.toLocaleString('id-ID')}
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {/* Compare button */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleCompareProduct(product);
                                }}
                                className={`p-1.5 rounded-lg text-[10px] font-semibold transition-all cursor-pointer ${
                                  isComparing(product.id)
                                    ? 'bg-sky-500 text-white'
                                    : 'bg-white dark:bg-slate-800 text-slate-500 hover:text-sky-600 border border-slate-200 dark:border-slate-700'
                                }`}
                                title={isComparing(product.id) ? 'Sedang dibandingkan' : 'Bandingkan'}
                                aria-label="Bandingkan produk"
                              >
                                <ArrowLeftRight className="w-3.5 h-3.5" />
                              </button>

                              {/* Add to cart */}
                              <button
                                onClick={(e) => handleAddToCart(product, e)}
                                disabled={isOutOfStock}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                                  isOutOfStock
                                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                                    : isJustAdded
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white shadow-xs'
                                }`}
                              >
                                {isJustAdded ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span className="text-[11px]">Masuk Troli!</span>
                                  </>
                                ) : (
                                  <>
                                    <ShoppingBag className="w-3.5 h-3.5" />
                                    <span className="text-[11px]">Troli</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Footer Batch Actions */}
          {wishlistCount > 0 && (
            <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-sky-950/80 bg-white/90 dark:bg-[#081224]/90 backdrop-blur-md space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Total Estimasi Belanja:</span>
                <span className="text-sm font-extrabold text-slate-900 dark:text-white font-mono">
                  Rp {totalValue.toLocaleString('id-ID')}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={handleMoveAllToCart}
                  disabled={inStockCount === 0}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white font-bold text-xs shadow-md shadow-sky-500/25 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Pindahkan Semua yang Ready ke Keranjang ({inStockCount})</span>
                </button>

                <button
                  onClick={() => {
                    setIsWishlistOpen(false);
                    setIsCartOpen(true);
                  }}
                  className="w-full py-2 px-4 rounded-xl border border-sky-200 dark:border-sky-900/60 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-sky-700 dark:text-sky-300 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Buka Keranjang Belanja</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
