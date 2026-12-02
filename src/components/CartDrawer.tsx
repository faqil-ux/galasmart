import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  ArrowRight, 
  Tag, 
  ShoppingBag, 
  Check, 
  Percent, 
  Truck
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const CartDrawer: React.FC = () => {
  const { 
    isCartOpen, 
    setIsCartOpen, 
    cart, 
    updateCartQuantity, 
    removeFromCart, 
    cartTotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    requestOrderCheckout
  } = useStore();

  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  if (!isCartOpen) return null;

  const FREE_SHIPPING_THRESHOLD = 150000;
  const progressToFreeShipping = Math.min(100, (cartTotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartTotal);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    const res = applyCoupon(couponCode);
    if (res.success) {
      setCouponSuccess(res.message);
      setCouponError('');
      setCouponCode('');
    } else {
      setCouponError(res.message);
      setCouponSuccess('');
    }
  };

  // Discount calculation
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === 'percentage') {
      discountAmount = (cartTotal * appliedCoupon.discountValue) / 100;
      if (appliedCoupon.maxDiscount && discountAmount > appliedCoupon.maxDiscount) {
        discountAmount = appliedCoupon.maxDiscount;
      }
    } else {
      discountAmount = appliedCoupon.discountValue;
    }
  }

  const finalTotal = Math.max(0, cartTotal - discountAmount);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-sm transition-opacity">
      <div className="absolute inset-0" onClick={() => setIsCartOpen(false)} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-sky-100 dark:border-sky-950/80 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <ShoppingBag className="w-5 h-5 text-sky-500 shrink-0" />
              <h2 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base truncate">
                Keranjang Belanja Toko Galas
              </h2>
              <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800 shrink-0">
                {cart.length} item
              </span>
            </div>

            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label="Tutup Keranjang"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress Indicator (Sky Blue & Navy) */}
          <div className="p-4 bg-sky-50/70 dark:bg-[#071329] border-b border-sky-100 dark:border-sky-950/80 text-xs">
            <div className="flex items-center justify-between text-slate-700 dark:text-slate-300 mb-1.5 font-medium">
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-sky-500" />
                {remainingForFreeShipping > 0 ? (
                  <>Tambah <strong className="font-mono tabular-nums text-sky-700 dark:text-sky-300">Rp {remainingForFreeShipping.toLocaleString('id-ID')}</strong> lagi untuk Bebas Ongkir</>
                ) : (
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    ✓ Selamat! Anda Berhak Mendapat Gratis Ongkir Toko Galas
                  </span>
                )}
              </span>
              <span className="font-mono tabular-nums text-[11px] text-slate-500">{Math.round(progressToFreeShipping)}%</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-sky-400 via-sky-500 to-blue-600 h-full rounded-full transition-all duration-300 shadow-sm shadow-sky-500/50"
                style={{ width: `${progressToFreeShipping}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-slate-100 dark:divide-slate-800">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <ShoppingBag className="w-16 h-16 stroke-1 mb-3 text-slate-300 dark:text-slate-700" />
                <h3 className="font-semibold text-slate-700 dark:text-slate-300 text-sm">
                  Keranjang belanja masih kosong
                </h3>
                <p className="text-xs mt-1 text-slate-500 max-w-xs">
                  Ayo temukan beragam sembako, gadget, dan kebutuhan harian terbaik di etalase kami!
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="mt-4 px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold rounded-xl hover:bg-slate-800"
                >
                  Mulai Belanja Sekarang
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.product.id} className="pt-3 first:pt-0 flex gap-3">
                  {/* Thumbnail */}
                  <img
                    src={item.product.image}
                    alt={item.product.title}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-xl object-cover bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-800"
                  />

                  {/* Info */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">
                        {item.product.title}
                      </h4>
                      <p className="text-xs text-sky-600 dark:text-sky-400 font-mono tabular-nums font-bold mt-0.5">
                        Rp {item.product.price.toLocaleString('id-ID')}
                      </p>
                    </div>

                    {/* Quantity Stepper & Remove */}
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-800">
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                          className="px-2 py-0.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                        >
                          -
                        </button>
                        <span className="px-2.5 py-0.5 text-xs font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stock}
                          className="px-2 py-0.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-slate-400 hover:text-red-500 transition-colors p-1"
                        title="Hapus dari keranjang"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Action */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 space-y-4">
              
              {/* Coupon Section */}
              <div>
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs">
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                      <Tag className="w-4 h-4 shrink-0" />
                      <div>
                        <span className="font-bold">{appliedCoupon.code}</span>
                        <span className="text-[11px] block text-emerald-600 dark:text-emerald-500">
                          {appliedCoupon.description}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-slate-400 hover:text-red-500 font-semibold text-xs ml-2"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ketik voucher (cth: SERBAHEMAT)"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        className="flex-1 px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white uppercase placeholder:normal-case focus:outline-none focus:ring-1 focus:ring-amber-500"
                      />
                      <button
                        type="submit"
                        className="px-3 py-2 bg-slate-800 text-white dark:bg-slate-700 dark:hover:bg-slate-600 text-xs font-medium rounded-xl hover:bg-slate-900 transition-colors"
                      >
                        Pakai
                      </button>
                    </div>

                    {/* Quick Voucher Suggestion Chips */}
                    <div className="flex gap-1.5 pt-1 text-[11px]">
                      <button
                        type="button"
                        onClick={() => { setCouponCode('GALASHEMAT'); applyCoupon('GALASHEMAT'); }}
                        className="text-sky-600 dark:text-sky-400 hover:underline font-mono"
                      >
                        + GALASHEMAT (15%)
                      </button>
                      <span className="text-slate-300">·</span>
                      <button
                        type="button"
                        onClick={() => { setCouponCode('GRATISONGKIR'); applyCoupon('GRATISONGKIR'); }}
                        className="text-sky-600 dark:text-sky-400 hover:underline font-mono"
                      >
                        + GRATISONGKIR
                      </button>
                    </div>

                    {couponError && (
                      <p className="text-[11px] text-red-500 mt-1">{couponError}</p>
                    )}
                    {couponSuccess && (
                      <p className="text-[11px] text-emerald-500 mt-1">{couponSuccess}</p>
                    )}
                  </form>
                )}
              </div>

              {/* Price Calculation Summary */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Subtotal Produk</span>
                  <span className="font-mono tabular-nums">Rp {cartTotal.toLocaleString('id-ID')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Potongan Voucher ({appliedCoupon?.code})</span>
                    <span className="font-mono tabular-nums">-Rp {discountAmount.toLocaleString('id-ID')}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-900 dark:text-white font-bold text-sm pt-2 border-t border-sky-100 dark:border-sky-950/80">
                  <span>Total Sementara</span>
                  <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400 font-black text-base">
                    Rp {finalTotal.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Login Notice for Unregistered Customer */}
              {!useStore().isLoggedIn && (
                <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-[11px] text-sky-800 dark:text-sky-300 flex items-center gap-2">
                  <span className="text-base">🔒</span>
                  <span>Belum masuk akun? Anda akan diminta <strong>login atau daftar</strong> saat klik checkout.</span>
                </div>
              )}

              {/* Checkout Button Toko Galas */}
              <button
                onClick={() => {
                  requestOrderCheckout();
                }}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white font-black text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-sky-500/25 active:scale-98 cursor-pointer"
              >
                <span>Lanjut ke Pembayaran Toko Galas</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
