import React, { useState, useEffect } from 'react';
import { 
  ArrowRight, 
  ShieldCheck, 
  Truck, 
  RefreshCw, 
  Headphones, 
  Sparkles, 
  Clock, 
  Ticket, 
  ShoppingBag,
  Zap,
  Tag,
  Store,
  CheckCircle2
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HERO_IMAGE } from '../data/initialData';

export const HeroSection: React.FC = () => {
  const { setSelectedCategory, applyCoupon, setIsCartOpen } = useStore();

  // Toko Galas Promo Countdown Timer
  const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 28, seconds: 45 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 4, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const format2 = (n: number) => n.toString().padStart(2, '0');

  return (
    <div className="mx-4 sm:mx-6 lg:mx-8 my-5 space-y-4">
      
      {/* Toko Galas Signature Blue Gradient Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#071329] via-[#0c2e68] to-[#0284c7] text-white rounded-3xl shadow-xl shadow-sky-950/30 border border-sky-400/30">
        
        {/* Background Decorative Mesh & Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={HERO_IMAGE}
            alt="Suasana Toko Galas Serba Ada"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-15 filter brightness-110 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071329]/95 via-[#0c2e68]/85 to-[#0284c7]/80" />
          {/* Subtle glowing radial blurs */}
          <div className="absolute top-0 right-10 w-96 h-96 bg-cyan-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-600/30 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Content Container */}
        <div className="relative z-10 max-w-5xl px-4 sm:px-10 py-6 sm:py-12 flex flex-col justify-center">
          
          {/* Top Badges Strip - Toko Galas Signature */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold mb-3">
            <span className="px-2.5 py-1 rounded-md bg-white text-blue-900 font-black uppercase tracking-wider text-[11px] shadow-sm flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping" />
              TOKO GALAS RESMI
            </span>
            <span className="px-3 py-1 rounded-full bg-black/25 text-white border border-white/20 backdrop-blur-sm flex items-center gap-1.5 text-[11px]">
              <Truck className="w-3.5 h-3.5 text-cyan-300" />
              Gratis Antar Warga Sekitar
            </span>
            <span className="px-3 py-1 rounded-full bg-black/25 text-white border border-white/20 backdrop-blur-sm flex items-center gap-1.5 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-300" />
              100% Produk Asli & SNI
            </span>
          </div>

          {/* Toko Galas Headline */}
          <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white max-w-3xl leading-tight drop-shadow-sm">
            Toko Galas: Pusat Sembako, Alat Tulis & Kelistrikan Lengkap
          </h1>

          {/* Subtitle */}
          <p className="mt-3 text-xs sm:text-sm text-sky-100 max-w-2xl leading-relaxed">
            Pusat belanja kebutuhan harian dan perlengkapan rumah tangga terpercaya khas Toko Galas. Dari beras pulen, minyak goreng, mi instan, buku & pulpen kantor, hingga stop kontak berstandar SNI.
          </p>

          {/* Toko Galas Promo Special Live Box */}
          <div className="mt-6 flex flex-wrap items-center gap-4 bg-black/30 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl border border-sky-400/30 max-w-xl shadow-inner">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-400 to-sky-300 text-slate-950 font-bold shadow-md">
                <Zap className="w-4 h-4 fill-slate-950" />
              </div>
              <div>
                <span className="text-[10px] text-cyan-300 font-bold tracking-wider uppercase block">
                  Promo Spesial Hari Ini
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-white">
                  Klaim Diskon Warga 15%
                </span>
              </div>
            </div>

            {/* Countdown Digits */}
            <div className="flex items-center gap-1 text-xs font-mono font-bold text-white ml-auto">
              <span className="text-[11px] text-sky-200 mr-1 hidden sm:inline">Berakhir:</span>
              <span className="px-2 py-1 bg-[#061124] rounded-lg text-cyan-300 border border-sky-500/30 shadow-inner">
                {format2(timeLeft.hours)}
              </span>
              <span>:</span>
              <span className="px-2 py-1 bg-[#061124] rounded-lg text-cyan-300 border border-sky-500/30 shadow-inner">
                {format2(timeLeft.minutes)}
              </span>
              <span>:</span>
              <span className="px-2 py-1 bg-[#061124] rounded-lg text-cyan-300 border border-sky-500/30 shadow-inner animate-pulse">
                {format2(timeLeft.seconds)}
              </span>
            </div>
          </div>

          {/* Action Group */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#katalog-produk"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-blue-900 hover:bg-sky-50 font-black text-xs sm:text-sm shadow-xl hover:shadow-2xl transition-all transform active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-blue-900" />
              <span>Belanja Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <button
              onClick={() => {
                applyCoupon('GALASHEMAT');
                setIsCartOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 font-extrabold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Ticket className="w-4 h-4 text-slate-950" />
              <span>Klaim Voucher Diskon 15%</span>
            </button>
          </div>

          {/* 4 Feature Points Toko Galas */}
          <div className="mt-8 pt-6 border-t border-white/20 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-sky-100 font-medium">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>100% Produk Asli & SNI</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>Gratis Antar Warga Sekitar</span>
            </div>
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>Garansi Tukar Jika Rusak</span>
            </div>
            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>Pelayanan Warga Ramah 24 Jam</span>
            </div>
          </div>

        </div>
      </section>

      {/* Toko Galas Category Quick Filter Strip */}
      <section className="bg-white dark:bg-[#0c182c] rounded-2xl p-4 sm:p-5 border border-sky-100 dark:border-sky-900/60 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800/80 mb-3">
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h2 className="font-bold text-sm text-slate-900 dark:text-white">
              Kategori Pilihan Toko Galas
            </h2>
          </div>
          <span className="text-[11px] text-slate-400">
            Pilih kategori untuk melihat katalog
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 sm:gap-3 text-center">
          {[
            { id: 'sembako', label: 'Sembako & Mie', icon: '🍚', bg: 'bg-amber-500/10 text-amber-600' },
            { id: 'alat-tulis', label: 'Alat Tulis ATK', icon: '✏️', bg: 'bg-blue-500/10 text-blue-600' },
            { id: 'listrik', label: 'Listrik & Kabel', icon: '⚡', bg: 'bg-sky-500/10 text-sky-600' },
            { id: 'snack', label: 'Jajan & Snack', icon: '🍪', bg: 'bg-emerald-500/10 text-emerald-600' },
            { id: 'minuman', label: 'Minuman Segar', icon: '🥤', bg: 'bg-cyan-500/10 text-cyan-600' },
            { id: 'perawatan', label: 'Sabun & Mandi', icon: '🧼', bg: 'bg-indigo-500/10 text-indigo-600' },
            { id: 'rumah-tangga', label: 'Alat Rumah', icon: '🧹', bg: 'bg-purple-500/10 text-purple-600' },
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id as any);
                const el = document.getElementById('katalog-produk');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex flex-col items-center justify-center p-2.5 rounded-2xl hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-transform active:scale-95 group cursor-pointer"
            >
              <div className={`w-12 h-12 rounded-2xl ${cat.bg} flex items-center justify-center text-xl shadow-xs group-hover:scale-110 transition-transform mb-1.5 border border-transparent group-hover:border-sky-300`}>
                {cat.icon}
              </div>
              <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors leading-tight">
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </section>

    </div>
  );
};
