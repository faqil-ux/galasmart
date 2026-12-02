import React, { useState } from 'react';
import { X, Mail, Printer, CheckCircle2, Calendar, User, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EmailNotification } from '../types';

export const EmailViewerModal: React.FC = () => {
  const { 
    isEmailViewerOpen, 
    setIsEmailViewerOpen, 
    emails, 
    activeEmail, 
    setActiveEmail 
  } = useStore();

  const [selectedEmail, setSelectedEmail] = useState<EmailNotification | null>(
    activeEmail || emails[0] || null
  );

  if (!isEmailViewerOpen) return null;

  const currentEmailToView = activeEmail || selectedEmail || emails[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                Sistem Notifikasi Email Otomatis Pelanggan
              </h2>
              <p className="text-xs text-slate-500 truncate">
                Faktur resmi & konfirmasi pengiriman yang dikirim langsung ke email Anda
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Faktur</span>
            </button>
            <button
              onClick={() => {
                setIsEmailViewerOpen(false);
                setActiveEmail(null);
              }}
              className="p-2 rounded-full text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Layout */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
          
          {/* Email List Column (Left) */}
          <div className="overflow-y-auto p-3 space-y-2 max-h-60 md:max-h-full">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
              Kotak Masuk Email ({emails.length})
            </span>

            {emails.map((eml) => (
              <button
                key={eml.id}
                onClick={() => {
                  setSelectedEmail(eml);
                  setActiveEmail(eml);
                }}
                className={`w-full text-left p-3 rounded-2xl transition-all border text-xs ${
                  currentEmailToView?.id === eml.id
                    ? 'bg-amber-500/10 border-amber-500/30 text-slate-900 dark:text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-bold truncate text-slate-900 dark:text-white">
                    Toko SerbaAda
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono tabular-nums shrink-0">
                    {eml.timestamp.split(',')[1] || eml.timestamp}
                  </span>
                </div>
                <p className="font-medium text-slate-800 dark:text-slate-200 line-clamp-1">
                  {eml.subject}
                </p>
                <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                  {eml.previewText}
                </p>
              </button>
            ))}
          </div>

          {/* Email Rendered View Column (Right 2 cols) */}
          <div className="md:col-span-2 overflow-y-auto p-4 sm:p-6 bg-slate-50/50 dark:bg-slate-950/40">
            {currentEmailToView ? (
              <div className="space-y-4">
                {/* Meta details */}
                <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                        {currentEmailToView.subject}
                      </h3>
                      <p className="text-slate-500 mt-1 break-all">
                        Dari: <strong>sistem-faktur@tokoserbaada.id</strong> (Sistem Otomatis)
                      </p>
                      <p className="text-slate-500 break-all">
                        Kepada: <strong>{currentEmailToView.recipientEmail}</strong>
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400 shrink-0">
                      {currentEmailToView.timestamp}
                    </span>
                  </div>
                </div>

                {/* Simulated Email Body Content Container */}
                <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-slate-200 text-slate-900 overflow-x-auto">
                  <div 
                    dangerouslySetInnerHTML={{ __html: currentEmailToView.htmlContent }}
                  />
                </div>

                <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Email ini bertanda tangan kriptografis DKIM & SPF aman terverifikasi.</span>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                Pilih email di panel kiri untuk membaca rincian faktur.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
