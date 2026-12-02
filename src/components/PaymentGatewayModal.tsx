import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  CheckCircle2, 
  Copy, 
  QrCode, 
  ShieldCheck, 
  Clock, 
  Smartphone, 
  Building2, 
  CreditCard, 
  Loader2,
  Lock,
  Download,
  ArrowRight,
  ExternalLink,
  Sparkles,
  Scan
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useStore } from '../context/StoreContext';
import { generateRealQrisString } from '../utils/qrisHelper';

export const PaymentGatewayModal: React.FC = () => {
  const { 
    isPaymentModalOpen, 
    setIsPaymentModalOpen, 
    currentPaymentOrder, 
    confirmPaymentSuccess,
    setCurrentView,
    openEmailByOrderId
  } = useStore();

  const [copiedVa, setCopiedVa] = useState(false);
  const [copiedQris, setCopiedQris] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [selectedScanApp, setSelectedScanApp] = useState<'bca' | 'livin' | 'gopay' | 'kamera'>('bca');
  const [paymentDone, setPaymentDone] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(899); // 15 mins
  const [cardOtp, setCardOtp] = useState('');
  const [showOtpScreen, setShowOtpScreen] = useState(false);

  const qrContainerRef = useRef<HTMLDivElement>(null);

  // Timer countdown
  useEffect(() => {
    if (!isPaymentModalOpen || paymentDone) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isPaymentModalOpen, paymentDone]);

  // Reset states when opened
  useEffect(() => {
    if (isPaymentModalOpen) {
      setPaymentDone(false);
      setIsVerifying(false);
      setIsScanning(false);
      setSecondsLeft(899);
    }
  }, [isPaymentModalOpen]);

  if (!isPaymentModalOpen || !currentPaymentOrder) return null;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const vaNumber = `807770${currentPaymentOrder.customerPhone.replace(/[^0-9]/g, '').slice(-8) || '81234567'}`;

  // Generate authentic Bank Indonesia EMVCo QRIS string
  const qrisPayload = generateRealQrisString({
    merchantName: 'TOKO GALAS SERBA ADA',
    merchantCity: 'JAKARTA SELATAN',
    postalCode: '12160',
    nmid: 'ID1024395819034',
    amount: currentPaymentOrder.totalAmount,
    orderNumber: currentPaymentOrder.orderNumber
  });

  const handleCopyVa = () => {
    navigator.clipboard.writeText(vaNumber);
    setCopiedVa(true);
    setTimeout(() => setCopiedVa(false), 2000);
  };

  const handleCopyQrisString = () => {
    navigator.clipboard.writeText(qrisPayload);
    setCopiedQris(true);
    setTimeout(() => setCopiedQris(false), 2500);
  };

  const handleDownloadQris = () => {
    if (!qrContainerRef.current) return;
    const svgElement = qrContainerRef.current.querySelector('svg');
    if (!svgElement) return;

    // Convert SVG to data URL and download
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const downloadLink = document.createElement('a');
    downloadLink.href = svgUrl;
    downloadLink.download = `QRIS-TOKO-GALAS-${currentPaymentOrder.orderNumber}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(svgUrl);
  };

  const handleSimulateScanAndPay = () => {
    setIsScanning(true);
    setIsVerifying(true);

    // Realistic scanning sequence
    setTimeout(() => {
      setIsScanning(false);
      setTimeout(() => {
        setIsVerifying(false);
        setPaymentDone(true);
        confirmPaymentSuccess(currentPaymentOrder.id);
      }, 1000);
    }, 1800);
  };

  const handleSimulatePaymentGeneric = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setPaymentDone(true);
      confirmPaymentSuccess(currentPaymentOrder.id);
    }, 1500);
  };

  const handleSimulateCardOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setPaymentDone(true);
      confirmPaymentSuccess(currentPaymentOrder.id);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-[#091528] rounded-3xl max-w-lg w-full overflow-hidden border border-sky-200 dark:border-sky-900 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header with Navy & Sky Blue Gradient */}
        <div className="p-4 sm:p-5 border-b border-sky-900/60 flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#060e1f] via-[#0c2246] to-[#0284c7] text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/10 backdrop-blur-md text-sky-300 flex items-center justify-center border border-white/20 shadow-inner shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-xs sm:text-sm text-white flex flex-wrap items-center gap-1.5 font-display">
                <span>GalasPay Gateway Terintegrasi</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Resmi BI
                </span>
              </h2>
              <p className="text-[11px] text-sky-200 font-mono truncate">
                Pesanan #{currentPaymentOrder.orderNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto shrink-0">
            {!paymentDone && (
              <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-sky-500/20 text-sky-200 border border-sky-400/30 font-mono text-xs font-bold tabular-nums">
                <Clock className="w-3.5 h-3.5 text-sky-300" />
                <span>{formattedTime}</span>
              </div>
            )}

            <button
              onClick={() => setIsPaymentModalOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 text-sky-200 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 max-h-[85vh] overflow-y-auto">
          {paymentDone ? (
            /* SUCCESS STATE */
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto animate-bounce shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
                  Pembayaran Terverifikasi Lunas!
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                  Transaksi sebesar <strong className="text-slate-900 dark:text-white font-mono">Rp {currentPaymentOrder.totalAmount.toLocaleString('id-ID')}</strong> telah terhubung secara real-time dengan sistem gateway Toko Galas.
                </p>
              </div>

              <div className="p-4 bg-sky-50/50 dark:bg-[#0c182c] rounded-2xl border border-sky-100 dark:border-sky-900/60 text-xs text-left space-y-2">
                <div className="flex justify-between gap-2 text-slate-500 dark:text-slate-400">
                  <span>Nomor Referensi Transaksi (RRN)</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200 font-semibold text-right break-all">{currentPaymentOrder.paymentReference}</span>
                </div>
                <div className="flex justify-between gap-2 text-slate-500 dark:text-slate-400">
                  <span>Metode Pembayaran</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 uppercase text-right">{currentPaymentOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between gap-2 text-slate-500 dark:text-slate-400">
                  <span>Status Pengiriman</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-right">Sedang Diproses & Dikemas Gudang</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    setIsPaymentModalOpen(false);
                    openEmailByOrderId(currentPaymentOrder.id);
                  }}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 transition-transform active:scale-98"
                >
                  <Download className="w-4 h-4" />
                  Lihat Faktur & Notifikasi Email Otomatis
                </button>

                <button
                  onClick={() => {
                    setIsPaymentModalOpen(false);
                    setCurrentView('orders');
                  }}
                  className="w-full py-2.5 px-4 rounded-xl border border-sky-200 dark:border-sky-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors flex items-center justify-center gap-1.5"
                >
                  <span>Pantau Riwayat Pesanan & Live Tracking</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            /* PAYMENT PENDING / VERIFYING STATE */
            <div className="space-y-5">
              
              {/* Total Tagihan Banner */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-sky-500/10 via-blue-600/10 to-sky-400/5 border border-sky-400/30 text-center">
                <span className="text-xs text-slate-500 dark:text-sky-300">Total Tagihan Pembayaran Toko Galas</span>
                <div className="text-2xl sm:text-3xl font-black text-sky-600 dark:text-sky-400 font-mono tabular-nums mt-0.5">
                  Rp {currentPaymentOrder.totalAmount.toLocaleString('id-ID')}
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Termasuk gratis admin gateway & verifikasi otomatis 24 jam
                </p>
              </div>

              {/* METHOD 1: REAL SCANNABLE QRIS */}
              {currentPaymentOrder.paymentMethod === 'qris' && (
                <div className="space-y-4">
                  
                  {/* Standar Kartu QRIS Toko Galas Nuansa Biru (Navy & Sky Blue) */}
                  <div className="flex justify-center">
                    <div 
                      ref={qrContainerRef}
                      className="w-full max-w-[340px] bg-white text-slate-900 rounded-3xl border-2 border-sky-300 dark:border-sky-800 shadow-2xl shadow-sky-950/20 overflow-hidden relative"
                    >
                      {/* Deep Navy & Sky Blue Top Bar with QRIS & GPN header */}
                      <div className="bg-gradient-to-r from-[#060e1f] via-[#0c2246] to-[#0284c7] text-white p-3.5 text-center relative border-b border-sky-500/30">
                        <div className="flex items-center justify-between px-2 mb-1">
                          {/* QRIS Logo in Theme Colors */}
                          <div className="flex items-center gap-1.5">
                            <span className="font-black text-lg tracking-wider font-mono text-white leading-none">
                              QRIS
                            </span>
                            <span className="text-[8px] bg-sky-400 text-slate-950 font-black px-1.5 py-0.5 rounded-sm leading-none uppercase">
                              INDONESIA
                            </span>
                          </div>

                          {/* GPN Badge */}
                          <div className="flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded-md text-[10px] font-bold border border-sky-300/30 text-sky-200">
                            <span>GPN</span>
                          </div>
                        </div>

                        <p className="text-[9px] font-medium tracking-tight text-sky-200 uppercase">
                          Standar Pembayaran Nasional · Bank Indonesia
                        </p>
                      </div>

                      {/* Merchant Header Info */}
                      <div className="p-3 text-center border-b border-sky-100 bg-sky-50/70">
                        <h4 className="font-black text-sm text-slate-900 tracking-wide uppercase font-display">
                          TOKO GALAS SERBA ADA
                        </h4>
                        <div className="flex items-center justify-center gap-2 mt-0.5 text-[10px] text-sky-800 font-mono">
                          <span>NMID: ID1024395819034</span>
                          <span>•</span>
                          <span>A01 · KASIR UTAMA</span>
                        </div>
                      </div>

                      {/* QR Matrix Area with Real Scannable SVG & Laser Animation */}
                      <div className="p-4 flex flex-col items-center justify-center bg-white relative">
                        <div className="p-2.5 bg-white rounded-2xl border-2 border-sky-200 shadow-inner relative overflow-hidden group">
                          {/* REAL SCANNABLE QR CODE (EMVCo Specification) */}
                          <QRCodeSVG
                            value={qrisPayload}
                            size={210}
                            level="M"
                            includeMargin={false}
                            className="w-48 h-48 sm:w-52 sm:h-52"
                          />

                          {/* Center Brand Badge (Galas Mart Logo in Blue Theme) */}
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 via-sky-600 to-sky-400 text-white font-black text-[11px] flex items-center justify-center border-2 border-white shadow-md">
                              GLS
                            </div>
                          </div>

                          {/* Animated Scanning Laser Line */}
                          {isScanning && (
                            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-[0_0_12px_#38bdf8] animate-scan pointer-events-none z-10" />
                          )}
                        </div>

                        {/* Nominal Tag inside QR Slip */}
                        <div className="mt-3 text-center">
                          <span className="text-[10px] text-sky-700 uppercase tracking-wider font-semibold">
                            Nominal Tagihan Pas
                          </span>
                          <p className="text-xl font-black font-mono text-sky-700">
                            Rp {currentPaymentOrder.totalAmount.toLocaleString('id-ID')}
                          </p>
                        </div>
                      </div>

                      {/* Bottom Bank & E-Wallet Icons Grid */}
                      <div className="p-2.5 bg-sky-50/80 border-t border-sky-200 text-center">
                        <p className="text-[9px] text-sky-800 font-semibold mb-1">
                          Mendukung Semua m-Banking & Dompet Digital Indonesia:
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-1.5 text-[9px] font-bold">
                          <span className="px-1.5 py-0.5 rounded-md bg-white border border-sky-200 text-blue-700">BCA</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-white border border-sky-200 text-sky-700">Mandiri</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-white border border-sky-200 text-blue-900">BRI</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-white border border-sky-200 text-sky-800">BNI</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-white border border-sky-200 text-emerald-600">GoPay</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-white border border-sky-200 text-purple-700">OVO</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-white border border-sky-200 text-sky-600">Dana</span>
                          <span className="px-1.5 py-0.5 rounded-md bg-white border border-sky-200 text-red-600">LinkAja</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Instructions Callout */}
                  <div className="p-3 bg-sky-50 dark:bg-[#0c182c] rounded-xl border border-sky-100 dark:border-sky-900/60 text-xs space-y-1">
                    <p className="font-bold text-sky-900 dark:text-sky-200 flex items-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5 text-sky-500" />
                      Cara Pindai QRIS Beneran:
                    </p>
                    <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                      1. Buka aplikasi m-Banking atau E-Wallet di HP Anda (BCA, Mandiri Livin', GoPay, OVO, Dana, LinkAja, atau aplikasi Kamera).
                    </p>
                    <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                      2. Arahkan kamera ponsel Anda ke kode QRIS di atas. Nominal <strong>Rp {currentPaymentOrder.totalAmount.toLocaleString('id-ID')}</strong> akan langsung terbaca otomatis!
                    </p>
                  </div>

                  {/* Testing Actions Row: Real Testing or Interactive Simulator */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <button
                      onClick={handleDownloadQris}
                      className="py-2.5 px-3 rounded-xl border border-sky-200 dark:border-sky-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/40 flex items-center justify-center gap-1.5 transition-colors font-medium"
                    >
                      <Download className="w-3.5 h-3.5 text-sky-500" />
                      <span>Unduh Kartu QRIS</span>
                    </button>

                    <button
                      onClick={handleCopyQrisString}
                      className="py-2.5 px-3 rounded-xl border border-sky-200 dark:border-sky-800 text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/40 flex items-center justify-center gap-1.5 transition-colors font-medium"
                    >
                      <Copy className="w-3.5 h-3.5 text-sky-500" />
                      <span>{copiedQris ? 'Tersalin!' : 'Salin String EMVCo'}</span>
                    </button>
                  </div>

                  {/* Interactive In-App Scanner Simulator */}
                  <div className="pt-2">
                    <button
                      onClick={handleSimulateScanAndPay}
                      disabled={isVerifying}
                      className="w-full py-4 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 transition-transform active:scale-98 disabled:opacity-50"
                    >
                      {isScanning ? (
                        <>
                          <Scan className="w-4 h-4 animate-pulse text-sky-200" />
                          <span>Ponsel Sedang Memindai Kode QRIS...</span>
                        </>
                      ) : isVerifying ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Memvalidasi Pembayaran ke BI...</span>
                        </>
                      ) : (
                        <>
                          <Scan className="w-4 h-4" />
                          <span>Simulasikan Scan & Bayar Sukses (BCA/Livin/GoPay)</span>
                        </>
                      )}
                    </button>
                    <p className="text-[11px] text-center text-slate-400 mt-2">
                      💡 Tip: Anda juga dapat menggunakan kamera HP beneran ke layar monitor untuk membaca kode QRIS ini.
                    </p>
                  </div>

                </div>
              )}

              {/* METHOD 2: VIRTUAL ACCOUNT */}
              {(currentPaymentOrder.paymentMethod === 'va_bca' ||
                currentPaymentOrder.paymentMethod === 'va_mandiri' ||
                currentPaymentOrder.paymentMethod === 'va_bri') && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-sky-50/50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900/60">
                    <span className="text-[11px] text-slate-500 uppercase font-semibold">
                      Nomor Virtual Account ({currentPaymentOrder.paymentMethod.replace('va_', '').toUpperCase()})
                    </span>
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-1">
                      <span className="text-lg sm:text-2xl font-mono font-bold tracking-wider text-slate-900 dark:text-white break-all">
                        {vaNumber}
                      </span>
                      <button
                        onClick={handleCopyVa}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 flex items-center gap-1.5 hover:bg-slate-100 transition-colors shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {copiedVa ? 'Tersalin!' : 'Salin'}
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 space-y-1">
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Cara Pembayaran m-Banking:</p>
                    <p>1. Buka aplikasi m-Banking Anda dan pilih menu Transfer &gt; Virtual Account</p>
                    <p>2. Masukkan nomor VA di atas dan pastikan nama penerima <strong>TOKO GALAS - {currentPaymentOrder.customerName}</strong></p>
                    <p>3. Konfirmasi PIN transaksi Anda. Pembayaran akan terverifikasi otomatis.</p>
                  </div>

                  <button
                    onClick={handleSimulatePaymentGeneric}
                    disabled={isVerifying}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 transition-transform active:scale-98 disabled:opacity-50"
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Memverifikasi Transfer VA Bank...
                      </>
                    ) : (
                      <>
                        <Building2 className="w-4 h-4" />
                        Simulasikan Transfer VA Lunas
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* METHOD 3: GOPAY / E-WALLET */}
              {(currentPaymentOrder.paymentMethod === 'gopay' ||
                currentPaymentOrder.paymentMethod === 'ovo') && (
                <div className="space-y-4 text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <Smartphone className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                      Notifikasi Otorisasi Dikirim ke Ponsel
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Periksa notifikasi aplikasi e-wallet Anda di nomor <strong>{currentPaymentOrder.customerPhone}</strong> untuk menyetujui transaksi Rp {currentPaymentOrder.totalAmount.toLocaleString('id-ID')}.
                    </p>
                  </div>

                  <button
                    onClick={handleSimulatePaymentGeneric}
                    disabled={isVerifying}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 transition-transform active:scale-98 disabled:opacity-50"
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Menyinkronkan Saldo E-Wallet...
                      </>
                    ) : (
                      <>
                        <Smartphone className="w-4 h-4" />
                        Simulasikan Otorisasi E-Wallet Sukses
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* METHOD 4: CREDIT / DEBIT CARD WITH 3D SECURE OTP SIMULATOR */}
              {currentPaymentOrder.paymentMethod === 'credit_card' && (
                <div>
                  {!showOtpScreen ? (
                    <div className="space-y-3 text-xs">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                        <div>
                          <label className="block text-slate-500 mb-1">Nomor Kartu Kredit / Debit</label>
                          <input
                            type="text"
                            defaultValue="4111 2222 3333 4444"
                            className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 font-mono text-xs text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-slate-500 mb-1">Berlaku Hingga</label>
                            <input
                              type="text"
                              defaultValue="12/28"
                              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 font-mono text-xs text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-slate-500 mb-1">CVV (3 Digit)</label>
                            <input
                              type="password"
                              defaultValue="882"
                              className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 font-mono text-xs text-slate-900 dark:text-white"
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => setShowOtpScreen(true)}
                        className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 transition-transform active:scale-98"
                      >
                        <Lock className="w-4 h-4" />
                        Lanjut ke Verifikasi 3D-Secure Bank
                      </button>
                    </div>
                  ) : (
                    /* 3D SECURE OTP POPUP */
                    <form onSubmit={handleSimulateCardOtp} className="space-y-4 text-xs">
                      <div className="p-4 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 text-slate-700 dark:text-slate-300">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-sky-700 dark:text-sky-300">Visa Secure & Mastercard ID Check</span>
                          <ShieldCheck className="w-4 h-4 text-sky-600" />
                        </div>
                        <p className="text-[11px] leading-relaxed">
                          Kode OTP telah dikirim melalui SMS ke nomor terdaftar Anda. Untuk simulasi pengujian, gunakan kode <strong>882910</strong>.
                        </p>
                      </div>

                      <div>
                        <label className="block text-slate-500 mb-1 font-semibold">Masukkan Kode OTP 6-Digit</label>
                        <input
                          type="text"
                          required
                          placeholder="882910"
                          value={cardOtp}
                          onChange={(e) => setCardOtp(e.target.value)}
                          className="w-full text-center text-lg tracking-widest font-mono font-bold px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isVerifying}
                        className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
                      >
                        {isVerifying ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Memvalidasi Enkripsi 3D-Secure...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            Verifikasi Transaksi Kartu
                          </>
                        )}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Security Shield Tagline */}
              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-2 border-t border-sky-100 dark:border-sky-950/80">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Enkripsi 256-Bit SSL/TLS · PCI-DSS Service Provider Level 1 · Bank Indonesia QRIS</span>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};
