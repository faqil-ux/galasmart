import React from 'react';
import { 
  X, 
  Bell, 
  Check, 
  Truck, 
  Package, 
  AlertTriangle, 
  Tag, 
  Sparkles,
  ExternalLink 
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PushNotification } from '../types';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ isOpen, onClose }) => {
  const { 
    notifications, 
    markNotificationAsRead, 
    markAllNotificationsAsRead, 
    setCurrentView,
    activePushToast,
    dismissPushToast
  } = useStore();

  const getIcon = (type: PushNotification['type']) => {
    switch (type) {
      case 'shipping':
        return <Truck className="w-4 h-4 text-indigo-500" />;
      case 'order':
        return <Package className="w-4 h-4 text-emerald-500" />;
      case 'stock':
        return <AlertTriangle className="w-4 h-4 text-amber-500" />;
      case 'promo':
        return <Tag className="w-4 h-4 text-blue-500" />;
      default:
        return <Sparkles className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <>
      {/* 1. FLOATING PUSH TOAST POPUP (LIVE UPDATE) */}
      {activePushToast && (
        <div className="fixed top-20 left-4 right-4 sm:left-auto sm:right-8 z-50 max-w-sm sm:w-full bg-slate-900 text-white rounded-2xl p-4 shadow-2xl border border-slate-700 animate-in slide-in-from-top-4 duration-300 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0 mt-0.5">
              {getIcon(activePushToast.type)}
            </div>
            <div>
              <h4 className="font-bold text-xs text-white">
                {activePushToast.title}
              </h4>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                {activePushToast.message}
              </p>
              <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                {activePushToast.timestamp}
              </span>
            </div>
          </div>

          <button
            onClick={dismissPushToast}
            className="text-slate-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. NOTIFICATION DRAWER / MODAL */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-sm">
          <div className="absolute inset-0" onClick={onClose} />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-4 sm:pl-10">
            <div className="w-screen max-w-sm bg-white dark:bg-[#081326] border-l border-sky-100 dark:border-sky-950/80 shadow-2xl flex flex-col">
              
              {/* Header with Navy & Sky Blue Gradient Accent */}
              <div className="p-4 border-b border-sky-100 dark:border-sky-950/80 flex items-center justify-between bg-sky-50/50 dark:bg-[#0b1c38]">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-sky-500" />
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Notifikasi Toko Galas
                  </h3>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={markAllNotificationsAsRead}
                    className="text-xs text-sky-600 dark:text-sky-400 font-semibold px-2 py-1 hover:underline"
                    title="Tandai semua dibaca"
                  >
                    Baca Semua
                  </button>
                  <button
                    onClick={onClose}
                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Notification List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {notifications.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 text-xs">
                    Belum ada notifikasi terkini.
                  </div>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        markNotificationAsRead(notif.id);
                        if (notif.orderId) {
                          setCurrentView('orders');
                          onClose();
                        }
                      }}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer text-xs space-y-1 ${
                        !notif.isRead
                          ? 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-300 dark:border-sky-800'
                          : 'bg-white dark:bg-[#0c182c] border-sky-100 dark:border-sky-950/60 text-slate-600 dark:text-slate-400 hover:bg-sky-50/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getIcon(notif.type)}
                          <span className="font-bold text-slate-900 dark:text-white">
                            {notif.title}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {notif.timestamp}
                        </span>
                      </div>

                      <p className="text-slate-600 dark:text-slate-300 pl-6 leading-relaxed">
                        {notif.message}
                      </p>

                      {notif.orderId && (
                        <div className="pl-6 pt-1">
                          <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1">
                            Buka Detail Pesanan <ExternalLink className="w-3 h-3" />
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Footer */}
              <div className="p-3 border-t border-slate-200 dark:border-slate-800 text-center text-[11px] text-slate-400">
                Pembaruan pengiriman & status pesanan disinkronkan secara real-time.
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
};
