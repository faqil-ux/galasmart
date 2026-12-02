import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Star, 
  ShoppingBag, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  ThumbsUp, 
  MessageSquarePlus, 
  Check, 
  AlertTriangle,
  Package,
  ArrowLeftRight,
  Heart,
  ZoomIn,
  ZoomOut,
  Bell,
  BellRing,
  Mail,
  TrendingDown,
  Sparkles,
  Inbox,
  CheckCircle2
} from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose }) => {
  const { 
    addToCart, 
    reviews, 
    voteHelpfulReview, 
    setIsReviewModalOpen, 
    setReviewingProductId,
    setIsCartOpen,
    requestOrderCheckout,
    toggleCompareProduct,
    isComparing,
    isInWishlist,
    toggleWishlist,
    currentUser,
    priceAlertSubscriptions,
    subscribePriceAlert,
    unsubscribePriceAlert,
    simulatePriceDrop,
    setIsEmailViewerOpen,
    openEmailByOrderId,
    emails
  } = useStore();

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews'>('desc');
  const [reviewFilter, setReviewFilter] = useState<'all' | '5' | 'verified'>('all');
  const [addedAnimation, setAddedAnimation] = useState(false);

  // Notify Me / Price Alert state
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState(currentUser?.email || 'hmdfaqil@gmail.com');
  const [notifyMsg, setNotifyMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const currentSubscription = priceAlertSubscriptions.find(
    sub => sub.productId === product.id && (notifyEmail ? sub.email.toLowerCase() === notifyEmail.toLowerCase() : true)
  ) || priceAlertSubscriptions.find(sub => sub.productId === product.id);

  const isSubscribed = Boolean(currentSubscription);

  // Zoom-on-hover inspection state
  const [isZoomActive, setIsZoomActive] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [zoomLevel, setZoomLevel] = useState<number>(2.4);

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y))
    });
  };

  const productReviews = reviews[product.id] || [];
  const isOutOfStock = product.stock <= 0;

  const handleAddToCart = (openDrawer = false) => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1200);
    if (openDrawer) {
      onClose();
      setIsCartOpen(true);
    }
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, quantity);
    onClose();
    requestOrderCheckout();
  };

  const handleOpenReviewModal = () => {
    setReviewingProductId(product.id);
    setIsReviewModalOpen(true);
  };

  // Filter reviews
  const filteredReviews = productReviews.filter(rev => {
    if (reviewFilter === '5') return rev.rating === 5;
    if (reviewFilter === 'verified') return rev.isVerifiedBuyer;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-white/80 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 backdrop-blur-sm transition-colors shadow-sm"
          aria-label="Tutup Detail"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 p-4 sm:p-8">
          
          {/* Gallery Slot (Left Column) - Interactive Zoom-on-Hover */}
          <div className="flex flex-col gap-4">
            <div 
              className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 cursor-crosshair group select-none shadow-sm"
              onMouseMove={handleImageMouseMove}
              onMouseEnter={() => setIsZoomActive(true)}
              onMouseLeave={() => setIsZoomActive(false)}
            >
              <img
                src={product.image}
                alt={product.title}
                referrerPolicy="no-referrer"
                style={{
                  transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  transform: isZoomActive ? `scale(${zoomLevel})` : 'scale(1)',
                  transition: isZoomActive ? 'transform 0.06s ease-out' : 'transform 0.25s ease-out'
                }}
                className="w-full h-full object-cover will-change-transform pointer-events-none"
              />

              {/* Zoom Level Indicator / Badge */}
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-medium shadow-md pointer-events-none transition-all duration-200">
                <ZoomIn className={`w-3.5 h-3.5 ${isZoomActive ? 'text-amber-400 animate-pulse' : 'text-slate-300'}`} />
                <span>{isZoomActive ? `Zoom ${zoomLevel}x Aktif` : 'Arahkan kursor untuk zoom detail'}</span>
              </div>

              {/* Zoom Scale Selector Control */}
              <div 
                className="absolute top-3 left-3 flex items-center gap-1 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md rounded-xl p-1 shadow-md border border-slate-200/60 dark:border-slate-700/60 z-10"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 px-1 font-mono uppercase">
                  ZOOM
                </span>
                {[1.8, 2.4, 3.0].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setZoomLevel(lvl)}
                    className={`px-1.5 py-0.5 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                      zoomLevel === lvl
                        ? 'bg-gradient-to-r from-blue-700 to-sky-500 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    title={`Pilih perbesaran ${lvl}x`}
                  >
                    {lvl}x
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Guarantees Card */}
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200/60 dark:border-slate-700/60 flex flex-col gap-2.5 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>100% Produk Original Bergaransi Resmi</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-500 shrink-0" />
                <span>Pengiriman Langsung dari Gudang Pusat SerbaAda</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Garansi Retur 7 Hari Bebas Repot</span>
              </div>
            </div>
          </div>

          {/* Product Purchase Module (Right Column) */}
          <div className="flex flex-col justify-between">
            <div>
              {/* Unboxed Metadata Header */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-2 pr-8 sm:pr-0">
                <span className="uppercase font-semibold tracking-wider text-amber-600 dark:text-amber-400">
                  {product.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">SKU: {product.sku}</span>
                <span aria-hidden="true">·</span>
                <span>{product.soldCount} terjual</span>
              </div>

              {/* Title */}
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                {product.title}
              </h2>

              {/* Star Rating & Reviews Count */}
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating)
                          ? 'fill-amber-500 text-amber-500'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  ))}
                  <span className="font-bold text-slate-800 dark:text-slate-100 ml-1 font-mono tabular-nums">
                    {product.rating}
                  </span>
                </div>
                <span className="text-xs text-slate-400">·</span>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-amber-600 underline font-medium"
                >
                  {productReviews.length} Ulasan Transparan
                </button>
              </div>

              {/* Price Row with Direct Price Drop Alert Button */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-2 sm:gap-3">
                  <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
                    Rp {product.price.toLocaleString('id-ID')}
                  </div>
                  {product.originalPrice && (
                    <div className="text-sm text-slate-400 line-through font-mono tabular-nums">
                      Rp {product.originalPrice.toLocaleString('id-ID')}
                    </div>
                  )}
                  <span className="text-xs text-slate-500">/ {product.unit}</span>
                </div>

                {/* Price Drop Alert Trigger Chip near Price */}
                <button
                  type="button"
                  data-testid="price-drop-alert-quick-btn"
                  onClick={() => {
                    setIsNotifyOpen(!isNotifyOpen);
                    setNotifyMsg(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
                    isSubscribed
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-600/70 shadow-amber-500/10'
                      : 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80'
                  }`}
                  title="Price Drop Alert: Dapatkan pemberitahuan email saat harga produk ini turun"
                >
                  {isSubscribed ? (
                    <BellRing className="w-3.5 h-3.5 text-amber-500 animate-bounce" />
                  ) : (
                    <Bell className="w-3.5 h-3.5 text-amber-500" />
                  )}
                  <span>{isSubscribed ? 'Price Alert Aktif' : 'Price Drop Alert'}</span>
                </button>
              </div>

              {/* Real-time Stock Status */}
              <div className="mt-3 flex items-center gap-2 text-xs">
                {isOutOfStock ? (
                  <span className="text-red-500 font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" /> Stok Habis di Gudang
                  </span>
                ) : (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 font-mono tabular-nums">
                    <Package className="w-4 h-4" /> Stok Tersedia: {product.stock} {product.unit}
                  </span>
                )}
              </div>

              {/* Product Comparison, Wishlist & Price Drop Alert Actions */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    isInWishlist(product.id)
                      ? 'bg-rose-500 text-white border-rose-400 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-rose-400 hover:text-rose-600'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${isInWishlist(product.id) ? 'fill-current text-white' : ''}`} />
                  <span>
                    {isInWishlist(product.id) ? '✓ Tersimpan di Wishlist' : '+ Tambah ke Wishlist'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompareProduct(product)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    isComparing(product.id)
                      ? 'bg-sky-500 text-white border-sky-400 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-400 hover:text-sky-600'
                  }`}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>
                    {isComparing(product.id) ? '✓ Terpilih dalam Komparasi' : '+ Bandingkan'}
                  </span>
                </button>

                {/* Dedicated Price Drop Alert Button */}
                <button
                  type="button"
                  data-testid="price-drop-alert-btn"
                  aria-label="Price Drop Alert"
                  onClick={() => {
                    setIsNotifyOpen(!isNotifyOpen);
                    setNotifyMsg(null);
                  }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    isSubscribed
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-600/70 shadow-xs ring-1 ring-amber-400/30'
                      : 'bg-amber-50/80 hover:bg-amber-100 dark:bg-amber-950/30 dark:hover:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/80 hover:border-amber-400'
                  }`}
                  title={isSubscribed ? 'Price Drop Alert Aktif' : 'Price Drop Alert: Langganan notifikasi email saat harga produk ini turun'}
                >
                  {isSubscribed ? (
                    <BellRing className="w-3.5 h-3.5 text-amber-500 animate-bounce" />
                  ) : (
                    <Bell className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  )}
                  <span>
                    {isSubscribed ? '✓ Price Drop Alert Aktif' : 'Price Drop Alert'}
                  </span>
                </button>
              </div>

              {/* Expandable Price Drop Alert / Email Notification Box */}
              <AnimatePresence>
                {isNotifyOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -8 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className="mt-3 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-sky-500/10 dark:from-[#1f170c] dark:via-[#19101d] dark:to-[#0c182c] border border-amber-300/80 dark:border-amber-500/30 shadow-md text-xs space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 text-white flex items-center justify-center shadow-sm">
                          <BellRing className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                              Price Drop Alert
                            </h4>
                            <span className="text-[10px] bg-amber-500/20 text-amber-700 dark:text-amber-300 px-1.5 py-0.2 rounded font-mono font-bold">
                              Email Notification
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Dapatkan notifikasi email otomatis saat harga <strong>{product.title}</strong> mengalami diskon atau penurunan harga.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsNotifyOpen(false)}
                        className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                        title="Tutup panel"
                        aria-label="Tutup panel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {!isSubscribed ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const res = subscribePriceAlert(product.id, notifyEmail, product.title);
                          if (res.success) {
                            setNotifyMsg({ text: res.message });
                          } else {
                            setNotifyMsg({ text: res.message, isError: true });
                          }
                        }}
                        className="space-y-3 pt-1"
                      >
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Alamat Email Penerima Price Drop Alert:
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                            <input
                              type="email"
                              required
                              value={notifyEmail}
                              onChange={(e) => setNotifyEmail(e.target.value)}
                              placeholder="nama@email.com"
                              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white dark:bg-[#0c182c] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                          </div>
                        </div>

                        <div className="p-2.5 rounded-xl bg-white/70 dark:bg-[#0c182c]/70 border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                          <span>Harga patokan saat ini: <strong className="text-slate-900 dark:text-white font-mono">Rp {product.price.toLocaleString('id-ID')}</strong></span>
                          <span className="text-amber-600 dark:text-amber-400 flex items-center gap-1 font-semibold">
                            <TrendingDown className="w-3.5 h-3.5 shrink-0" />
                            Email dikirim jika harga &lt; Rp {product.price.toLocaleString('id-ID')}
                          </span>
                        </div>

                        {notifyMsg && (
                          <div className={`p-2.5 rounded-xl text-[11px] font-medium flex items-center gap-2 ${notifyMsg.isError ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'}`}>
                            {notifyMsg.isError ? (
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            )}
                            <span>{notifyMsg.text}</span>
                          </div>
                        )}

                        <button
                          type="submit"
                          className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                        >
                          <Bell className="w-3.5 h-3.5" />
                          <span>Aktifkan Price Drop Alert</span>
                        </button>
                      </form>
                    ) : (
                      <div className="space-y-3 pt-1">
                        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-3 rounded-xl flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <div>
                              <span className="font-bold text-emerald-800 dark:text-emerald-300 block text-xs">
                                Price Drop Alert Aktif: {currentSubscription?.email}
                              </span>
                              <span className="text-[11px] text-emerald-600 dark:text-emerald-400">
                                Terdaftar pada harga awal Rp {currentSubscription?.initialPrice.toLocaleString('id-ID')} ({currentSubscription?.subscribedAt})
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive simulation to test email and toast alert */}
                        <div className="bg-white/90 dark:bg-[#0c182c]/90 p-3 rounded-xl border border-amber-200/60 dark:border-amber-900/40 space-y-2.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="text-slate-600 dark:text-slate-400 font-medium">Uji kirim notifikasi penurunan harga:</span>
                            <span className="font-mono text-slate-800 dark:text-slate-200 font-bold">
                              Rp {product.price.toLocaleString('id-ID')}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                simulatePriceDrop(product.id, 10);
                                setNotifyMsg({ text: 'Harga berhasil diturunkan 10%! Notifikasi toast dan email telah dikirim secara realtime.' });
                              }}
                              className="py-2 px-3 rounded-xl font-bold text-xs bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 hover:from-red-700 hover:to-amber-700 text-white shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                            >
                              <TrendingDown className="w-3.5 h-3.5" />
                              <span>Simulasi Turun Harga (-10%)</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                const foundAlertEmail = emails.find(e => e.orderId === 'ALERT-' + product.id) || emails[0];
                                if (foundAlertEmail) {
                                  openEmailByOrderId(foundAlertEmail.orderId);
                                } else {
                                  setIsEmailViewerOpen(true);
                                }
                              }}
                              className="py-2 px-3 rounded-xl font-semibold text-xs border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                              title="Buka Inbox Email Notifikasi"
                            >
                              <Inbox className="w-3.5 h-3.5 text-sky-500" />
                              <span>Buka Kotak Masuk Email</span>
                            </button>
                          </div>
                        </div>

                        {notifyMsg && (
                          <div className="p-2.5 rounded-xl text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span>{notifyMsg.text}</span>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (currentSubscription) {
                                unsubscribePriceAlert(product.id, currentSubscription.email);
                                setNotifyMsg({ text: 'Langganan Price Drop Alert telah dihentikan.' });
                              }
                            }}
                            className="text-[11px] text-slate-400 hover:text-red-500 transition-colors underline cursor-pointer"
                          >
                            Hentikan Price Drop Alert
                          </button>

                          <span className="text-[10px] text-slate-400 font-mono">
                            Email & Toast Alert siap
                          </span>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Interactive Tabs */}
              <div className="mt-5 border-b border-slate-200 dark:border-slate-800 flex gap-4 text-xs font-semibold">
                <button
                  onClick={() => setActiveTab('desc')}
                  className={`pb-2 transition-colors relative ${
                    activeTab === 'desc'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Deskripsi
                  {activeTab === 'desc' && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('specs')}
                  className={`pb-2 transition-colors relative ${
                    activeTab === 'specs'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Spesifikasi
                  {activeTab === 'specs' && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-2 transition-colors relative ${
                    activeTab === 'reviews'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Ulasan ({productReviews.length})
                  {activeTab === 'reviews' && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500" />
                  )}
                </button>
              </div>

              {/* Tab Content */}
              <div className="mt-4 max-h-56 overflow-y-auto pr-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeTab === 'desc' && (
                  <p className="whitespace-pre-line">{product.description}</p>
                )}

                {activeTab === 'specs' && (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {Object.entries(product.specifications || {}).map(([key, val]) => (
                      <div key={key} className="py-2 flex justify-between">
                        <span className="text-slate-500 dark:text-slate-400">{key}</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 text-right">{val}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div className="space-y-4">
                    {/* Header with write review button & filters */}
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex gap-1">
                        <button
                          onClick={() => setReviewFilter('all')}
                          className={`px-2 py-1 text-xs rounded-md ${
                            reviewFilter === 'all'
                              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          Semua
                        </button>
                        <button
                          onClick={() => setReviewFilter('5')}
                          className={`px-2 py-1 text-xs rounded-md ${
                            reviewFilter === '5'
                              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 font-semibold'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          ★ 5 Bintang
                        </button>
                      </div>

                      <button
                        onClick={handleOpenReviewModal}
                        className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                        Tulis Ulasan
                      </button>
                    </div>

                    {filteredReviews.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6">
                        Belum ada ulasan untuk filter ini. Jadilah yang pertama memberikan ulasan!
                      </p>
                    ) : (
                      filteredReviews.map((rev) => (
                        <div key={rev.id} className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-800 dark:text-slate-100">
                                {rev.userName}
                              </span>
                              {rev.isVerifiedBuyer && (
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                                  ✓ Pembeli Terverifikasi
                                </span>
                              )}
                            </div>
                            <span className="text-slate-400">{rev.date}</span>
                          </div>

                          <div className="flex items-center gap-1 text-amber-500">
                            {[...Array(rev.rating)].map((_, idx) => (
                              <Star key={idx} className="w-3 h-3 fill-amber-500" />
                            ))}
                          </div>

                          <p className="text-slate-700 dark:text-slate-300">{rev.comment}</p>

                          <div className="pt-1 flex items-center justify-end">
                            <button
                              onClick={() => voteHelpfulReview(product.id, rev.id)}
                              className={`flex items-center gap-1 text-[11px] px-2 py-0.5 rounded transition-colors ${
                                rev.hasUserVoted
                                  ? 'text-amber-600 font-semibold'
                                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                              }`}
                            >
                              <ThumbsUp className="w-3 h-3" />
                              <span>Membantu ({rev.helpfulCount})</span>
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                {/* Quantity Stepper */}
                <div className="flex items-center justify-between sm:justify-start self-start sm:self-auto border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-800">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1 || isOutOfStock}
                    className="px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                  >
                    -
                  </button>
                  <span className="px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock || isOutOfStock}
                    className="px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 transition-colors"
                  >
                    +
                  </button>
                </div>

                {/* Primary Add to Cart / Buy Now */}
                <div className="flex-1 flex flex-wrap sm:flex-nowrap gap-2">
                  <button
                    onClick={() => handleAddToCart(false)}
                    disabled={isOutOfStock}
                    className={`flex-1 py-3 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-sm whitespace-nowrap ${
                      isOutOfStock
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                        : addedAnimation
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950'
                    }`}
                  >
                    {addedAnimation ? (
                      <>
                        <Check className="w-4 h-4" /> Ditambahkan!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" /> Masukkan Troli
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleBuyNow}
                    disabled={isOutOfStock}
                    className="flex-1 sm:flex-none py-3 px-5 rounded-xl font-black text-xs bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white transition-all shadow-md shadow-sky-500/25 disabled:opacity-40 whitespace-nowrap active:scale-95 cursor-pointer"
                  >
                    Beli Sekarang
                  </button>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
