import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  Clock, 
  ExternalLink, 
  RotateCcw, 
  MessageSquare, 
  Star, 
  Copy, 
  Mail, 
  MapPin, 
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  ShieldCheck,
  Search
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order, OrderStatus } from '../types';

export const OrderHistoryView: React.FC = () => {
  const { 
    orders, 
    currentUser, 
    reorderItems, 
    openEmailByOrderId, 
    setIsChatOpen, 
    sendChatMessage,
    setIsReviewModalOpen,
    setReviewingProductId,
    setCurrentView
  } = useStore();

  const [activeTab, setActiveTab] = useState<string>('all');
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);
  const [copiedResi, setCopiedResi] = useState(false);
  const [searchOrderQuery, setSearchOrderQuery] = useState('');

  // Filter orders for current customer
  const userOrders = orders.filter(o => 
    currentUser.role === 'admin' ? true : o.userId === currentUser.id
  );

  const filteredOrders = userOrders.filter(ord => {
    // Tab filter
    if (activeTab !== 'all' && ord.orderStatus !== activeTab) return false;
    // Search query
    if (searchOrderQuery.trim()) {
      const q = searchOrderQuery.toLowerCase();
      const matchNumber = ord.orderNumber.toLowerCase().includes(q);
      const matchItem = ord.items.some(it => it.product.title.toLowerCase().includes(q));
      return matchNumber || matchItem;
    }
    return true;
  });

  // Pagination state for orders
  const [orderPage, setOrderPage] = useState(1);
  const ordersPerPage = 5;

  useEffect(() => {
    setOrderPage(1);
  }, [activeTab, searchOrderQuery]);

  const orderTotalPages = Math.ceil(filteredOrders.length / ordersPerPage) || 1;
  const orderStartIndex = (orderPage - 1) * ordersPerPage;
  const orderEndIndex = Math.min(orderStartIndex + ordersPerPage, filteredOrders.length);
  const paginatedOrders = filteredOrders.slice(orderStartIndex, orderEndIndex);

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'menunggu_pembayaran':
        return <span className="text-xs font-semibold text-sky-700 dark:text-sky-300 bg-sky-500/10 border border-sky-400/20 px-2.5 py-1 rounded-full">Menunggu Pembayaran</span>;
      case 'diproses':
        return <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full">Sedang Diproses</span>;
      case 'dikirim':
        return <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Dalam Pengiriman</span>;
      case 'selesai':
        return <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Selesai</span>;
      case 'dibatalkan':
        return <span className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-500/10 px-2.5 py-1 rounded-full">Dibatalkan</span>;
    }
  };

  const handleCopyResi = (resi: string) => {
    navigator.clipboard.writeText(resi);
    setCopiedResi(true);
    setTimeout(() => setCopiedResi(false), 2000);
  };

  const handleAskAboutOrder = (order: Order) => {
    sendChatMessage(`Halo CS Toko Galas, saya ingin menanyakan status pesanan saya #${order.orderNumber}.`, order.orderNumber);
    setIsChatOpen(true);
  };

  const handleReviewOrder = (order: Order) => {
    if (order.items[0]) {
      setReviewingProductId(order.items[0].product.id);
      setIsReviewModalOpen(true);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-sky-100 dark:border-sky-950/80">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">
            Riwayat Pesanan Pelanggan Toko Galas
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Pantau status pesanan, live tracking kurir pengiriman, dan unduh faktur resmi otomatis.
          </p>
        </div>

        {/* Search inside Orders */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-sky-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Cari nomor pesanan atau barang..."
            value={searchOrderQuery}
            onChange={(e) => setSearchOrderQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-[#0a1628] border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-sky-500 shadow-sm"
          />
        </div>
      </div>

      {/* Tabs Filter (Segmented control) */}
      <div className="flex items-center gap-1.5 overflow-x-auto py-4 text-xs font-medium no-scrollbar">
        {[
          { id: 'all', label: 'Semua Pesanan' },
          { id: 'menunggu_pembayaran', label: 'Menunggu Bayar' },
          { id: 'diproses', label: 'Sedang Diproses' },
          { id: 'dikirim', label: 'Dalam Pengiriman' },
          { id: 'selesai', label: 'Pesanan Selesai' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white font-bold shadow-md shadow-sky-500/25'
                : 'bg-white dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 mt-4 p-8">
          <Package className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700 dark:text-slate-300 text-base">
            Tidak ada pesanan ditemukan
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchOrderQuery ? 'Tidak ada pesanan yang sesuai dengan kata kunci pencarian.' : 'Anda belum memiliki transaksi di kategori ini. Mulai belanja kebutuhan harian Anda sekarang!'}
          </p>
          <button
            onClick={() => setCurrentView('store')}
            className="mt-5 px-5 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-sky-500/20"
          >
            Belanja di Etalase Toko Galas
          </button>
        </div>
      ) : (
        <div className="space-y-4 mt-2">
          {paginatedOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 p-5 shadow-sm hover:shadow-md transition-all space-y-4"
            >
              {/* Order Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-sky-100 dark:border-sky-950/80 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    #{order.orderNumber}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500 dark:text-slate-400">{order.createdAt}</span>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(order.orderStatus)}
                </div>
              </div>

              {/* Order Items */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {order.items.map((item, idx) => (
                  <div key={idx} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.product.image}
                        alt={item.product.title}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-800"
                      />
                      <div className="min-w-0">
                        <h4 className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {item.product.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                          {item.quantity} x Rp {item.product.price.toLocaleString('id-ID')}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200 shrink-0">
                      Rp {(item.product.price * item.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>

              {/* Order Details & Tracking Preview Bar */}
              <div className="p-3 bg-sky-50/60 dark:bg-sky-950/30 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs border border-sky-100 dark:border-sky-900/50">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Truck className="w-4 h-4 text-sky-500 shrink-0" />
                  <span>
                    Status Terkini: <strong>{order.timeline[order.timeline.length - 1]?.description || 'Pesanan tercatat'}</strong>
                  </span>
                </div>

                <button
                  onClick={() => setSelectedOrderDetails(order)}
                  className="text-sky-600 dark:text-sky-400 font-semibold hover:underline flex items-center gap-1"
                >
                  <span>Lihat Detail & Lacak Resi</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Order Actions Row */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="text-slate-500">Total Pembayaran: </span>
                  <span className="font-mono tabular-nums font-bold text-sm text-sky-600 dark:text-sky-400">
                    Rp {order.totalAmount.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Email Invoice */}
                  <button
                    onClick={() => openEmailByOrderId(order.id)}
                    className="px-3 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors flex items-center gap-1.5"
                    title="Buka email faktur otomatis"
                  >
                    <Mail className="w-3.5 h-3.5 text-sky-500" />
                    <span>Faktur Email</span>
                  </button>

                  {/* Ask CS about this order */}
                  <button
                    onClick={() => handleAskAboutOrder(order)}
                    className="px-3 py-1.5 rounded-lg border border-sky-200 dark:border-sky-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Tanya CS</span>
                  </button>

                  {/* Review Button if completed */}
                  {order.orderStatus === 'selesai' && (
                    <button
                      onClick={() => handleReviewOrder(order)}
                      className="px-3 py-1.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-semibold transition-colors flex items-center gap-1.5 border border-sky-300/30"
                    >
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>Beri Ulasan</span>
                    </button>
                  )}

                  {/* Reorder Button */}
                  <button
                    onClick={() => reorderItems(order)}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-xs font-semibold transition-all flex items-center gap-1.5 shadow-sm shadow-sky-500/20 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Beli Lagi</span>
                  </button>
                </div>
              </div>

            </div>
          ))}

          {/* Pagination Controls for Order History */}
          {orderTotalPages > 1 && (
            <div className="p-4 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs mt-4">
              <span className="text-[11px] text-slate-500 font-mono">
                Menampilkan <strong className="text-slate-800 dark:text-white">{orderStartIndex + 1}-{orderEndIndex}</strong> dari <strong className="text-slate-800 dark:text-white">{filteredOrders.length}</strong> pesanan
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setOrderPage(1)}
                  disabled={orderPage === 1}
                  title="Halaman Pertama"
                  className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setOrderPage(prev => Math.max(1, prev - 1))}
                  disabled={orderPage === 1}
                  title="Halaman Sebelumnya"
                  className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: orderTotalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setOrderPage(page)}
                      className={`min-w-7 h-7 px-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                        page === orderPage
                          ? 'bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 text-white shadow-xs'
                          : 'bg-white dark:bg-[#0c182c] border border-sky-100 dark:border-sky-900/60 text-slate-600 dark:text-slate-400 hover:text-sky-600'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setOrderPage(prev => Math.min(orderTotalPages, prev + 1))}
                  disabled={orderPage === orderTotalPages}
                  title="Halaman Selanjutnya"
                  className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setOrderPage(orderTotalPages)}
                  disabled={orderPage === orderTotalPages}
                  title="Halaman Terakhir"
                  className="p-1.5 rounded-lg border border-sky-100 dark:border-sky-900/60 bg-white dark:bg-[#0c182c] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TRACKING TIMELINE MODAL */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div 
            className="bg-white dark:bg-[#091528] rounded-3xl max-w-xl w-full p-6 border border-sky-200 dark:border-sky-900 shadow-2xl relative space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-sky-100 dark:border-sky-950/80">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-sky-500/20 text-sky-400">
                    <Truck className="w-5 h-5 text-sky-400" />
                  </div>
                  <span>Live Tracking Pengiriman Toko Galas</span>
                </h3>
                <p className="text-xs text-sky-600 dark:text-sky-400 font-mono mt-0.5">
                  #{selectedOrderDetails.orderNumber}
                </p>
              </div>
              <button
                onClick={() => setSelectedOrderDetails(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                ✕
              </button>
            </div>

            {/* Courier & Tracking Code Info */}
            <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-slate-600 dark:text-slate-300">Jasa Pengiriman</span>
                <span className="font-bold text-slate-900 dark:text-white text-right">JNE Express Regular (Kurir Mitra Galas)</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-slate-600 dark:text-slate-300">Nomor Resi Logistik</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sky-700 dark:text-sky-300">JNE882910442JKT</span>
                  <button
                    onClick={() => handleCopyResi('JNE882910442JKT')}
                    className="p-1 hover:bg-sky-500/20 rounded text-sky-600 dark:text-sky-400"
                    title="Salin Resi"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {copiedResi && <span className="text-[10px] text-emerald-500 font-semibold">Tersalin!</span>}
                </div>
              </div>
            </div>

            {/* Live Status Stepper Timeline */}
            <div className="space-y-4 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white">Riwayat Perjalanan Paket</h4>
              
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-sky-200 dark:before:bg-sky-900/60">
                {selectedOrderDetails.timeline.map((item, idx) => (
                  <div key={idx} className="relative">
                    {/* Stepper Dot */}
                    <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-gradient-to-tr from-sky-400 to-blue-600 border-2 border-white dark:border-[#091528] ring-2 ring-sky-500/30" />
                    
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-bold text-slate-900 dark:text-white capitalize">
                          {item.status.replace('_', ' ')}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                      {item.location && (
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-red-500" /> {item.location}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Destination Address */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-xs space-y-1">
              <span className="text-slate-400 text-[11px] font-semibold">Tujuan Pengiriman:</span>
              <p className="font-medium text-slate-800 dark:text-slate-200">
                {selectedOrderDetails.customerName} ({selectedOrderDetails.customerPhone})
              </p>
              <p className="text-slate-500">
                {selectedOrderDetails.shippingAddress.street}, {selectedOrderDetails.shippingAddress.city}, {selectedOrderDetails.shippingAddress.province} {selectedOrderDetails.shippingAddress.postalCode}
              </p>
            </div>

            <button
              onClick={() => setSelectedOrderDetails(null)}
              className="w-full py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs rounded-xl"
            >
              Tutup Pelacak
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
