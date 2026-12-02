import React, { useState } from 'react';
import { X, Star, Upload, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ReviewModal: React.FC = () => {
  const { 
    isReviewModalOpen, 
    setIsReviewModalOpen, 
    reviewingProductId, 
    products, 
    addReview 
  } = useStore();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [hasPhoto, setHasPhoto] = useState(false);

  if (!isReviewModalOpen || !reviewingProductId) return null;

  const targetProduct = products.find(p => p.id === reviewingProductId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    addReview(
      reviewingProductId,
      rating,
      comment,
      hasPhoto ? ['https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=300&q=80'] : undefined
    );

    setIsReviewModalOpen(false);
    setComment('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-[#091528] rounded-3xl max-w-md w-full p-6 border border-sky-200 dark:border-sky-900 shadow-2xl relative space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-sky-100 dark:border-sky-950/80">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white font-display">
              Tulis Ulasan Transparan Toko Galas
            </h3>
            <p className="text-xs text-sky-600 dark:text-sky-400 line-clamp-1 mt-0.5">
              {targetProduct?.title || 'Produk'}
            </p>
          </div>
          <button
            onClick={() => setIsReviewModalOpen(false)}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* Star Rating Picker */}
          <div className="text-center py-2.5 bg-sky-50/50 dark:bg-[#0c182c] rounded-2xl border border-sky-100 dark:border-sky-900/60">
            <span className="text-slate-500 dark:text-slate-400 block mb-2 font-medium">Beri Penilaian Produk Ini:</span>
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="p-1 transition-transform hover:scale-125 focus:outline-none cursor-pointer"
                >
                  <Star
                    className={`w-7 h-7 transition-colors ${
                      (hoverRating || rating) >= star
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="text-[11px] font-bold text-sky-700 dark:text-sky-300 mt-2 block">
              {rating === 5 && 'Sangat Memuaskan (5/5)'}
              {rating === 4 && 'Puas & Berkualitas (4/5)'}
              {rating === 3 && 'Cukup Baik (3/5)'}
              {rating === 2 && 'Kurang Memuaskan (2/5)'}
              {rating === 1 && 'Kecewa (1/5)'}
            </span>
          </div>

          {/* Comment Box */}
          <div>
            <label className="block text-slate-600 dark:text-slate-400 mb-1 font-semibold">
              Ulasan Pengalaman Anda
            </label>
            <textarea
              rows={4}
              required
              placeholder="Ceritakan kualitas barang, kecepatan pengiriman kurir, ketahanan kemasan..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-[#0c182c] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>

          {/* Photo attachment simulation */}
          <div className="flex items-center justify-between p-3 bg-sky-50/50 dark:bg-[#0c182c] rounded-xl border border-sky-200 dark:border-sky-900">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Upload className="w-4 h-4 text-sky-500" />
              <span>Lampirkan Foto Produk / Unboxing</span>
            </div>
            <button
              type="button"
              onClick={() => setHasPhoto(!hasPhoto)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                hasPhoto
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {hasPhoto ? '✓ Foto Terpilih' : '+ Unggah Foto'}
            </button>
          </div>

          {/* Verification Badge notice */}
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Ulasan Anda akan berlabel "Pembeli Terverifikasi" transparan tanpa sensor.</span>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-md shadow-sky-500/25 transition-transform active:scale-95"
          >
            Kirim Ulasan Sekarang
          </button>
        </form>
      </div>
    </div>
  );
};
