import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  Lock, 
  Key, 
  Server, 
  EyeOff, 
  CheckCircle2, 
  RefreshCw 
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const SecurityModal: React.FC = () => {
  const { isSecurityModalOpen, setIsSecurityModalOpen, currentUser } = useStore();
  const [testPayload, setTestPayload] = useState(currentUser.name);
  const [encryptedResult, setEncryptedResult] = useState('U2FsdGVkX1+9Kx2Wv8Z0k3L9m8N7x6v5c4b3a2...');

  if (!isSecurityModalOpen) return null;

  const handleSimulateEncrypt = () => {
    // Generate pseudo AES-256 GCM ciphertext representation
    const b64 = btoa(`ENC_AES256_${Date.now()}_${testPayload}`).replace(/=/g, '');
    setEncryptedResult(`AES-256-GCM::$${b64.slice(0, 32)}..$HMAC_SHA256_VERIFIED`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl relative space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Pusat Keamanan & Enkripsi Data Tingkat Lanjut
              </h2>
              <p className="text-xs text-slate-500">
                Perlindungan menyeluruh privasi dan data transaksi pengguna Toko SerbaAda
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsSecurityModalOpen(false)}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Core Security Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <Lock className="w-4 h-4 text-emerald-500" />
              <span>Enkripsi At-Rest AES-256 GCM</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              Seluruh data pribadi (nama, nomor telepon, alamat rumah) dienkripsi dengan standar militer AES-256 sebelum disimpan ke dalam database.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <Server className="w-4 h-4 text-blue-500" />
              <span>Transmisi TLS 1.3 / HTTPS</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              Koneksi antara perangkat Anda dan server kami diamankan protokol TLS 1.3 untuk mencegah penyadapan data Man-in-the-Middle (MitM).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <EyeOff className="w-4 h-4 text-amber-500" />
              <span>Tokenisasi Pembayaran PCI-DSS</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              Nomor kartu kredit dan CVV Anda diproses langsung melalui Payment Gateway berlisensi Bank Indonesia tanpa pernah tersimpan di sistem internal.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <Key className="w-4 h-4 text-indigo-500" />
              <span>Otentikasi Kriptografis 2FA</span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              Akses akun dilindungi verifikasi ganda dan algoritma hashing kata sandi Argon2id dengan salt dinamis tahan serangan brute-force.
            </p>
          </div>

        </div>

        {/* Interactive Encryption Simulator */}
        <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-bold flex items-center gap-1.5 text-amber-400">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              Simulasi Enkripsi Payload Transaksi Real-Time
            </span>
            <span className="text-[10px] text-slate-400 font-mono">STATUS: ACTIVE</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={testPayload}
              onChange={(e) => setTestPayload(e.target.value)}
              placeholder="Ketik teks data pelanggan..."
              className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <button
              onClick={handleSimulateEncrypt}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition-colors shrink-0 flex items-center justify-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Enkripsi
            </button>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-emerald-400 break-all select-all">
            Ciphertext: {encryptedResult}
          </div>
        </div>

        <button
          onClick={() => setIsSecurityModalOpen(false)}
          className="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs rounded-xl"
        >
          Saya Paham & Kembali ke Aplikasi
        </button>
      </div>
    </div>
  );
};
