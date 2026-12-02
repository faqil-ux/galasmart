import React, { useState, useEffect } from 'react';
import { 
  X, 
  User as UserIcon, 
  ShieldCheck, 
  Check, 
  LogIn, 
  UserPlus, 
  ArrowRight, 
  Phone, 
  Mail, 
  MapPin, 
  Lock, 
  AlertCircle, 
  CheckCircle2,
  KeyRound,
  Store,
  Receipt,
  Boxes,
  TrendingUp,
  Sparkles,
  Layers
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SYSTEM_ACCOUNTS } from '../data/initialData';
import { UserRole } from '../types';

export const AuthModal: React.FC = () => {
  const { 
    isAuthModalOpen, 
    setIsAuthModalOpen, 
    currentUser, 
    updateUserProfile,
    userRole,
    loginWithCredentials,
    registerUser,
    authModalMode,
    setAuthModalMode,
    authModalNotice,
    setAuthModalNotice,
    switchUserRole,
    setCurrentView
  } = useStore();

  // Login form state - starts empty without revealing passwords
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [detectedRole, setDetectedRole] = useState<{ label: string; role: string; user: any } | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('pembeli123');
  const [regAddress, setRegAddress] = useState('');

  // Profile form state
  const [profName, setProfName] = useState(currentUser.name);
  const [profEmail, setProfEmail] = useState(currentUser.email);
  const [profPhone, setProfPhone] = useState(currentUser.phone);
  const [profAddress, setProfAddress] = useState(currentUser.address);

  useEffect(() => {
    if (isAuthModalOpen) {
      setProfName(currentUser.name);
      setProfEmail(currentUser.email);
      setProfPhone(currentUser.phone);
      setProfAddress(currentUser.address);
    }
  }, [isAuthModalOpen, currentUser]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSubmitting(true);

    const result = loginWithCredentials(loginIdentifier, loginPassword);
    setIsSubmitting(false);

    if (!result.success) {
      setAuthError(result.message);
    }
  };

  // Auto-detect role and fill password automatically as user types "mau login sebagai apa"
  const handleIdentifierChange = (value: string) => {
    setLoginIdentifier(value);
    setAuthError(null);

    const val = value.toLowerCase().trim();
    if (!val) {
      setDetectedRole(null);
      setLoginPassword('');
      return;
    }

    // Role keyword matching
    if (val.includes('kasir') || val === 'pos' || val.includes('cashier')) {
      const acc = SYSTEM_ACCOUNTS.find(a => a.role === 'kasir');
      setDetectedRole({ label: 'Kasir (POS Transaksi Kasir)', role: 'kasir', user: acc?.user });
      setLoginPassword(acc?.password || 'kasir123');
    } else if (val.includes('gudang') || val.includes('staff') || val === 'logistik' || val.includes('warehouse')) {
      const acc = SYSTEM_ACCOUNTS.find(a => a.role === 'staff_gudang');
      setDetectedRole({ label: 'Staff Gudang (Inventaris & Stok)', role: 'staff_gudang', user: acc?.user });
      setLoginPassword(acc?.password || 'gudang123');
    } else if (val.includes('owner') || val.includes('bos') || val.includes('pemilik') || val.includes('owner galas')) {
      const acc = SYSTEM_ACCOUNTS.find(a => a.role === 'owner');
      setDetectedRole({ label: 'Owner (Pemilik Toko & Laporan)', role: 'owner', user: acc?.user });
      setLoginPassword(acc?.password || 'owner123');
    } else if (val.includes('admin') || val.includes('administrator') || val.includes('pengelola')) {
      const acc = SYSTEM_ACCOUNTS.find(a => a.role === 'admin');
      setDetectedRole({ label: 'Administrator Toko & Master Data', role: 'admin', user: acc?.user });
      setLoginPassword(acc?.password || 'admin123');
    } else if (val.includes('pembeli') || val.includes('customer') || val.includes('pelanggan') || val.includes('user') || val.includes('belanja')) {
      const acc = SYSTEM_ACCOUNTS.find(a => a.role === 'customer');
      setDetectedRole({ label: 'Pembeli / Pelanggan Toko', role: 'customer', user: acc?.user });
      setLoginPassword(acc?.password || 'pembeli123');
    } else {
      // Check system accounts by email or phone match
      const matchedAcc = SYSTEM_ACCOUNTS.find(acc => 
        acc.email.toLowerCase() === val || 
        acc.email.split('@')[0].toLowerCase() === val ||
        acc.phone.replace(/[^0-9]/g, '') === val.replace(/[^0-9]/g, '')
      );
      if (matchedAcc) {
        setDetectedRole({ label: matchedAcc.label, role: matchedAcc.role, user: matchedAcc.user });
        setLoginPassword(matchedAcc.password);
      } else {
        setDetectedRole(null);
      }
    }
  };

  const handleSelectRole = (roleKey: string) => {
    const acc = SYSTEM_ACCOUNTS.find(a => a.role === roleKey);
    if (acc) {
      setLoginIdentifier(acc.role === 'staff_gudang' ? 'Staff Gudang' : acc.label.replace('Akun Demo ', ''));
      setDetectedRole({ label: acc.label, role: acc.role, user: acc.user });
      setLoginPassword(acc.password);
      setAuthError(null);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regPhone.trim()) {
      setAuthError('Harap lengkapi nama dan nomor telepon.');
      return;
    }
    registerUser({
      name: regName.trim(),
      phone: regPhone.trim(),
      email: regEmail.trim() || `${regPhone.replace(/\D/g, '')}@galasmart.id`,
      address: regAddress.trim() || 'DKI Jakarta',
      password: regPassword.trim() || 'pembeli123'
    });
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: profName,
      email: profEmail,
      phone: profPhone,
      address: profAddress
    });
    setIsAuthModalOpen(false);
  };

  if (!isAuthModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={() => {
        setIsAuthModalOpen(false);
        setAuthModalNotice(null);
        setAuthError(null);
      }}
    >
      <div 
        className="bg-white dark:bg-[#071329] rounded-3xl max-w-xl w-full p-6 sm:p-7 border border-sky-200 dark:border-sky-900 shadow-2xl relative space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Top Header (Blue Gradient) */}
        <div className="flex items-center justify-between pb-3.5 border-b border-sky-100 dark:border-sky-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-blue-700 via-sky-600 to-cyan-500 text-white shadow-md shadow-sky-500/25">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-display">
                {authModalMode === 'login' && 'Pintu Masuk Akun Toko Galas'}
                {authModalMode === 'register' && 'Daftar Akun Baru Toko Galas'}
                {authModalMode === 'profile' && 'Profil & Pengaturan Akun'}
                {authModalMode === 'switch_role' && 'Portal Dashboard & Ganti Peran Toko Galas'}
              </h3>
              <p className="text-xs text-sky-600 dark:text-sky-400 font-medium">
                {authModalMode === 'switch_role' 
                  ? 'Pilih peran untuk langsung membuka dashboard atau kembali ke katalog belanja'
                  : 'Satu halaman login untuk semua peran: Pembeli, Kasir, Gudang, Owner & Admin'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setIsAuthModalOpen(false);
              setAuthModalNotice(null);
              setAuthError(null);
            }}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notice Banner (misal saat wajib login sebelum checkout) */}
        {authModalNotice && (
          <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-800 dark:text-sky-200 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-sky-500" />
            <div className="flex-1">
              <strong className="block font-bold">Autentikasi Diperlukan!</strong>
              <p className="text-[11px] mt-0.5 leading-relaxed">{authModalNotice}</p>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {authError && (
          <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
            <div className="flex-1">
              <strong className="block font-bold">Gagal Masuk:</strong>
              <p className="text-[11px] mt-0.5">{authError}</p>
            </div>
          </div>
        )}

        {/* Mode Switcher Tabs */}
        {(authModalMode === 'login' || authModalMode === 'register') && (
          <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl text-xs font-bold">
            <button
              type="button"
              onClick={() => { setAuthModalMode('login'); setAuthError(null); }}
              className={`py-2 rounded-xl transition-all cursor-pointer ${
                authModalMode === 'login'
                  ? 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() => { setAuthModalMode('register'); setAuthError(null); }}
              className={`py-2 rounded-xl transition-all cursor-pointer ${
                authModalMode === 'register'
                  ? 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Daftar Pembeli Baru
            </button>
          </div>
        )}

        {/* 1. FORM LOGIN DENGAN PENDETEKSI PERAN & AUTO-FILL KATA SANDI (TANPA MENAMPILKAN PASSWORD) */}
        {authModalMode === 'login' && (
          <div className="space-y-4">
            
            <form onSubmit={handleLoginSubmit} className="space-y-3.5 text-xs">
              
              {/* Field 1: Mau Login Sebagai Apa */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-slate-800 dark:text-slate-200 font-bold flex items-center gap-1.5">
                    <UserIcon className="w-3.5 h-3.5 text-sky-500" />
                    <span>Mau Login Sebagai Apa?</span>
                  </label>
                  <span className="text-[10px] text-sky-600 dark:text-sky-400 font-medium">
                    Ketik peran / nama akun
                  </span>
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-sky-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="Ketik peran: kasir, gudang, owner, admin, atau pembeli..."
                    value={loginIdentifier}
                    onChange={(e) => handleIdentifierChange(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                  />
                </div>

                {/* Status Deteksi Peran Otomatis */}
                {detectedRole ? (
                  <div className="mt-2 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center justify-between text-[11px] animate-in fade-in duration-200">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Peran Terdeteksi: <span className="underline">{detectedRole.label}</span></span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 font-mono text-[10px] font-bold">
                      Password Otomatis Terisi ✓
                    </span>
                  </div>
                ) : loginIdentifier.trim() ? (
                  <p className="mt-1 text-[10px] text-slate-400">
                    Ketik kata kunci: <em>kasir</em>, <em>gudang</em>, <em>owner</em>, <em>admin</em>, atau <em>pembeli</em>
                  </p>
                ) : null}
              </div>

              {/* Pilihan Cepat Role (Tanpa Menampilkan Password Sama Sekali) */}
              <div>
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                  Atau Pilih Cepat Peran Toko Galas:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
                  {[
                    { key: 'customer', label: 'Pembeli', desc: 'Katalog & Belanja', icon: Store, color: 'hover:border-sky-400 text-sky-700 dark:text-sky-300' },
                    { key: 'kasir', label: 'Kasir', desc: 'POS Transaksi Kasir', icon: Receipt, color: 'hover:border-emerald-400 text-emerald-700 dark:text-emerald-300' },
                    { key: 'staff_gudang', label: 'Staff Gudang', desc: 'Inventaris & CRUD', icon: Boxes, color: 'hover:border-cyan-400 text-cyan-700 dark:text-cyan-300' },
                    { key: 'owner', label: 'Owner', desc: 'Pemilik Toko & Tren', icon: TrendingUp, color: 'hover:border-amber-400 text-amber-700 dark:text-amber-300' },
                    { key: 'admin', label: 'Admin', desc: 'Sistem & Master Data', icon: ShieldCheck, color: 'hover:border-blue-400 text-blue-700 dark:text-blue-300' },
                  ].map(r => {
                    const IconComp = r.icon;
                    const isSelected = detectedRole?.role === r.key;
                    return (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => handleSelectRole(r.key)}
                        className={`p-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 ${
                          isSelected 
                            ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-500 dark:border-sky-400 shadow-xs' 
                            : 'bg-slate-50 dark:bg-slate-900/60 border-sky-100 dark:border-sky-900/40 hover:bg-sky-50/50'
                        }`}
                      >
                        <div className="p-1 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 shrink-0">
                          <IconComp className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-800 dark:text-slate-100 truncate">{r.label}</div>
                          <div className="text-[9px] text-slate-400 truncate">{r.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Field 2: Kata Sandi (Otomatis Terisi & Disembunyikan/Masked) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-slate-700 dark:text-slate-300 font-semibold flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-sky-500" />
                    <span>Kata Sandi Akun</span>
                  </label>
                  {loginPassword ? (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>Terisi Otomatis (Aman)</span>
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400">
                      Otomatis saat peran dipilih
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sky-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="Kata sandi akan terisi otomatis sesuai peran..."
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono font-medium focus:outline-none focus:ring-2 focus:ring-sky-500 tracking-widest"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !loginIdentifier.trim()}
                className="w-full py-3 bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-98 mt-2"
              >
                <LogIn className="w-4 h-4" />
                <span>
                  {isSubmitting 
                    ? 'Memeriksa Kredensial...' 
                    : detectedRole 
                    ? `Masuk Sebagai ${detectedRole.label}` 
                    : 'Masuk ke Sistem Toko Galas'}
                </span>
              </button>
            </form>

          </div>
        )}

        {/* 2. FORM REGISTER AKUN PEMBELI BARU */}
        {authModalMode === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Rian Pratama"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                  Nomor HP / WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  placeholder="0812-XXXX-XXXX"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="nama@email.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                Kata Sandi Akun Pembeli
              </label>
              <input
                type="password"
                required
                placeholder="Buat kata sandi minimal 6 karakter..."
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">
                Alamat Rumah Pengiriman
              </label>
              <textarea
                rows={2}
                placeholder="Jl. Mawar No. 10, RT 02/04, Jakarta..."
                value={regAddress}
                onChange={(e) => setRegAddress(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white font-extrabold rounded-xl shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-98"
            >
              <UserPlus className="w-4 h-4" />
              <span>Daftar & Langsung Berbelanja</span>
            </button>
          </form>
        )}

        {/* 3. FORM EDIT PROFIL */}
        {authModalMode === 'profile' && (
          <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
            <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-700 to-cyan-400 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <span className="font-bold text-slate-900 dark:text-white block text-sm">
                  {currentUser.name}
                </span>
                <span className="text-[11px] text-sky-600 dark:text-sky-300 font-mono">
                  Peran Sesi: {userRole.toUpperCase()} · {currentUser.email}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">Nama Tampilan</label>
              <input
                type="text"
                value={profName}
                onChange={(e) => setProfName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">Email</label>
                <input
                  type="email"
                  value={profEmail}
                  onChange={(e) => setProfEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">Nomor Telepon</label>
                <input
                  type="text"
                  value={profPhone}
                  onChange={(e) => setProfPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-700 dark:text-slate-300 mb-1 font-semibold">Alamat Pengiriman</label>
              <textarea
                rows={2}
                value={profAddress}
                onChange={(e) => setProfAddress(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white font-bold rounded-xl shadow-md cursor-pointer"
              >
                Simpan Perubahan
              </button>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(false)}
                className="px-4 py-3 border border-slate-200 dark:border-slate-800 rounded-xl font-bold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </form>
        )}

        {/* 4. MODAL PILIH DASHBOARD & GANTI PERAN */}
        {authModalMode === 'switch_role' && (
          <div className="space-y-3.5 text-xs">
            <p className="text-slate-500 text-xs leading-relaxed">
              Pilih portal yang ingin Anda buka. Anda dapat berpindah peran kapan saja tanpa kehilangan data:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              {/* Card 1: Owner Dashboard */}
              <button
                type="button"
                onClick={() => {
                  switchUserRole('owner');
                  setCurrentView('owner');
                  setIsAuthModalOpen(false);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                  userRole === 'owner'
                    ? 'bg-amber-500/15 border-amber-500/40 ring-2 ring-amber-400/30'
                    : 'bg-white dark:bg-[#0a172c] border-sky-100 dark:border-sky-900/60 hover:border-amber-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-amber-500/20 text-amber-500">
                    <TrendingUp className="w-5 h-5 text-amber-500" />
                  </div>
                  {userRole === 'owner' && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-bold text-[10px]">
                      Peran Aktif
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors">
                    Executive Owner Dashboard
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Grafik penjualan 7 hari Recharts, target revenue & laporan laba.
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400 text-[11px]">
                  <span>Buka Dashboard Owner</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* Card 2: Admin Toko */}
              <button
                type="button"
                onClick={() => {
                  switchUserRole('admin');
                  setCurrentView('admin');
                  setIsAuthModalOpen(false);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                  userRole === 'admin'
                    ? 'bg-blue-500/15 border-blue-500/40 ring-2 ring-blue-400/30'
                    : 'bg-white dark:bg-[#0a172c] border-sky-100 dark:border-sky-900/60 hover:border-sky-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-blue-500/20 text-blue-500">
                    <Layers className="w-5 h-5 text-blue-500" />
                  </div>
                  {userRole === 'admin' && (
                    <span className="px-2 py-0.5 rounded-full bg-blue-500 text-white font-bold text-[10px]">
                      Peran Aktif
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-blue-500 transition-colors">
                    Administrator Toko
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    CRUD produk katalog, kupon diskon & status pesanan konsumen.
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-1 font-bold text-sky-600 dark:text-sky-400 text-[11px]">
                  <span>Buka Admin Toko</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* Card 3: POS Kasir */}
              <button
                type="button"
                onClick={() => {
                  switchUserRole('kasir');
                  setCurrentView('kasir');
                  setIsAuthModalOpen(false);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                  userRole === 'kasir'
                    ? 'bg-emerald-500/15 border-emerald-500/40 ring-2 ring-emerald-400/30'
                    : 'bg-white dark:bg-[#0a172c] border-sky-100 dark:border-sky-900/60 hover:border-emerald-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-500">
                    <Receipt className="w-5 h-5 text-emerald-500" />
                  </div>
                  {userRole === 'kasir' && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white font-bold text-[10px]">
                      Peran Aktif
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors">
                    POS Kasir Toko Galas
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Input transaksi offline kasir, cetak struk QRIS & pembayaran tunai.
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 text-[11px]">
                  <span>Buka POS Kasir</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* Card 4: Staff Gudang */}
              <button
                type="button"
                onClick={() => {
                  switchUserRole('staff_gudang');
                  setCurrentView('staff_gudang');
                  setIsAuthModalOpen(false);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                  userRole === 'staff_gudang'
                    ? 'bg-cyan-500/15 border-cyan-500/40 ring-2 ring-cyan-400/30'
                    : 'bg-white dark:bg-[#0a172c] border-sky-100 dark:border-sky-900/60 hover:border-cyan-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-500">
                    <Boxes className="w-5 h-5 text-cyan-500" />
                  </div>
                  {userRole === 'staff_gudang' && (
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500 text-slate-950 font-bold text-[10px]">
                      Peran Aktif
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-cyan-500 transition-colors">
                    Staff Gudang & Logistik
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Bulk upload CSV stok, peringatan stok menipis & peramalan AI.
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-1 font-bold text-cyan-600 dark:text-cyan-400 text-[11px]">
                  <span>Buka Stok Gudang</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

            </div>

            {/* Card 5: Katalog Toko Pembeli */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-sky-100 dark:border-sky-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-600 text-white shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    Katalog Belanja Pembeli (Customer)
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Tampilan etalase publik Toko Galas: sembako, ATK, perkakas listrik & jajanan.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  switchUserRole('customer');
                  setCurrentView('store');
                  setIsAuthModalOpen(false);
                }}
                className="px-4 py-2 bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white font-bold rounded-xl shadow-xs cursor-pointer hover:opacity-95 whitespace-nowrap self-start sm:self-auto"
              >
                Lihat Katalog
              </button>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setAuthModalMode('login');
                  setAuthError(null);
                }}
                className="text-xs text-sky-600 dark:text-sky-400 hover:underline font-semibold cursor-pointer"
              >
                ← Masuk dengan Email / Password Khusus
              </button>
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl font-bold cursor-pointer text-slate-600 dark:text-slate-300"
              >
                Tutup
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
