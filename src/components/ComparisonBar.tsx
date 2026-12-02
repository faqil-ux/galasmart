import React from 'react';
import { ArrowLeftRight, X, Trash2, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ComparisonBar: React.FC = () => {
  const { 
    comparisonProducts, 
    removeFromComparison, 
    clearComparison, 
    setIsComparisonModalOpen,
    isComparisonModalOpen
  } = useStore();

  if (comparisonProducts.length === 0 || isComparisonModalOpen) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-xl w-[calc(100%-1.5rem)] sm:w-auto animate-in slide-in-from-bottom duration-300">
      <div className="p-2.5 sm:px-5 sm:py-3.5 rounded-2xl sm:rounded-3xl bg-slate-950/90 dark:bg-[#071329]/95 text-white backdrop-blur-md border border-sky-400/40 shadow-2xl flex items-center justify-between sm:justify-start gap-2 sm:gap-5">
        
        {/* Left Thumbnails & Counter */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950 font-bold shrink-0 shadow-sm">
            <ArrowLeftRight className="w-4 h-4 text-slate-950" />
          </div>

          <div className="flex items-center gap-1.5">
            {comparisonProducts.map((p) => (
              <div 
                key={p.id} 
                className="relative group w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden bg-white dark:bg-slate-800 border border-sky-300/40 shrink-0"
              >
                <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromComparison(p.id);
                  }}
                  className="absolute inset-0 bg-slate-950/80 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                  title={`Hapus ${p.title}`}
                >
                  <X className="w-3.5 h-3.5 text-rose-400" />
                </button>
              </div>
            ))}

            {Array.from({ length: 3 - comparisonProducts.length }).map((_, i) => (
              <div
                key={i}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-dashed border-sky-400/30 bg-white/5 flex items-center justify-center text-[10px] text-sky-300/60 font-mono shrink-0"
              >
                +{i + 1}
              </div>
            ))}
          </div>

          <div className="hidden md:block pl-1">
            <span className="font-bold text-xs text-white block">
              {comparisonProducts.length}/3 Produk
            </span>
            <span className="text-[10px] text-sky-200">
              Siap dikomparasi
            </span>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            onClick={() => setIsComparisonModalOpen(true)}
            className="px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-extrabold text-xs shadow-md shadow-cyan-500/25 active:scale-95 transition-transform flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span>Bandingkan<span className="hidden sm:inline"> Sekarang</span></span>
            <span className="px-1.5 py-0.2 rounded-full bg-slate-950/20 text-[10px] font-mono">
              {comparisonProducts.length}
            </span>
          </button>

          <button
            onClick={clearComparison}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-white/10 transition-colors cursor-pointer"
            title="Kosongkan perbandingan"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
