import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Truck, 
  CreditCard, 
  ShieldCheck, 
  QrCode, 
  Smartphone, 
  Building2, 
  Lock,
  ArrowRight
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PaymentMethod } from '../types';

export const CheckoutModal: React.FC = () => {
  const { 
    isCheckoutOpen, 
    setIsCheckoutOpen, 
    cart, 
    cartTotal, 
    appliedCoupon, 
    currentUser,
    isLoggedIn,
    setIsAuthModalOpen,
    setAuthModalMode,
    setAuthModalNotice,
    createOrder 
  } = useStore();

  const [customerName, setCustomerName] = useState(currentUser.name);
  const [customerPhone, setCustomerPhone] = useState(currentUser.phone);
  const [customerEmail, setCustomerEmail] = useState(currentUser.email);
  const [street, setStreet] = useState('Jl. Melati No. 42, RT 03 / RW 05');
  const [city, setCity] = useState('Jakarta Selatan');
  const [province, setProvince] = useState('DKI Jakarta');
  const [postalCode, setPostalCode] = useState('12160');
  const [courierNote, setCourierNote] = useState('');

  // Shipping selection
  const [selectedCourier, setSelectedCourier] = useState('jne_reg');
  const shippingOptions = [
    { id: 'jne_reg', name: 'JNE Express Reguler', est: '1 - 2 Hari', cost: 15000 },
    { id: 'sicepat_best', name: 'SiCepat BEST Kilat', est: 'Besok Tiba (1 Hari)', cost: 22000 },
    { id: 'gosend_instant', name: 'GoSend / Grab Instant', est: 'Tiba 3-4 Jam', cost: 28000 },
    { id: 'kargo_truck', name: 'J&T Cargo Hemat', est: '2 - 3 Hari', cost: 35000 }
  ];

  const activeShipping = shippingOptions.find(o => o.id === selectedCourier) || shippingOptions[0];

  // Payment method selection
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris');

  if (!isCheckoutOpen) return null;

  // Wajib Login untuk order
  if (!isLoggedIn) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white dark:bg-[#071329] rounded-3xl max-w-md w-full p-6 text-center space-y-4 border border-sky-200 dark:border-sky-900 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mx-auto text-2xl border border-sky-400/20">
            🔒
          </div>
          <h3 className="font-bold text-lg text-slate-900 dark:text-white font-display">
            Wajib Masuk Akun untuk Melanjutkan Order
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Sesuai ketentuan belanja Toko Galas, pelanggan harus masuk atau mendaftar terlebih dahulu agar pesanan tercatat dengan aman dan dapat dilacak.
          </p>
          <div className="flex gap-2 pt-2">
            <button
              onClick={() => {
                setIsCheckoutOpen(false);
                setAuthModalMode('login');
                setAuthModalNotice('Silakan masuk ke akun atau daftar untuk checkout pesanan.');
                setIsAuthModalOpen(true);
              }}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white font-bold text-xs shadow-md shadow-sky-500/25 cursor-pointer"
            >
              Masuk / Daftar Akun
            </button>
            <button
              onClick={() => setIsCheckoutOpen(false)}
              className="px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Batal
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Calculate discount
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

  const grandTotal = Math.max(0, cartTotal - discountAmount + activeShipping.cost);

  const handleSubmitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    createOrder({
      customerName,
      customerPhone,
      customerEmail,
      street,
      city,
      province,
      postalCode,
      courier: `${activeShipping.name} (${activeShipping.est})`,
      shippingFee: activeShipping.cost,
      paymentMethod,
      note: courierNote
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-500" />
              Selesaikan Pembayaran & Pengiriman
            </h2>
            <p className="text-xs text-slate-500">
              Transaksi dilindungi sistem enkripsi mutakhir dan payment gateway berlisensi BI
            </p>
          </div>
          <button
            onClick={() => setIsCheckoutOpen(false)}
            className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmitCheckout} className="p-4 sm:p-6 space-y-6">
          
          {/* Section 1: Customer Data & Address */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
              <MapPin className="w-4 h-4 text-amber-500" />
              1. Alamat Pengiriman Pelanggan
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Nama Penerima</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Nomor WhatsApp / HP</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Alamat Email (untuk pengiriman Faktur otomatis)</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Alamat Lengkap</label>
                <textarea
                  rows={2}
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Kota / Kabupaten</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-2">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">Provinsi</label>
                  <input
                    type="text"
                    required
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">Kode Pos</label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500 font-mono"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-600 dark:text-slate-400 mb-1">Catatan Khusus Kurir (Opsional)</label>
                <input
                  type="text"
                  placeholder="Contoh: Titip di pos satpam, pagar hitam"
                  value={courierNote}
                  onChange={(e) => setCourierNote(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Courier Selection */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
              <Truck className="w-4 h-4 text-sky-500" />
              2. Pilihan Jasa Pengiriman
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {shippingOptions.map((opt) => (
                <label
                  key={opt.id}
                  className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 cursor-pointer transition-all ${
                    selectedCourier === opt.id
                      ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40 shadow-sm'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="radio"
                      name="shipping"
                      checked={selectedCourier === opt.id}
                      onChange={() => setSelectedCourier(opt.id)}
                      className="accent-sky-500 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white">{opt.name}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{opt.est}</p>
                    </div>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-slate-800 dark:text-slate-200 shrink-0">
                    Rp {opt.cost.toLocaleString('id-ID')}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Section 3: Payment Method Selection */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
              <CreditCard className="w-4 h-4 text-sky-500" />
              3. Integrasi Gateway Pembayaran Pihak Ketiga
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {/* QRIS */}
              <label
                className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'qris'
                    ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'qris'}
                  onChange={() => setPaymentMethod('qris')}
                  className="accent-sky-500"
                />
                <QrCode className="w-5 h-5 text-sky-500 shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-slate-900 dark:text-white">QRIS Real-Time</p>
                  <p className="text-[11px] text-slate-500">GoPay, OVO, BCA, Mandiri, Dana, LinkAja</p>
                </div>
              </label>

              {/* VA BCA */}
              <label
                className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'va_bca'
                    ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'va_bca'}
                  onChange={() => setPaymentMethod('va_bca')}
                  className="accent-sky-500"
                />
                <Building2 className="w-5 h-5 text-blue-600 shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-slate-900 dark:text-white">BCA Virtual Account</p>
                  <p className="text-[11px] text-slate-500">Verifikasi otomatis 24 jam</p>
                </div>
              </label>

              {/* VA Mandiri */}
              <label
                className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'va_mandiri'
                    ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'va_mandiri'}
                  onChange={() => setPaymentMethod('va_mandiri')}
                  className="accent-sky-500"
                />
                <Building2 className="w-5 h-5 text-sky-600 shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-slate-900 dark:text-white">Mandiri Livin' VA</p>
                  <p className="text-[11px] text-slate-500">Bayar via Livin' / ATM</p>
                </div>
              </label>

              {/* E-Wallet (GoPay & Dompet Digital) */}
              <label
                className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all ${
                  paymentMethod === 'gopay'
                    ? 'border-sky-500 bg-sky-50/70 dark:bg-sky-950/40 shadow-sm'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'gopay'}
                  onChange={() => setPaymentMethod('gopay')}
                  className="accent-sky-500"
                />
                <Smartphone className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-slate-900 dark:text-white">GoPay & GoPay Later</p>
                  <p className="text-[11px] text-slate-500">Otorisasi langsung di aplikasi</p>
                </div>
              </label>

              {/* Credit / Debit Card */}
              <label
                className={`p-3 rounded-xl border flex items-center gap-3 cursor-pointer transition-all sm:col-span-2 ${
                  paymentMethod === 'credit_card'
                    ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/30'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'credit_card'}
                  onChange={() => setPaymentMethod('credit_card')}
                  className="accent-sky-500"
                />
                <CreditCard className="w-5 h-5 text-indigo-500 shrink-0" />
                <div className="flex-1">
                  <p className="font-bold text-slate-900 dark:text-white">Kartu Kredit / Debit Online (Visa / Mastercard)</p>
                  <p className="text-[11px] text-slate-500">Dilengkapi 3D-Secure OTP & Enkripsi AES-256 GCM</p>
                </div>
              </label>
            </div>
          </div>

          {/* Order Summary Receipt Box */}
          <div className="p-4 bg-slate-50 dark:bg-[#0c182c] rounded-2xl border border-sky-100 dark:border-sky-900/60 space-y-2 text-xs">
            <h4 className="font-bold text-slate-800 dark:text-slate-100">Ringkasan Pembayaran Toko Galas</h4>
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Subtotal ({cart.length} item)</span>
              <span className="font-mono tabular-nums">Rp {cartTotal.toLocaleString('id-ID')}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                <span>Voucher Diskon ({appliedCoupon?.code})</span>
                <span className="font-mono tabular-nums">-Rp {discountAmount.toLocaleString('id-ID')}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Ongkos Kirim ({activeShipping.name})</span>
              <span className="font-mono tabular-nums">Rp {activeShipping.cost.toLocaleString('id-ID')}</span>
            </div>
            <div className="pt-2 border-t border-sky-100 dark:border-sky-950/80 flex justify-between items-baseline font-bold text-base text-slate-900 dark:text-white">
              <span>Total Tagihan</span>
              <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400 font-black text-xl">
                Rp {grandTotal.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 transition-transform active:scale-98 cursor-pointer"
            >
              <span>Bayar Sekarang (Rp {grandTotal.toLocaleString('id-ID')})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-center text-slate-400 mt-2 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Data pribadi & transaksi Anda dienkripsi secara end-to-end tanpa penyimpanan CVV mentah.
            </p>
          </div>

        </form>
      </div>
    </div>
  );
};
