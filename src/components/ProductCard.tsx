import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ShoppingBag, AlertTriangle, Eye, Check, MapPin, Truck, ShieldCheck, ArrowLeftRight, Heart } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { 
    addToCart, 
    setActiveProductDetail, 
    toggleCompareProduct, 
    isComparing,
    isInWishlist,
    toggleWishlist
  } = useStore();
  const [imageError, setImageError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isLowStock = product.stock > 0 && product.stock <= product.lowStockThreshold;
  const isOutOfStock = product.stock <= 0;

  // Calculate discount percentage if originalPrice exists
  const discountPercent = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 15;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleCardClick = () => {
    setActiveProductDetail(product);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group flex flex-col bg-white dark:bg-[#0c182c] rounded-2xl border border-sky-100/90 dark:border-sky-950/80 hover:border-sky-500/70 dark:hover:border-sky-400/80 hover:shadow-xl hover:shadow-sky-500/15 transition-all duration-200 cursor-pointer overflow-hidden relative"
    >
      {/* Product Image Slot with Toko Galas Signature Badges */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900/80">
        {!imageError ? (
          <img
            src={product.image}
            alt={product.title}
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-400">
            <ShoppingBag className="w-10 h-10 mb-2 opacity-50 text-sky-600" />
            <span className="text-xs font-medium text-slate-500 text-center line-clamp-1">
              {product.title}
            </span>
          </div>
        )}

        {/* Quick View Hover Overlay */}
        <div className="absolute inset-0 bg-slate-950/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <span className="px-3 py-1.5 rounded-xl bg-white/95 dark:bg-[#071329]/95 text-slate-900 dark:text-white text-xs font-bold shadow-md flex items-center gap-1.5 backdrop-blur-sm border border-sky-400/40">
            <Eye className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            Lihat Detail
          </span>
        </div>

        {/* Top-Left Toko Galas Badge */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
          <span className="bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm uppercase tracking-wider">
            GALAS RESMI
          </span>
          {isOutOfStock ? (
            <span className="bg-slate-900/90 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
              Habis
            </span>
          ) : isLowStock ? (
            <span className="bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm flex items-center gap-0.5">
              <AlertTriangle className="w-2.5 h-2.5" />
              Sisa {product.stock}
            </span>
          ) : null}
          {isComparing(product.id) && (
            <span className="bg-sky-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow-sm flex items-center gap-0.5 animate-pulse">
              <Check className="w-2.5 h-2.5" />
              Komparasi
            </span>
          )}
        </div>

        {/* Top-Right Discount Tag (Blue Gradient) */}
        <div className="absolute top-0 right-0">
          <div className="bg-gradient-to-b from-cyan-400 to-blue-600 text-white font-black text-[10px] px-2 py-1 rounded-bl-xl shadow-sm flex flex-col items-center leading-none">
            <span>-{discountPercent}%</span>
            <span className="text-[8px] uppercase tracking-tighter text-sky-100 font-extrabold mt-0.5">DISKON</span>
          </div>
        </div>

        {/* Wishlist Heart Button Floating on Image */}
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.85 }}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          className={`absolute top-9 right-2 z-10 p-1.5 rounded-full backdrop-blur-md shadow-md transition-all cursor-pointer ${
            isInWishlist(product.id)
              ? 'bg-rose-500 text-white shadow-rose-500/30 ring-2 ring-rose-300'
              : 'bg-white/90 dark:bg-slate-900/90 text-slate-400 hover:text-rose-500 hover:bg-white dark:hover:bg-slate-800'
          }`}
          title={isInWishlist(product.id) ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
          aria-label={isInWishlist(product.id) ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
        >
          <Heart className={`w-3.5 h-3.5 ${isInWishlist(product.id) ? 'fill-current text-white' : ''}`} />
        </motion.button>

        {/* Bottom Banner on Image: Toko Galas Guarantee */}
        <div className="absolute bottom-1.5 left-2 right-2 flex items-center gap-1">
          <span className="px-1.5 py-0.5 rounded bg-blue-900/85 backdrop-blur-xs text-white text-[9px] font-black flex items-center gap-0.5 shadow-xs">
            <Truck className="w-2.5 h-2.5 text-cyan-300" />
            Antar Cepat Galas
          </span>
          <span className="px-1 py-0.5 rounded bg-cyan-700/85 backdrop-blur-xs text-white text-[9px] font-black shadow-xs flex items-center gap-0.5">
            <ShieldCheck className="w-2.5 h-2.5" />
            SNI Asli
          </span>
        </div>
      </div>

      {/* Product Content */}
      <div className="p-3.5 flex flex-col flex-1 justify-between">
        <div>
          {/* Category Tag */}
          <div className="text-[10px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider mb-1">
            {product.category.replace('-', ' ')}
          </div>

          {/* Product Title */}
          <h3 className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm line-clamp-2 leading-snug group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
            {product.title}
          </h3>

          {/* Rating & Sold Count */}
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-0.5 text-amber-500">
              <Star className="w-3 h-3 fill-amber-400" />
              <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                {product.rating}
              </span>
            </div>
            <span>·</span>
            <span className="font-mono tabular-nums text-slate-500">
              Terjual {product.soldCount > 1000 ? `${(product.soldCount / 1000).toFixed(1)}RB` : product.soldCount}
            </span>
          </div>

          {/* Location & Unit Tag */}
          <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1">
            <MapPin className="w-3 h-3 text-sky-500 shrink-0" />
            <span>Gerai Toko Galas · {product.unit}</span>
          </div>
        </div>

        {/* Price & Add to Cart Row */}
        <div className="mt-3 pt-2.5 border-t border-sky-100 dark:border-sky-950/80 flex items-center justify-between gap-2">
          <div>
            <div className="text-sm sm:text-base font-extrabold text-sky-600 dark:text-sky-400 font-mono tabular-nums">
              Rp {product.price.toLocaleString('id-ID')}
            </div>
            {product.originalPrice ? (
              <div className="text-[11px] text-slate-400 line-through font-mono tabular-nums">
                Rp {product.originalPrice.toLocaleString('id-ID')}
              </div>
            ) : (
              <div className="text-[11px] text-slate-400 line-through font-mono tabular-nums">
                Rp {Math.round(product.price * 1.2).toLocaleString('id-ID')}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Wishlist Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(product);
              }}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                isInWishlist(product.id)
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-500 border border-rose-300 dark:border-rose-900 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800/80 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-400 hover:text-rose-500 border border-slate-200 dark:border-slate-800'
              }`}
              title={isInWishlist(product.id) ? 'Hapus dari Wishlist' : 'Simpan ke Wishlist'}
              aria-label="Wishlist"
            >
              <Heart className={`w-3.5 h-3.5 ${isInWishlist(product.id) ? 'fill-current text-rose-500' : ''}`} />
            </button>

            {/* Compare Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleCompareProduct(product);
              }}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                isComparing(product.id)
                  ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/30'
                  : 'bg-slate-100 dark:bg-slate-800/80 hover:bg-sky-50 dark:hover:bg-sky-950/50 text-slate-500 dark:text-slate-400 hover:text-sky-600 border border-slate-200 dark:border-slate-800'
              }`}
              title={isComparing(product.id) ? 'Hapus dari komparasi' : 'Bandingkan produk ini (maks. 3)'}
              aria-label="Bandingkan produk"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
            </button>

            {/* Add to Cart Button (Blue Gradient) */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`p-2.5 rounded-xl text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer ${
                isOutOfStock
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  : justAdded
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/30'
                  : 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white shadow-md shadow-sky-500/25'
              }`}
              title={isOutOfStock ? 'Stok habis' : 'Tambah ke keranjang'}
              aria-label="Tambah ke keranjang"
            >
            <AnimatePresence mode="wait" initial={false}>
              {justAdded ? (
                <motion.div
                  key="check"
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0, rotate: 45 }}
                  transition={{ duration: 0.2 }}
                >
                  <Check className="w-4 h-4 text-white" />
                </motion.div>
              ) : (
                <motion.div
                  key="bag"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ShoppingBag className="w-4 h-4" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </div>
    </div>
  );
};
