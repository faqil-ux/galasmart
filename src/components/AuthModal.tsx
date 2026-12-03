import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  User as UserIcon, 
  ShieldCheck, 
  LogIn, 
  UserPlus, 
  ArrowRight, 
  Mail, 
  Lock, 
  AlertCircle, 
  KeyRound,
  Store,
  Receipt,
  Boxes,
  TrendingUp,
  Sparkles,
  Layers,
  Eye,
  EyeOff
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
    isLoggedIn,
    loginWithCredentials,
    registerUser,
    authModalMode,
    setAuthModalMode,
    authTargetRole,
    setAuthTargetRole,
    authModalNotice,
    setAuthModalNotice,
    requestRoleAccess,
    setCurrentView
  } = useStore();

  const passwordInputRef = useRef<HTMLInputElement>(null);

  // Login form state - password always starts empty and is never auto-filled
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [detectedRole, setDetectedRole] = useState<{ label: string; role: UserRole; user: any } | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regAddress, setRegAddress] = useState('');

  // Profile form state
  const [profName, setProfName] = useState(currentUser.name);
  const [profEmail, setProfEmail] = useState(currentUser.email);
  const [profPhone, setProfPhone] = useState(currentUser.phone);
  const [profAddress, setProfAddress] = useState(currentUser.address);

  const getRoleDisplayInput = (role: UserRole): string => {
    if (role === 'customer') return 'Pembeli';
    if (role === 'kasir') return 'Kasir';
    if (role === 'staff_gudang') return 'Staff Gudang';
    if (role === 'owner') return 'Owner';
    return 'Admin';
  };

  useEffect(() => {
    if (isAuthModalOpen) {
      setProfName(currentUser.name);
      setProfEmail(currentUser.email);
      setProfPhone(currentUser.phone);
      setProfAddress(currentUser.address);
      setShowLoginPassword(false);
      setShowRegPassword(false);
      setAuthError(null);
    } else {
      setLoginPassword('');
      setShowLoginPassword(false);
      setShowRegPassword(false);
    }
  }, [isAuthModalOpen, currentUser]);

  useEffect(() => {
    if (isAuthModalOpen && authModalMode === 'login' && authTargetRole) {
      const acc = SYSTEM_ACCOUNTS.find(a => a.role === authTargetRole);
      if (acc) {
        setLoginIdentifier(getRoleDisplayInput(acc.role));
        setDetectedRole({ label: acc.label, role: acc.role, user: acc.user });
        setLoginPassword('');
        setAuthError(null);
        setTimeout(() => passwordInputRef.current?.focus(), 60);
      }
    }
  }, [isAuthModalOpen, authModalMode, authTargetRole]);

  const handleCloseModal = () => {
    setIsAuthModalOpen(false);
    setAuthModalNotice(null);
    setAuthTargetRole(null);
    setAuthError(null);
    setLoginPassword('');
    setShowLoginPassword(false);
    setShowRegPassword(false);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSubmitting(true);

    const result = await loginWithCredentials(
      loginIdentifier,
      loginPassword,
      detectedRole?.role
    );
    setIsSubmitting(false);

    if (!result.success) {
      setAuthError(result.message);
    }
  };

  // Auto-detect role label ONLY as user types "mau login sebagai apa" (never auto-fill password)
  const handleIdentifierChange = (value: string) => {
    setLoginIdentifier(value);
    setAuthError(null);
    setAuthTargetRole(null);

    const val = value.toLowerCase().trim();
    if (!val) {
      setDetectedRole(null);
      return;
    }

    if (val.includes('kasir') || val === 'pos' || val.includes('cashier')) {
      const acc = SYSTEM_ACCOUNTS.find(a => a.role === 'kasir');
      setDetectedRole({ label: acc?.label || 'Kasir (POS Transaksi)', role: 'kasir', user: acc?.user });
    } else if (val.includes('gudang') || val.includes('staff') || val === 'logistik' || val.includes('warehouse')) {
      const acc = SYSTEM_ACCOUNTS.find(a => a.role === 'staff_gudang');
      setDetectedRole({ label: acc?.label || 'Staff Gudang (CRUD Stok & Barang)', role: 'staff_gudang', user: acc?.user });
    } else if (val.includes('owner') || val.includes('bos') || val.includes('pemilik')) {
      const acc = SYSTEM_ACCOUNTS.find(a => a.role === 'owner');
      setDetectedRole({ label: acc?.label || 'Owner (Grafik Realtime)', role: 'owner', user: acc?.user });
    } else if (val.includes('admin') || val.includes('administrator') || val.includes('pengelola')) {
      const acc = SYSTEM_ACCOUNTS.find(a => a.role === 'admin');
      setDetectedRole({ label: acc?.label || 'Admin (Akses Penuh Toko)', role: 'admin', user: acc?.user });
    } else if (val.includes('pembeli') || val.includes('customer') || val.includes('pelanggan')) {
      const acc = SYSTEM_ACCOUNTS.find(a => a.role === 'customer');
      setDetectedRole({ label: acc?.label || 'Pembeli (Customer)', role: 'customer', user: acc?.user });
    } else {
      const normalizedPhone = val.replace(/[^0-9]/g, '');
      const matchedAcc = SYSTEM_ACCOUNTS.find(
        acc =>
          acc.email.toLowerCase() === val ||
          acc.user.email.toLowerCase() === val ||
          acc.user.name.toLowerCase() === val ||
          acc.email.split('@')[0].toLowerCase() === val ||
          (normalizedPhone.length >= 6 && acc.phone.replace(/[^0-9]/g, '') === normalizedPhone)
      );
      if (matchedAcc) {
        setDetectedRole({ label: matchedAcc.label, role: matchedAcc.role, user: matchedAcc.user });
      } else {
        setDetectedRole(null);
      }
    }
  };

  // Selecting a role sets the role target and clears password so only someone who knows it can enter
  const handleSelectRole = (roleKey: UserRole) => {
    const acc = SYSTEM_ACCOUNTS.find(a => a.role === roleKey);
    if (acc) {
      setAuthTargetRole(acc.role);
      setLoginIdentifier(getRoleDisplayInput(acc.role));
      setDetectedRole({ label: acc.label, role: acc.role, user: acc.user });
      setLoginPassword('');
      setAuthError(null);
      setTimeout(() => passwordInputRef.current?.focus(), 30);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!regName.trim() || !regPhone.trim()) {
      setAuthError('Harap lengkapi nama dan nomor telepon.');
      return;
    }
    if (regPassword.trim().length < 6) {
      setAuthError('Kata sandi akun pembeli minimal 6 karakter.');
      return;
    }

    setIsSubmitting(true);
    const result = await registerUser({
      name: regName.trim(),
      phone: regPhone.trim(),
      email: regEmail.trim() || `${regPhone.replace(/\D/g, '')}@galasmart.id`,
      address: regAddress.trim() || 'DKI Jakarta',
      password: regPassword.trim()
    });
    setIsSubmitting(false);

    if (!result.success && result.message) {
      setAuthError(result.message);
    }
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
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-start sm:items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={handleCloseModal}
    >
      <div 
        className="bg-white dark:bg-[#071329] rounded-3xl max-w-xl w-full p-5 sm:p-7 my-auto border border-sky-200 dark:border-sky-900 shadow-2xl relative space-y-5"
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
                  ? 'Pilih peran untuk masuk dengan kata sandi peran masing-masing atau lihat katalog belanja'
                  : 'Satu halaman login untuk semua peran: Pembeli, Kasir, Gudang, Owner & Admin'}
              </p>
            </div>
          </div>
          <button
            onClick={handleCloseModal}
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

        {/* 1. FORM LOGIN PER ROLE (KATA SANDI WAJIB DIISI MANUAL & TOMBOL MATA) */}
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
                    Ketik peran / email akun
                  </span>
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-sky-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="Ketik peran: kasir, gudang, owner, admin, pembeli, atau email..."
                    value={loginIdentifier}
                    onChange={(e) => handleIdentifierChange(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                  />
                </div>

                {/* Status Deteksi Peran */}
                {detectedRole ? (
                  <div className="mt-2 p-2 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-700 dark:text-sky-300 flex flex-wrap items-center justify-between gap-2 text-[11px] animate-in fade-in duration-200">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Sparkles className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      <span>Peran Dipilih: <span className="underline">{detectedRole.label}</span></span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[10px] font-bold">
                      Isi Kata Sandi Peran
                    </span>
                  </div>
                ) : loginIdentifier.trim() ? (
                  <p className="mt-1 text-[10px] text-slate-400">
                    Ketik peran (<em>kasir</em>, <em>gudang</em>, <em>owner</em>, <em>admin</em>, <em>pembeli</em>) atau email terdaftar Anda
                  </p>
                ) : null}
              </div>

              {/* Pilihan Cepat Role */}
              <div>
                <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wider">
                  Atau Pilih Peran Toko Galas:
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
                  {[
                    { key: 'customer' as UserRole, label: 'Pembeli', desc: 'Katalog & Belanja', icon: Store },
                    { key: 'kasir' as UserRole, label: 'Kasir', desc: 'POS Transaksi Kasir', icon: Receipt },
                    { key: 'staff_gudang' as UserRole, label: 'Staff Gudang', desc: 'Inventaris & CRUD', icon: Boxes },
                    { key: 'owner' as UserRole, label: 'Owner', desc: 'Pemilik Toko & Tren', icon: TrendingUp },
                    { key: 'admin' as UserRole, label: 'Admin', desc: 'Sistem & Master Data', icon: ShieldCheck },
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

              {/* Field 2: Kata Sandi (Wajib Diisi Manual + Toggle Mata Show/Hide) */}
              <div>
                <div className="flex items-center justify-between mb-1 gap-2">
                  <label className="text-slate-700 dark:text-slate-300 font-semibold flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-sky-500" />
                    <span>Kata Sandi Akun</span>
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Wajib diisi manual sesuai peran
                  </span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-sky-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={passwordInputRef}
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Masukkan kata sandi untuk peran ini..."
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      if (authError) setAuthError(null);
                    }}
                    className={`w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono font-medium focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                      !showLoginPassword && loginPassword ? 'tracking-widest' : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(prev => !prev)}
                    aria-label={showLoginPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    title={showLoginPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors cursor-pointer"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !loginIdentifier.trim() || !loginPassword.trim()}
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
              <div className="relative">
                <Lock className="w-4 h-4 text-sky-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showRegPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Buat kata sandi minimal 6 karakter..."
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className={`w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white font-mono font-medium focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                    !showRegPassword && regPassword ? 'tracking-widest' : ''
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowRegPassword(prev => !prev)}
                  aria-label={showRegPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  title={showRegPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors cursor-pointer"
                >
                  {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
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
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-lg shadow-sky-500/25 flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-98"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isSubmitting ? 'Mendaftarkan Akun...' : 'Daftar & Langsung Berbelanja'}</span>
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
              Pilih portal dashboard yang ingin Anda buka. Akses peran pengelola memerlukan kata sandi khusus per peran:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              
              {/* Card 1: Owner Dashboard */}
              <button
                type="button"
                onClick={() => {
                  if (isLoggedIn && userRole === 'owner') {
                    setCurrentView('owner');
                    setIsAuthModalOpen(false);
                  } else {
                    requestRoleAccess('owner');
                  }
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                  isLoggedIn && userRole === 'owner'
                    ? 'bg-amber-500/15 border-amber-500/40 ring-2 ring-amber-400/30'
                    : 'bg-white dark:bg-[#0a172c] border-sky-100 dark:border-sky-900/60 hover:border-amber-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-amber-500/20 text-amber-500">
                    <TrendingUp className="w-5 h-5 text-amber-500" />
                  </div>
                  {isLoggedIn && userRole === 'owner' ? (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-bold text-[10px]">
                      Peran Aktif
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 font-semibold text-[10px] flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> Sandi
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
                  <span>{isLoggedIn && userRole === 'owner' ? 'Buka Dashboard Owner' : 'Masuk Sebagai Owner'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* Card 2: Admin Toko */}
              <button
                type="button"
                onClick={() => {
                  if (isLoggedIn && userRole === 'admin') {
                    setCurrentView('admin');
                    setIsAuthModalOpen(false);
                  } else {
                    requestRoleAccess('admin');
                  }
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                  isLoggedIn && userRole === 'admin'
                    ? 'bg-blue-500/15 border-blue-500/40 ring-2 ring-blue-400/30'
                    : 'bg-white dark:bg-[#0a172c] border-sky-100 dark:border-sky-900/60 hover:border-sky-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-blue-500/20 text-blue-500">
                    <Layers className="w-5 h-5 text-blue-500" />
                  </div>
                  {isLoggedIn && userRole === 'admin' ? (
                    <span className="px-2 py-0.5 rounded-full bg-blue-500 text-white font-bold text-[10px]">
                      Peran Aktif
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 font-semibold text-[10px] flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> Sandi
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
                  <span>{isLoggedIn && userRole === 'admin' ? 'Buka Admin Toko' : 'Masuk Sebagai Admin'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* Card 3: POS Kasir */}
              <button
                type="button"
                onClick={() => {
                  if (isLoggedIn && userRole === 'kasir') {
                    setCurrentView('kasir');
                    setIsAuthModalOpen(false);
                  } else {
                    requestRoleAccess('kasir');
                  }
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                  isLoggedIn && userRole === 'kasir'
                    ? 'bg-emerald-500/15 border-emerald-500/40 ring-2 ring-emerald-400/30'
                    : 'bg-white dark:bg-[#0a172c] border-sky-100 dark:border-sky-900/60 hover:border-emerald-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-500">
                    <Receipt className="w-5 h-5 text-emerald-500" />
                  </div>
                  {isLoggedIn && userRole === 'kasir' ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white font-bold text-[10px]">
                      Peran Aktif
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 font-semibold text-[10px] flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> Sandi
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
                  <span>{isLoggedIn && userRole === 'kasir' ? 'Buka POS Kasir' : 'Masuk Sebagai Kasir'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* Card 4: Staff Gudang */}
              <button
                type="button"
                onClick={() => {
                  if (isLoggedIn && userRole === 'staff_gudang') {
                    setCurrentView('staff_gudang');
                    setIsAuthModalOpen(false);
                  } else {
                    requestRoleAccess('staff_gudang');
                  }
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                  isLoggedIn && userRole === 'staff_gudang'
                    ? 'bg-cyan-500/15 border-cyan-500/40 ring-2 ring-cyan-400/30'
                    : 'bg-white dark:bg-[#0a172c] border-sky-100 dark:border-sky-900/60 hover:border-cyan-400/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-500">
                    <Boxes className="w-5 h-5 text-cyan-500" />
                  </div>
                  {isLoggedIn && userRole === 'staff_gudang' ? (
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500 text-slate-950 font-bold text-[10px]">
                      Peran Aktif
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 font-semibold text-[10px] flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> Sandi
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
                  <span>{isLoggedIn && userRole === 'staff_gudang' ? 'Buka Stok Gudang' : 'Masuk Sebagai Gudang'}</span>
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
                ← Masuk dengan Peran & Kata Sandi
              </button>
              <button
                type="button"
                onClick={handleCloseModal}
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
