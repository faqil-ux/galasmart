import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Compass, RotateCcw, Flame, CheckCircle2, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

export const RecommendationsSection: React.FC = () => {
  const { 
    recommendedProducts, 
    recommendationBasis, 
    categoryScores, 
    resetRecommendations,
    setSelectedCategory
  } = useStore();

  if (!recommendedProducts || recommendedProducts.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
      <div className="bg-gradient-to-br from-sky-500/5 via-blue-600/5 to-transparent rounded-3xl border border-sky-200/80 dark:border-sky-900/60 p-6 sm:p-8 shadow-sm relative overflow-hidden">
        
        {/* Glow accent */}
        <div className="absolute top-0 right-1/4 w-72 h-72 bg-sky-400/10 dark:bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Section Header */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-sky-100 dark:border-sky-950/70">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-md shadow-sky-500/25">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 font-mono">
                Personalisasi Khusus Anda
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Aktif
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white">
              Rekomendasi untuk Anda
            </h2>

            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
              {recommendationBasis.reason}. Produk diperbarui otomatis saat Anda melihat atau memesan barang.
            </p>
          </div>

          {/* Quick Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={resetRecommendations}
              className="px-3 py-1.5 text-xs font-medium rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-white/80 dark:hover:bg-[#0c182c] border border-transparent hover:border-sky-200 dark:hover:border-sky-800 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Atur ulang algoritma riwayat penelusuran"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Minat</span>
            </button>
          </div>
        </div>

        {/* Affinity Indicator Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 text-[11px] font-medium">Kategori Dominan:</span>
          {Object.entries(categoryScores)
            .filter(([_, score]) => score > 0)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([cat, score]) => {
              const labelMap: Record<string, string> = {
                sembako: 'Minyak & Sembako',
                listrik: 'Alat Listrik',
                snack: 'Jajanan & Camilan',
                minuman: 'Minuman Segar',
                perawatan: 'Sabun & Perawatan',
                'rumah-tangga': 'Alat Rumah Tangga',
                'alat-tulis': 'Alat Tulis & Kantor'
              };
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat as any)}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#0a1628] border border-sky-200/80 dark:border-sky-800/80 text-sky-800 dark:text-sky-300 font-semibold text-[11px] flex items-center gap-1.5 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors shadow-2xs cursor-pointer"
                >
                  <Flame className="w-3 h-3 text-sky-500" />
                  <span>{labelMap[cat] || cat}</span>
                  <span className="text-[10px] px-1 rounded bg-sky-100 dark:bg-sky-900/60 font-mono text-sky-600 dark:text-sky-300">
                    +{score} pt
                  </span>
                </button>
              );
            })}
        </div>

        {/* Recommended Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
          <AnimatePresence mode="popLayout">
            {recommendedProducts.map((product, idx) => (
              <motion.div
                layout
                key={`rec-${product.id}`}
                initial={{ opacity: 0, scale: 0.94, y: 15 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1, 
                  y: 0,
                  transition: {
                    duration: 0.35,
                    delay: idx * 0.05,
                    ease: [0.25, 1, 0.5, 1]
                  }
                }}
                exit={{ opacity: 0, scale: 0.94, y: 10, transition: { duration: 0.2 } }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}
                className="h-full relative group"
              >
                {/* Special Recommendation Badge Flag */}
                <div className="absolute -top-2.5 right-3 z-20 pointer-events-none">
                  <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold text-[10px] shadow-sm flex items-center gap-1 border border-white/40">
                    <Sparkles className="w-2.5 h-2.5 text-sky-200" />
                    Rekomendasi
                  </span>
                </div>

                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
};
