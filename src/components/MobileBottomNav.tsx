import React from 'react';
import { Home, ShoppingBag, Clock, User, Receipt, Boxes, TrendingUp, Store, Heart, LayoutDashboard } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const MobileBottomNav: React.FC = () => {
  const { 
    currentView, 
    setCurrentView, 
    cartItemCount, 
    setIsCartOpen,
    userRole,
    setIsAuthModalOpen,
    setAuthModalMode,
    wishlistCount,
    setIsWishlistOpen
  } = useStore();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#070e1c]/95 backdrop-blur-md border-t border-sky-100 dark:border-sky-950/80 px-2 py-1.5 flex items-center justify-around shadow-xl">
      {/* 1. Katalog / Home */}
      <button
        onClick={() => setCurrentView('store')}
        className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer ${
          currentView === 'store' ? 'text-sky-500 font-bold' : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px] mt-0.5">Katalog</span>
      </button>

      {/* 2. Riwayat Pesanan */}
      <button
        onClick={() => setCurrentView('orders')}
        className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer ${
          currentView === 'orders' ? 'text-sky-500 font-bold' : 'text-slate-500 dark:text-slate-400'
        }`}
      >
        <Clock className="w-5 h-5" />
        <span className="text-[10px] mt-0.5">Pesanan</span>
      </button>

      {/* 2.5 Wishlist */}
      <button
        onClick={() => setIsWishlistOpen(true)}
        className="flex flex-col items-center justify-center py-1 px-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-500 transition-colors cursor-pointer relative"
        title="Daftar Keinginan (Wishlist)"
      >
        <div className="relative">
          <Heart className={`w-5 h-5 ${wishlistCount > 0 ? 'text-rose-500 fill-rose-500/20' : ''}`} />
          {wishlistCount > 0 && (
            <span className="absolute -top-1 -right-2 min-w-3.5 h-3.5 px-0.5 text-[9px] font-bold text-white bg-rose-500 rounded-full font-mono flex items-center justify-center leading-none">
              {wishlistCount}
            </span>
          )}
        </div>
        <span className="text-[10px] mt-0.5">Wishlist</span>
      </button>

      {/* 3. Keranjang (Floating Center Highlight) */}
      <button
        onClick={() => setIsCartOpen(true)}
        className="flex flex-col items-center justify-center relative py-1 px-3 bg-gradient-to-r from-sky-400 via-sky-500 to-blue-600 text-white rounded-2xl shadow-lg shadow-sky-500/30 -translate-y-2 active:scale-95 transition-transform cursor-pointer"
      >
        <div className="relative">
          <ShoppingBag className="w-5 h-5" />
          {cartItemCount > 0 && (
            <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-slate-950 text-sky-300 text-[9px] font-bold flex items-center justify-center font-mono">
              {cartItemCount}
            </span>
          )}
        </div>
        <span className="text-[10px] font-bold mt-0.5">Troli</span>
      </button>

      {/* 4. Portal Menu Sesuai Role */}
      {userRole === 'kasir' && (
        <button
          onClick={() => setCurrentView('kasir')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer ${
            currentView === 'kasir' ? 'text-emerald-500 font-bold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Receipt className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">POS Kasir</span>
        </button>
      )}

      {userRole === 'staff_gudang' && (
        <button
          onClick={() => setCurrentView('staff_gudang')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer ${
            currentView === 'staff_gudang' ? 'text-cyan-500 font-bold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Boxes className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Gudang</span>
        </button>
      )}

      {userRole === 'owner' && (
        <button
          onClick={() => setCurrentView('owner')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer ${
            currentView === 'owner' ? 'text-amber-500 font-bold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <TrendingUp className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Owner Live</span>
        </button>
      )}

      {userRole === 'admin' && (
        <button
          onClick={() => setCurrentView('admin')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors cursor-pointer ${
            currentView === 'admin' ? 'text-blue-500 font-bold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Store className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Admin CRUD</span>
        </button>
      )}

      {userRole === 'customer' && (
        <button
          onClick={() => {
            setAuthModalMode('switch_role');
            setIsAuthModalOpen(true);
          }}
          className="flex flex-col items-center justify-center py-1 px-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-sky-500 transition-colors cursor-pointer"
          title="Buka Pilihan Dashboard & Peran"
        >
          <LayoutDashboard className="w-5 h-5 text-sky-500" />
          <span className="text-[10px] mt-0.5 font-bold text-sky-600 dark:text-sky-400">Dashboard</span>
        </button>
      )}
    </nav>
  );
};
