import React, { useState } from 'react';
import { 
  X, 
  ArrowLeftRight, 
  Trash2, 
  Check, 
  ShoppingBag, 
  Star, 
  ShieldCheck, 
  Truck, 
  AlertTriangle, 
  Plus, 
  Search,
  Sparkles,
  Info,
  ExternalLink
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';

export const ProductComparisonModal: React.FC = () => {
  const { 
    comparisonProducts, 
    removeFromComparison, 
    clearComparison, 
    isComparisonModalOpen, 
    setIsComparisonModalOpen,
    addToCart,
    setActiveProductDetail,
    products,
    toggleCompareProduct
  } = useStore();

  const [isAddPickerOpen, setIsAddPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  if (!isComparisonModalOpen) return null;

  // Filter products for adding an extra item into comparison
  const availableToAdd = products.filter(
    p => !comparisonProducts.some(cp => cp.id === p.id) &&
      (pickerSearch.trim() === '' || 
       p.title.toLowerCase().includes(pickerSearch.toLowerCase()) || 
       p.category.toLowerCase().includes(pickerSearch.toLowerCase()))
  );

  // Extract all unique specification keys across compared products
  const allSpecKeys = Array.from(
    new Set(
      comparisonProducts.flatMap(p => Object.keys(p.specifications || {}))
    )
  );

  // Find lowest price among compared products (if >= 2 products)
  const lowestPrice = comparisonProducts.length >= 2 
    ? Math.min(...comparisonProducts.map(p => p.price))
    : null;

  // Find highest rating
  const highestRating = comparisonProducts.length >= 2 
    ? Math.max(...comparisonProducts.map(p => p.rating))
    : null;

  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) return;
    addToCart(product, 1);
    setAddedProductId(product.id);
    setTimeout(() => setAddedProductId(null), 1200);
  };

  const emptySlotsCount = Math.max(0, 3 - comparisonProducts.length);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-[#071329] rounded-3xl max-w-5xl w-full border border-sky-200 dark:border-sky-900 shadow-2xl relative flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="px-5 py-4 border-b border-sky-100 dark:border-sky-950 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-[#0a1832] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-700 via-sky-600 to-cyan-500 flex items-center justify-center text-white font-bold shadow-md shadow-sky-500/20 shrink-0">
              <ArrowLeftRight className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white font-display">
                  Komparasi Produk Berdampingan
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-300 font-mono font-bold text-xs border border-sky-400/20">
                  {comparisonProducts.length}/3 Produk Terpilih
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Bandingkan harga, diskon, spesifikasi teknis, dan keunggulan fitur secara transparan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {comparisonProducts.length > 0 && (
              <button
                onClick={clearComparison}
                className="px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-950 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Hapus semua perbandingan"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Kosongkan</span>
              </button>
            )}

            <button
              onClick={() => setIsComparisonModalOpen(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Tutup Modal"
              aria-label="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {comparisonProducts.length === 0 ? (
            /* Empty State */
            <div className="py-16 text-center space-y-4 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-3xl bg-sky-50 dark:bg-sky-950/50 text-sky-500 border border-sky-200 dark:border-sky-800 flex items-center justify-center mx-auto shadow-inner">
                <ArrowLeftRight className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Belum Ada Produk untuk Dibandingkan
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Pilih hingga 3 produk di etalase Toko Galas dengan mengklik tombol "Bandingkan" pada kartu produk untuk melihat perbandingan mendalam.
                </p>
              </div>
              <button
                onClick={() => setIsComparisonModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white font-bold text-xs shadow-md shadow-sky-500/25 active:scale-95 transition-transform cursor-pointer"
              >
                Kembali & Jelajahi Produk
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Top Banner Notice when < 3 products */}
              {comparisonProducts.length < 3 && (
                <div className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/60 dark:border-sky-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-sky-500 shrink-0" />
                    <span className="text-slate-600 dark:text-slate-300">
                      Anda dapat menambahkan <strong className="text-sky-600 dark:text-sky-400">{3 - comparisonProducts.length} produk lagi</strong> untuk perbandingan komprehensif.
                    </span>
                  </div>
                  <button
                    onClick={() => setIsAddPickerOpen(true)}
                    className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-sky-500 text-white font-bold text-xs hover:bg-sky-400 transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Produk</span>
                  </button>
                </div>
              )}

              {/* Side-by-Side Comparison Grid */}
              <div className="overflow-x-auto pb-2">
                <div className={`grid ${
                  ({ 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' } as Record<number, string>)[
                    comparisonProducts.length + (comparisonProducts.length < 3 ? 1 : 0)
                  ] || 'grid-cols-3'
                } gap-4 min-w-[640px]`}>
                  
                  {/* Render Each Product Column */}
                  {comparisonProducts.map((p) => {
                    const isLowest = lowestPrice !== null && p.price === lowestPrice;
                    const isHighestRating = highestRating !== null && p.rating === highestRating;
                    const isOutOfStock = p.stock <= 0;
                    const isLowStock = p.stock > 0 && p.stock <= p.lowStockThreshold;

                    return (
                      <div 
                        key={p.id}
                        className="flex flex-col bg-slate-50/50 dark:bg-[#0a1935] rounded-3xl border border-sky-100 dark:border-sky-950 p-4 space-y-4 relative shadow-sm"
                      >
                        {/* Remove Column Button */}
                        <button
                          onClick={() => removeFromComparison(p.id)}
                          className="absolute top-3 right-3 p-1.5 rounded-xl bg-white/80 dark:bg-slate-900/80 text-slate-400 hover:text-rose-500 border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer shadow-xs z-10"
                          title="Hapus dari perbandingan"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>

                        {/* Product Header / Image & Title */}
                        <div className="space-y-3">
                          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-sky-100 dark:border-sky-950">
                            <img 
                              src={p.image} 
                              alt={p.title} 
                              className="w-full h-full object-cover"
                            />
                            {isLowest && (
                              <div className="absolute top-2 left-2 bg-emerald-500 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-md shadow-md uppercase tracking-wide flex items-center gap-0.5">
                                <span>💰 Termurah</span>
                              </div>
                            )}
                            <div className="absolute bottom-2 left-2">
                              <span className="px-2 py-0.5 rounded bg-blue-900/85 backdrop-blur-xs text-white text-[9px] font-bold">
                                {p.category.toUpperCase()}
                              </span>
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center gap-1.5 text-xs text-amber-500 mb-1">
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                                {p.rating}
                              </span>
                              <span className="text-slate-400 font-mono text-[11px]">
                                ({p.reviewCount} ulasan)
                              </span>
                              {isHighestRating && (
                                <span className="ml-auto text-[9px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                                  Top Rating ⭐
                                </span>
                              )}
                            </div>

                            <h4 
                              onClick={() => {
                                setIsComparisonModalOpen(false);
                                setActiveProductDetail(p);
                              }}
                              className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 hover:text-sky-600 dark:hover:text-sky-400 cursor-pointer transition-colors"
                              title={p.title}
                            >
                              {p.title}
                            </h4>

                            <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
                              SKU: {p.sku}
                            </span>
                          </div>
                        </div>

                        {/* Price Section */}
                        <div className="p-3 rounded-2xl bg-white dark:bg-[#071329] border border-sky-100 dark:border-sky-900/60 space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Harga & Diskon
                          </span>
                          <div className="flex items-baseline gap-2">
                            <span className={`text-base font-extrabold font-mono tabular-nums ${
                              isLowest ? 'text-emerald-600 dark:text-emerald-400' : 'text-sky-600 dark:text-sky-400'
                            }`}>
                              Rp {p.price.toLocaleString('id-ID')}
                            </span>
                            {p.originalPrice && (
                              <span className="text-xs text-slate-400 line-through font-mono">
                                Rp {p.originalPrice.toLocaleString('id-ID')}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500 block">
                            Satuan Penjualan: <strong className="text-slate-700 dark:text-slate-300">{p.unit}</strong>
                          </span>
                        </div>

                        {/* Stock & Availability */}
                        <div className="p-3 rounded-2xl bg-white dark:bg-[#071329] border border-sky-100 dark:border-sky-900/60 space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Ketersediaan Stok
                          </span>
                          <div className="flex items-center gap-1.5">
                            {isOutOfStock ? (
                              <span className="px-2 py-0.5 rounded-md bg-red-500/10 text-red-600 dark:text-red-400 font-bold text-xs">
                                Stok Habis
                              </span>
                            ) : isLowStock ? (
                              <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                Sisa Kritis ({p.stock} {p.unit})
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                Stok Tersedia ({p.stock} {p.unit})
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 block font-mono">
                            Terjual: {p.soldCount} unit
                          </span>
                        </div>

                        {/* Specifications Table */}
                        <div className="p-3 rounded-2xl bg-white dark:bg-[#071329] border border-sky-100 dark:border-sky-900/60 space-y-2 flex-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Spesifikasi & Rincian
                          </span>
                          <div className="space-y-1.5 text-xs">
                            {allSpecKeys.map(key => {
                              const val = p.specifications?.[key] || '-';
                              return (
                                <div key={key} className="flex justify-between border-b border-slate-100 dark:border-slate-800/80 pb-1">
                                  <span className="text-slate-400 text-[11px]">{key}:</span>
                                  <span className="font-semibold text-slate-800 dark:text-slate-200 text-[11px] text-right ml-2">
                                    {val}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Description & Features */}
                        <div className="p-3 rounded-2xl bg-white dark:bg-[#071329] border border-sky-100 dark:border-sky-900/60 space-y-2">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Deskripsi Ringkas
                          </span>
                          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                            {p.description}
                          </p>

                          {/* Guarantee Badges */}
                          <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                            <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 font-bold flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              100% Original
                            </span>
                            <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 font-bold flex items-center gap-1">
                              <Truck className="w-3 h-3" />
                              Antar Toko Galas
                            </span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="pt-2 space-y-2">
                          <button
                            onClick={() => handleAddToCart(p)}
                            disabled={isOutOfStock}
                            className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-98 cursor-pointer ${
                              isOutOfStock
                                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                                : addedProductId === p.id
                                ? 'bg-emerald-600 text-white'
                                : 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white shadow-sky-500/25'
                            }`}
                          >
                            {addedProductId === p.id ? (
                              <>
                                <Check className="w-4 h-4 text-white" />
                                <span>Ditambahkan!</span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="w-4 h-4" />
                                <span>{isOutOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => {
                              setIsComparisonModalOpen(false);
                              setActiveProductDetail(p);
                            }}
                            className="w-full py-2 rounded-xl border border-sky-200 dark:border-sky-900/60 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <span>Lihat Detail Lengkap</span>
                            <ExternalLink className="w-3 h-3 text-sky-500" />
                          </button>
                        </div>

                      </div>
                    );
                  })}

                  {/* Empty Slot Card to prompt adding next product */}
                  {emptySlotsCount > 0 && (
                    <div className="flex flex-col items-center justify-center border-2 border-dashed border-sky-200 dark:border-sky-900/60 rounded-3xl p-6 text-center space-y-3 bg-slate-50/30 dark:bg-slate-900/20 hover:bg-sky-50/30 transition-colors">
                      <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                        <Plus className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                          Slot Komparasi Tersedia
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Pilih produk lain untuk dibandingkan secara berdampingan
                        </p>
                      </div>
                      <button
                        onClick={() => setIsAddPickerOpen(true)}
                        className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs shadow-md shadow-sky-500/20 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Pilih Produk Tambahan</span>
                      </button>
                    </div>
                  )}

                </div>
              </div>

            </div>
          )}
        </div>

        {/* Modal Bottom Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-sky-100 dark:border-sky-950 bg-slate-50/70 dark:bg-[#0a1832] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 shrink-0">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
            <span>Spesifikasi barang terjamin 100% asli dari katalog Toko Galas</span>
          </div>

          <button
            onClick={() => setIsComparisonModalOpen(false)}
            className="self-end sm:self-auto px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>

      {/* QUICK PRODUCT PICKER SUB-MODAL */}
      {isAddPickerOpen && (
        <div className="fixed inset-0 z-60 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="bg-white dark:bg-[#091528] rounded-3xl max-w-lg w-full p-5 border border-sky-200 dark:border-sky-900 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-sky-100 dark:border-sky-950">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-sky-500" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Pilih Produk untuk Komparasi
                </h3>
              </div>
              <button
                onClick={() => setIsAddPickerOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-sky-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Cari nama barang atau kategori..."
                value={pickerSearch}
                onChange={(e) => setPickerSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
                autoFocus
              />
            </div>

            {/* List of Products */}
            <div className="overflow-y-auto space-y-2 flex-1 pr-1">
              {availableToAdd.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Tidak ada produk lain yang cocok.
                </div>
              ) : (
                availableToAdd.map(p => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 flex items-center justify-between gap-3 text-xs hover:border-sky-400 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={p.image} alt={p.title} className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white truncate">{p.title}</p>
                        <span className="text-[10px] font-mono text-slate-400 block">{p.sku} · {p.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-bold text-sky-600 dark:text-sky-400 text-xs">
                        Rp {p.price.toLocaleString('id-ID')}
                      </span>
                      <button
                        onClick={() => {
                          toggleCompareProduct(p);
                          setIsAddPickerOpen(false);
                        }}
                        className="px-3 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-white font-bold text-xs transition-colors cursor-pointer"
                      >
                        Pilih
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
