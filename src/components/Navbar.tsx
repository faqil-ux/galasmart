import React, { useState, useRef, useEffect } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Moon, 
  Sun, 
  Bell, 
  Mail, 
  User as UserIcon,
  X,
  LogOut,
  LogIn,
  Store,
  Receipt,
  Boxes,
  TrendingUp,
  ShieldCheck,
  ArrowLeftRight,
  Heart,
  Mic,
  MicOff,
  LayoutDashboard,
  Layers,
  Clock,
  ChevronRight
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UserRole } from '../types';

interface NavbarProps {
  onOpenNotifications: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenNotifications }) => {
  const {
    darkMode,
    toggleDarkMode,
    cartItemCount,
    setIsCartOpen,
    unreadNotificationCount,
    currentView,
    setCurrentView,
    userRole,
    switchUserRole,
    searchQuery,
    setSearchQuery,
    currentUser,
    isLoggedIn,
    logoutUser,
    setIsAuthModalOpen,
    setAuthModalMode,
    setAuthModalNotice,
    setIsEmailViewerOpen,
    comparisonProducts,
    setIsComparisonModalOpen,
    wishlistCount,
    setIsWishlistOpen
  } = useStore();

  const roleBadgeMap: Record<UserRole, { label: string; bg: string; text: string }> = {
    customer: { label: 'Pelanggan', bg: 'bg-sky-500/20 border-sky-400/30', text: 'text-sky-300' },
    kasir: { label: 'Kasir POS', bg: 'bg-emerald-500/20 border-emerald-400/30', text: 'text-emerald-300' },
    staff_gudang: { label: 'Staff Gudang', bg: 'bg-cyan-500/20 border-cyan-400/30', text: 'text-cyan-300' },
    owner: { label: 'Owner', bg: 'bg-amber-500/20 border-amber-400/30', text: 'text-amber-300' },
    admin: { label: 'Admin Toko', bg: 'bg-blue-500/20 border-blue-400/30', text: 'text-blue-300' }
  };

  // Web Speech API Voice-to-Text Input State
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // cleanup
        }
      }
    };
  }, []);

  const handleToggleVoiceSearch = () => {
    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      setIsListening(false);
      setVoiceNotice(null);
      return;
    }

    const SpeechRecognition =
      typeof window !== 'undefined'
        ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition)
        : null;

    if (!SpeechRecognition) {
      setVoiceNotice('Browser belum mendukung Web Speech API. Coba gunakan Google Chrome atau Edge.');
      setTimeout(() => setVoiceNotice(null), 4000);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'id-ID';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceNotice('Mendengarkan... Silakan sebutkan barang yang Anda cari (contoh: minyak goreng, pulpen)');
      };

      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0]?.transcript)
          .join('');
        if (transcript) {
          setSearchQuery(transcript);
          if (currentView !== 'store') {
            setCurrentView('store');
          }
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setVoiceNotice('Izin mikrofon ditolak. Izinkan mikrofon di pengaturan browser.');
        } else if (event.error === 'no-speech') {
          setVoiceNotice('Tidak ada suara terdeteksi. Silakan klik mikrofon dan coba lagi.');
        } else {
          setVoiceNotice(`Pencarian suara: ${event.error}`);
        }
        setIsListening(false);
        setTimeout(() => setVoiceNotice(null), 3500);
      };

      recognition.onend = () => {
        setIsListening(false);
        setTimeout(() => setVoiceNotice(null), 1500);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Speech recognition start failed', err);
      setIsListening(false);
      setVoiceNotice('Gagal memulai mikrofon. Silakan coba lagi.');
      setTimeout(() => setVoiceNotice(null), 3000);
    }
  };

  const handleOpenLogin = () => {
    setAuthModalMode('login');
    setAuthModalNotice(null);
    setIsAuthModalOpen(true);
  };

  const handleOpenRegister = () => {
    setAuthModalMode('register');
    setAuthModalNotice(null);
    setIsAuthModalOpen(true);
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/95 dark:bg-[#070e1c]/95 border-b border-sky-100 dark:border-sky-950/60 shadow-xs transition-colors">
      
      {/* Top Utility Bar (Gradasi Biru Toko Galas) */}
      <div className="bg-gradient-to-r from-[#071329] via-[#0c234a] to-[#0284c7] text-white text-[11px] py-1.5 px-4 sm:px-6 lg:px-8 border-b border-sky-400/20">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          
          <div className="hidden sm:flex items-center gap-3 text-sky-200">
            <span className="flex items-center gap-1 font-semibold text-white">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />
              Toko Galas (GALAS Mart)
            </span>
            <span>·</span>
            <span className="text-sky-200/90">Warisan Berniaga Nusantara</span>
            <span>·</span>
            <span className="text-cyan-200 font-medium flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-cyan-300" />
              Jaminan 100% Produk Asli & SNI
            </span>
          </div>

          {/* Right Top Links: Email Faktur, Theme Toggle, & Login / User Info */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end">
            
            {/* Email Invoices Trigger */}
            <button
              onClick={() => setIsEmailViewerOpen(true)}
              className="hidden md:flex items-center gap-1 text-sky-200 hover:text-white transition-colors cursor-pointer"
            >
              <Mail className="w-3 h-3 text-sky-300" />
              <span>Faktur Email</span>
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="text-sky-200 hover:text-white cursor-pointer"
              title="Ganti Tema Tampilan"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-sky-300" />}
            </button>

            {/* Customer Login / User Profile Indicator (Single Login Portal) */}
            {isLoggedIn ? (
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <div className={`px-2 py-0.5 rounded-md border text-[10px] font-bold font-mono ${roleBadgeMap[userRole].bg} ${roleBadgeMap[userRole].text}`}>
                  {roleBadgeMap[userRole].label}
                </div>
                <button
                  onClick={() => {
                    setAuthModalMode('profile');
                    setIsAuthModalOpen(true);
                  }}
                  className="flex items-center gap-1 font-bold text-white hover:text-sky-200 cursor-pointer"
                  title="Lihat Profil Akun"
                >
                  <UserIcon className="w-3 h-3 text-cyan-300 shrink-0" />
                  <span className="max-w-[100px] sm:max-w-[130px] truncate">{currentUser.name}</span>
                </button>
                <button
                  onClick={logoutUser}
                  className="text-sky-200 hover:text-red-300 text-[10px] cursor-pointer ml-1 underline"
                  title="Keluar dari akun dan ganti sesi"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 font-bold">
                <button
                  onClick={handleOpenLogin}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer text-xs transition-colors flex items-center gap-1 border border-white/20"
                >
                  <LogIn className="w-3 h-3 text-cyan-300" />
                  <span>Masuk Akun</span>
                </button>
                <button
                  onClick={handleOpenRegister}
                  className="text-sky-200 hover:text-white cursor-pointer text-xs"
                >
                  Daftar
                </button>
              </div>
            )}

          </div>

        </div>
      </div>

      {/* Main Header Bar (Logo Toko Galas + Search Bar Biru + Troli + Notif) */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-3.5 flex flex-wrap md:flex-nowrap items-center justify-between gap-x-2 gap-y-2.5 sm:gap-4">
        
        {/* Logo Ciri Khas Toko Galas (Blue Gradient) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          <button
            onClick={() => setCurrentView('store')}
            className="text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2 sm:gap-2.5 focus-visible:outline-none group cursor-pointer text-left"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-[#0284c7] via-[#0369a1] to-[#0b1c38] text-white font-black flex items-center justify-center text-xs tracking-wider shadow-md shadow-sky-500/25 group-hover:scale-105 transition-transform border border-sky-400/30 shrink-0">
              GLS
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className="font-display font-black text-base sm:text-xl tracking-tight text-slate-950 dark:text-white whitespace-nowrap">
                  TOKO <span className="text-[#0284c7] dark:text-sky-400">GALAS</span>
                </span>
                <span className="px-1.5 py-0.2 rounded bg-gradient-to-r from-blue-700 to-sky-500 text-white text-[9px] font-black uppercase tracking-wider shadow-xs">
                  RESMI
                </span>
              </div>
              <span className="text-[9px] sm:text-[10px] text-slate-400 block -mt-0.5 sm:-mt-1 font-medium truncate max-w-[140px] sm:max-w-none">
                Pusat Sembako, ATK & Listrik Warga
              </span>
            </div>
          </button>
        </div>

        {/* Central Search Bar (Biru Gradasi) */}
        <div className="order-3 md:order-2 w-full md:w-auto md:flex-1 max-w-2xl mx-0 md:mx-4 lg:mx-6">
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="Cari kebutuhan Toko Galas: minyak, buku tulis, pulpen, kabel charger..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-24 py-2.5 bg-slate-100 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-2xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284c7] shadow-inner"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-20 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                title="Hapus pencarian"
                aria-label="Hapus pencarian"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}

            {/* Voice-to-Text Input (Web Speech API) */}
            <button
              type="button"
              onClick={handleToggleVoiceSearch}
              className={`absolute right-10 p-2 rounded-xl transition-all cursor-pointer ${
                isListening
                  ? 'bg-rose-500 text-white ring-4 ring-rose-500/30 animate-pulse shadow-md'
                  : 'text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
              title={isListening ? 'Hentikan pencarian suara' : 'Cari lewat Suara (Web Speech API)'}
              aria-label="Pencarian Suara"
            >
              {isListening ? (
                <MicOff className="w-4 h-4 text-white" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>

            {/* Tombol Search Standar */}
            <button
              type="button"
              onClick={() => {
                if (currentView !== 'store') setCurrentView('store');
              }}
              className="absolute right-1.5 p-2 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white shadow-sm transition-transform active:scale-95 cursor-pointer"
              title="Cari Produk"
              aria-label="Cari Produk"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Voice Status Interactive Notification Popup */}
            {voiceNotice && (
              <div className="absolute -bottom-9 left-0 right-0 z-50 px-3 py-1.5 bg-slate-900/95 dark:bg-slate-800/95 text-white text-[11px] rounded-xl flex items-center justify-between shadow-xl backdrop-blur-md border border-slate-700 animate-in fade-in slide-in-from-top-1">
                <div className="flex items-center gap-2 truncate pr-2">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${isListening ? 'bg-rose-500 animate-ping' : 'bg-amber-400'}`} />
                  <span className="truncate">{voiceNotice}</span>
                </div>
                {isListening && (
                  <button
                    type="button"
                    onClick={handleToggleVoiceSearch}
                    className="text-[10px] text-rose-300 hover:text-rose-100 font-bold shrink-0 underline cursor-pointer"
                  >
                    Selesai
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Quick Search Tags */}
          <div className="hidden sm:flex items-center gap-2 mt-1 text-[11px] text-slate-400 overflow-x-auto no-scrollbar">
            <span>Populer:</span>
            {['Minyak Goreng', 'Buku Tulis SiDu', 'Kabel GaN 100W', 'Pulpen AE7', 'Indomie Goreng'].map(kw => (
              <button
                key={kw}
                onClick={() => {
                  setSearchQuery(kw);
                  if (currentView !== 'store') setCurrentView('store');
                }}
                className="hover:text-sky-600 dark:hover:text-sky-400 whitespace-nowrap cursor-pointer transition-colors"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>

        {/* Right Actions: Cart & Notifications */}
        <div className="order-2 md:order-3 flex items-center gap-1 sm:gap-2.5 lg:gap-3 shrink-0">
          
          {/* Notifications Bell */}
          <button
            onClick={onOpenNotifications}
            aria-label="Notifikasi Toko"
            className="relative p-2 sm:p-2.5 text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-slate-800 rounded-2xl transition-colors cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationCount > 0 && (
              <span className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 px-1.5 py-0.5 text-[10px] font-bold text-white bg-blue-600 rounded-full font-mono leading-none">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Wishlist Sidebar Trigger Button */}
          <button
            onClick={() => setIsWishlistOpen(true)}
            aria-label="Daftar Keinginan (Wishlist)"
            title="Buka Daftar Keinginan / Wishlist"
            className="relative p-2 sm:p-2.5 text-slate-600 dark:text-slate-300 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-2xl transition-colors cursor-pointer"
          >
            <Heart className={`w-5 h-5 ${wishlistCount > 0 ? 'text-rose-500 fill-rose-500/20' : ''}`} />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 px-1.5 py-0.5 text-[10px] font-bold text-white bg-rose-500 rounded-full font-mono leading-none shadow-xs">
                {wishlistCount}
              </span>
            )}
          </button>

          {/* Comparison Modal Trigger Button */}
          {comparisonProducts.length > 0 && (
            <button
              onClick={() => setIsComparisonModalOpen(true)}
              aria-label="Komparasi Produk"
              title="Bandingkan Produk Terpilih (Maks. 3)"
              className="relative p-2 sm:p-2.5 text-sky-600 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50 rounded-2xl transition-colors cursor-pointer border border-sky-400/40"
            >
              <ArrowLeftRight className="w-4 h-4 sm:w-5 sm:h-5 text-sky-500" />
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 text-[10px] font-bold text-white bg-sky-500 rounded-full font-mono leading-none shadow-xs">
                {comparisonProducts.length}
              </span>
            </button>
          )}

          {/* Tombol Cepat Dashboard / Katalog Belanja */}
          {currentView === 'store' ? (
            <button
              onClick={() => {
                if (userRole === 'owner') setCurrentView('owner');
                else if (userRole === 'admin') setCurrentView('admin');
                else if (userRole === 'kasir') setCurrentView('kasir');
                else if (userRole === 'staff_gudang') setCurrentView('staff_gudang');
                else {
                  setAuthModalMode('switch_role');
                  setIsAuthModalOpen(true);
                }
              }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white font-bold text-xs rounded-2xl shadow-md shadow-sky-500/25 active:scale-95 transition-all cursor-pointer border border-sky-400/30"
              title="Buka Dashboard Pengelola / Ganti Peran"
            >
              <LayoutDashboard className="w-4 h-4 text-cyan-200" />
              <span className="hidden sm:inline">
                {userRole !== 'customer' ? `Dashboard ${roleBadgeMap[userRole].label}` : 'Dashboard'}
              </span>
            </button>
          ) : (
            <button
              onClick={() => setCurrentView('store')}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-sky-700 dark:text-sky-300 font-bold text-xs rounded-2xl shadow-xs active:scale-95 transition-all cursor-pointer border border-sky-200 dark:border-sky-800"
              title="Kembali ke Etalase Katalog Belanja Toko Galas"
            >
              <Store className="w-4 h-4 text-sky-500" />
              <span className="hidden sm:inline">Katalog Belanja</span>
            </button>
          )}

          {/* Toko Galas Shopping Cart Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            aria-label="Keranjang Belanja"
            className="relative flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 sm:py-2.5 bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-sky-400 text-white font-bold text-xs rounded-2xl transition-all shadow-md shadow-sky-500/25 active:scale-95 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden md:inline">Keranjang</span>
            <span className="min-w-5 h-5 px-1 rounded-full bg-white text-blue-900 font-black flex items-center justify-center text-[10px] font-mono shadow-xs">
              {cartItemCount}
            </span>
          </button>

        </div>

      </div>

      {/* STRIP NAVIGASI GLOBAL TOKO & DASHBOARD (Memastikan Pengguna Bisa Kembali ke Dashboard Kapan Saja) */}
      <div className="bg-slate-50/95 dark:bg-[#061021]/95 border-t border-sky-100 dark:border-sky-950/70 px-4 sm:px-6 lg:px-8 py-1.5 overflow-x-auto no-scrollbar shadow-inner">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-1 sm:gap-1.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden lg:inline mr-1">
              Navigasi:
            </span>

            {/* 1. Katalog Toko */}
            <button
              onClick={() => setCurrentView('store')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                currentView === 'store'
                  ? 'bg-blue-600 text-white shadow-xs ring-1 ring-blue-400/40'
                  : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-sky-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Katalog Belanja</span>
            </button>

            {/* 2. Executive Owner Dashboard */}
            <button
              onClick={() => {
                switchUserRole('owner');
                setCurrentView('owner');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                currentView === 'owner'
                  ? 'bg-gradient-to-r from-amber-600 to-amber-500 text-white shadow-xs ring-1 ring-amber-300/40'
                  : 'text-slate-600 dark:text-slate-300 hover:text-amber-500 hover:bg-amber-500/10'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
              <span>Owner Dashboard</span>
            </button>

            {/* 3. Admin CRUD */}
            <button
              onClick={() => {
                switchUserRole('admin');
                setCurrentView('admin');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                currentView === 'admin'
                  ? 'bg-gradient-to-r from-blue-700 to-sky-600 text-white shadow-xs ring-1 ring-sky-300/40'
                  : 'text-slate-600 dark:text-slate-300 hover:text-sky-500 hover:bg-sky-500/10'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-sky-500" />
              <span>Admin Toko</span>
            </button>

            {/* 4. POS Kasir */}
            <button
              onClick={() => {
                switchUserRole('kasir');
                setCurrentView('kasir');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                currentView === 'kasir'
                  ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-xs ring-1 ring-emerald-300/40'
                  : 'text-slate-600 dark:text-slate-300 hover:text-emerald-500 hover:bg-emerald-500/10'
              }`}
            >
              <Receipt className="w-3.5 h-3.5 text-emerald-500" />
              <span>POS Kasir</span>
            </button>

            {/* 5. Staff Gudang */}
            <button
              onClick={() => {
                switchUserRole('staff_gudang');
                setCurrentView('staff_gudang');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                currentView === 'staff_gudang'
                  ? 'bg-gradient-to-r from-cyan-600 to-cyan-500 text-white shadow-xs ring-1 ring-cyan-300/40'
                  : 'text-slate-600 dark:text-slate-300 hover:text-cyan-500 hover:bg-cyan-500/10'
              }`}
            >
              <Boxes className="w-3.5 h-3.5 text-cyan-500" />
              <span>Stok Gudang</span>
            </button>

            {/* 6. Riwayat Pesanan */}
            <button
              onClick={() => setCurrentView('orders')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                currentView === 'orders'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-sky-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Pesanan</span>
            </button>
          </div>

          {/* Indikator Status View Aktif & Portal Cepat */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline text-[11px] text-slate-400 font-mono">Status:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-700 dark:text-sky-300 font-bold text-[11px] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
              <span>
                {currentView === 'store' && '🛒 Katalog Belanja'}
                {currentView === 'owner' && '👑 Executive Owner'}
                {currentView === 'admin' && '⚙️ Admin Toko'}
                {currentView === 'kasir' && '📠 POS Kasir'}
                {currentView === 'staff_gudang' && '📦 Stok Gudang'}
                {currentView === 'orders' && '📋 Lacak Pesanan'}
              </span>
            </span>

            <button
              onClick={() => {
                setAuthModalMode('switch_role');
                setIsAuthModalOpen(true);
              }}
              className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline font-semibold cursor-pointer hidden md:inline ml-1"
            >
              Ganti Peran
            </button>
          </div>

        </div>
      </div>

    </header>
  );
};
