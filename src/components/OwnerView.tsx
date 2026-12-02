import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Clock, 
  CheckCircle2, 
  BarChart3, 
  Sparkles, 
  Store, 
  Calendar,
  CalendarDays,
  Flame,
  ArrowUpRight,
  Activity,
  ChevronLeft,
  ChevronRight,
  Bot,
  Wand2,
  Tag,
  Target,
  Lightbulb,
  Zap,
  ArrowRight,
  RefreshCw,
  Gift,
  Download,
  FileText,
  Printer,
  SlidersHorizontal,
  Layers,
  X,
  FileSpreadsheet
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { generateSalesReportPDF } from '../utils/pdfGenerator';

interface MonthlyDataPoint {
  month: string;
  monthFullName: string;
  quarter: 'q1' | 'q2' | 'q3' | 'q4';
  revenue: number;
  target: number;
  profit: number;
  orders: number;
  growth: string;
}

export const OwnerView: React.FC = () => {
  const { todaySalesAnalytics, currentUser, orders, products, setCurrentView, switchUserRole } = useStore();
  const [chartMetric, setChartMetric] = useState<'revenue' | 'volume'>('revenue');
  const [topProductPage, setTopProductPage] = useState(1);
  const [recentOrderPage, setRecentOrderPage] = useState(1);
  const itemsPerPage = 4;

  const {
    todayRevenue,
    todayOrdersCount,
    todayItemsSold,
    todayAverageOrder,
    hourlySales,
    topProductsToday,
    recentTodayOrders
  } = todaySalesAnalytics;

  const topProductTotalPages = Math.ceil(topProductsToday.length / itemsPerPage) || 1;
  const paginatedTopProducts = topProductsToday.slice((topProductPage - 1) * itemsPerPage, topProductPage * itemsPerPage);

  const recentOrderTotalPages = Math.ceil(recentTodayOrders.length / itemsPerPage) || 1;
  const paginatedRecentOrders = recentTodayOrders.slice((recentOrderPage - 1) * itemsPerPage, recentOrderPage * itemsPerPage);

  // Recharts Weekly Sales Trends State (Last 7 Days)
  const [weeklyMetric, setWeeklyMetric] = useState<'revenue' | 'target' | 'profit' | 'orders'>('revenue');
  const [weeklyChartType, setWeeklyChartType] = useState<'area' | 'bar'>('area');

  // 7 Days Weekly Sales Trends Dataset (Calculated dynamically to anchor on current day)
  const weeklySalesData = useMemo(() => {
    const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const shortDays = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const now = new Date();
    
    // Realistic daily baseline distribution for the preceding 6 days
    const baseRevenues = [2450000, 1980000, 2250000, 2750000, 3200000, 4850000, 3950000];
    const baseOrders = [42, 35, 38, 48, 55, 84, 69];

    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() - (6 - i));
      const dayOfWeek = d.getDay();
      const isToday = i === 6;

      const revenue = isToday 
        ? Math.max(todayRevenue, 3650000 + todayRevenue)
        : baseRevenues[(dayOfWeek + 6) % 7];
      
      const ordersCount = isToday 
        ? Math.max(todayOrdersCount, 54 + todayOrdersCount)
        : baseOrders[(dayOfWeek + 6) % 7];

      const target = (dayOfWeek === 0 || dayOfWeek === 6) ? 3800000 : 2500000;
      const profit = Math.round(revenue * 0.26); // 26% margin
      const avgBasket = Math.round(revenue / Math.max(1, ordersCount));
      const targetDiff = revenue - target;
      const achievementRate = Math.round((revenue / target) * 100);

      return {
        dateStr: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        dayName: dayNames[dayOfWeek],
        shortDay: shortDays[dayOfWeek],
        displayLabel: isToday ? `${shortDays[dayOfWeek]} (Hari Ini)` : `${shortDays[dayOfWeek]}, ${d.getDate()}`,
        fullDate: d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
        revenue,
        target,
        orders: ordersCount,
        profit,
        avgBasket,
        targetDiff,
        achievementRate,
        isToday
      };
    });
  }, [todayRevenue, todayOrdersCount]);

  const totalWeeklyRevenue = useMemo(() => weeklySalesData.reduce((acc, d) => acc + d.revenue, 0), [weeklySalesData]);
  const totalWeeklyTarget = useMemo(() => weeklySalesData.reduce((acc, d) => acc + d.target, 0), [weeklySalesData]);
  const totalWeeklyOrders = useMemo(() => weeklySalesData.reduce((acc, d) => acc + d.orders, 0), [weeklySalesData]);
  const avgDailyRevenue = useMemo(() => Math.round(totalWeeklyRevenue / 7), [totalWeeklyRevenue]);
  const peakDay = useMemo(() => {
    return [...weeklySalesData].sort((a, b) => b.revenue - a.revenue)[0];
  }, [weeklySalesData]);
  const weeklyAchievementRate = useMemo(() => Math.round((totalWeeklyRevenue / totalWeeklyTarget) * 100), [totalWeeklyRevenue, totalWeeklyTarget]);

  // Recharts Monthly Trends State
  const [rechartsMetric, setRechartsMetric] = useState<'revenue' | 'profit' | 'orders'>('revenue');
  const [rechartsChartType, setRechartsChartType] = useState<'area' | 'bar'>('area');
  const [selectedQuarter, setSelectedQuarter] = useState<'all' | 'q1' | 'q2' | 'q3' | 'q4'>('all');

  // PDF Export Modal State
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [pdfReportType, setPdfReportType] = useState<'daily' | 'monthly'>('daily');
  const [pdfPeriodLabel, setPdfPeriodLabel] = useState<string>(() => {
    return new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  });
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  // AI Smart Planner State for OwnerView
  const [isSmartPlannerOpen, setIsSmartPlannerOpen] = useState(false);
  const [isPlanning, setIsPlanning] = useState(false);
  const [plannerSeason, setPlannerSeason] = useState('Gajian Awal Bulan & Akhir Pekan');
  const [plannerMonth, setPlannerMonth] = useState('Oktober 2026');
  const [plannerData, setPlannerData] = useState<any | null>(null);

  // Comprehensive Monthly Sales Historical Dataset for Strategic Decision-Making
  const rawMonthlyData: MonthlyDataPoint[] = [
    { month: 'Jan', monthFullName: 'Januari 2026', quarter: 'q1', revenue: 14200000, target: 12000000, profit: 3550000, orders: 310, growth: '+12%' },
    { month: 'Feb', monthFullName: 'Februari 2026', quarter: 'q1', revenue: 16800000, target: 14000000, profit: 4200000, orders: 380, growth: '+18%' },
    { month: 'Mar', monthFullName: 'Maret 2026', quarter: 'q1', revenue: 21500000, target: 18000000, profit: 5375000, orders: 495, growth: '+28%' },
    { month: 'Apr', monthFullName: 'April 2026', quarter: 'q2', revenue: 28400000, target: 24000000, profit: 7100000, orders: 620, growth: '+32%' },
    { month: 'Mei', monthFullName: 'Mei 2026', quarter: 'q2', revenue: 25100000, target: 22000000, profit: 6275000, orders: 540, growth: '-11%' },
    { month: 'Jun', monthFullName: 'Juni 2026', quarter: 'q2', revenue: 31200000, target: 26000000, profit: 7800000, orders: 710, growth: '+24%' },
    { month: 'Jul', monthFullName: 'Juli 2026', quarter: 'q3', revenue: 36500000, target: 30000000, profit: 9125000, orders: 830, growth: '+17%' },
    { month: 'Agu', monthFullName: 'Agustus 2026', quarter: 'q3', revenue: 34200000, target: 30000000, profit: 8550000, orders: 765, growth: '-6%' },
    { month: 'Sep', monthFullName: 'September 2026', quarter: 'q3', revenue: 39800000, target: 32000000, profit: 9950000, orders: 910, growth: '+16%' },
    { month: 'Okt', monthFullName: 'Oktober 2026 (Aktif)', quarter: 'q4', revenue: 44600000 + todayRevenue, target: 35000000, profit: 11150000 + Math.round(todayRevenue * 0.25), orders: 1040 + todayOrdersCount, growth: '+14%' },
    { month: 'Nov', monthFullName: 'November 2026 (Proyeksi)', quarter: 'q4', revenue: 48500000, target: 40000000, profit: 12125000, orders: 1120, growth: '+9%' },
    { month: 'Des', monthFullName: 'Desember 2026 (Proyeksi Puncak)', quarter: 'q4', revenue: 56000000, target: 45000000, profit: 14000000, orders: 1350, growth: '+15%' }
  ];

  const filteredMonthlyData = rawMonthlyData.filter(item => {
    if (selectedQuarter === 'all') return true;
    return item.quarter === selectedQuarter;
  });

  const totalAnnualRevenue = rawMonthlyData.reduce((acc, d) => acc + d.revenue, 0);
  const totalAnnualTarget = rawMonthlyData.reduce((acc, d) => acc + d.target, 0);
  const targetAchievementRate = Math.round((totalAnnualRevenue / totalAnnualTarget) * 100);

  const handleDownloadPDF = () => {
    setIsExportingPdf(true);
    try {
      generateSalesReportPDF({
        reportType: pdfReportType,
        periodLabel: pdfPeriodLabel,
        generatedBy: `Owner: ${currentUser.name} (Toko Galas)`,
        orders,
        products,
        totalRevenue: pdfReportType === 'daily' ? todayRevenue : totalAnnualRevenue,
        totalOrdersCount: pdfReportType === 'daily' ? todayOrdersCount : rawMonthlyData.reduce((s, d) => s + d.orders, 0),
        totalItemsSold: todayItemsSold || products.reduce((s, p) => s + p.soldCount, 0),
        averageOrderValue: todayAverageOrder || Math.round(totalAnnualRevenue / Math.max(1, rawMonthlyData.reduce((s, d) => s + d.orders, 0)))
      });
      setIsPdfModalOpen(false);
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleGenerateSmartPlan = async () => {
    setIsPlanning(true);
    try {
      const res = await fetch('/api/ai/owner-smart-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalRevenue: todayRevenue,
          topProducts: topProductsToday.slice(0, 5).map(p => ({
            title: p.product.title,
            soldToday: p.soldToday,
            revenue: p.revenueToday,
            category: p.product.category
          })),
          selectedMonth: plannerMonth,
          currentSeason: plannerSeason
        })
      });
      const data = await res.json();
      if (data.success) {
        setPlannerData(data);
      }
    } catch (err) {
      console.error('Failed to generate smart plan', err);
    } finally {
      setIsPlanning(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner Khusus Owner */}
      <div className="p-5 rounded-3xl bg-gradient-to-r from-[#060e1f] via-[#0c2246] to-[#0284c7] text-white border border-sky-500/30 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center font-bold text-sky-300 border border-white/20 shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-lg text-white font-display">
                Executive Owner Dashboard
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-400 text-slate-950 font-extrabold text-[10px] tracking-wide uppercase flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-ping" />
                Live Realtime
              </span>
            </div>
            <p className="text-xs text-sky-200/90 mt-0.5">
              Owner: <strong className="text-white">{currentUser.name}</strong> · Monitoring Analitik Visual Recharts & Strategi Omset Toko Galas
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Tombol Ke Katalog Belanja */}
          <button
            onClick={() => setCurrentView('store')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs backdrop-blur-sm transition-all border border-white/20 active:scale-95 cursor-pointer shadow-sm"
            title="Buka etalase belanja Toko Galas"
          >
            <Store className="w-4 h-4 text-cyan-300" />
            <span>Ke Katalog Belanja</span>
          </button>

          {/* Tombol Ke Admin Toko */}
          <button
            onClick={() => {
              switchUserRole('admin');
              setCurrentView('admin');
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500/25 hover:bg-blue-500/40 text-blue-200 font-bold text-xs backdrop-blur-sm transition-all border border-blue-400/30 active:scale-95 cursor-pointer"
            title="Kelola stok dan produk di Admin Toko"
          >
            <Layers className="w-4 h-4 text-sky-300" />
            <span>Ke Admin Toko</span>
          </button>

          {/* Tombol Unduh Laporan PDF */}
          <button
            onClick={() => setIsPdfModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs backdrop-blur-sm transition-all border border-white/20 active:scale-95 cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4 text-sky-300" />
            <span>Unduh Laporan PDF</span>
          </button>

          {/* Tombol AI Smart Planner */}
          <button
            onClick={() => {
              setIsSmartPlannerOpen(true);
              if (!plannerData) handleGenerateSmartPlan();
            }}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/25 transition-transform active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>AI Smart Planner Toko</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-mono bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
            <Calendar className="w-4 h-4 text-sky-300" />
            <span>Hari Ini: {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>
        </div>
      </div>

      {/* 4 Kartu KPI Utama Penjualan Hari Ini */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Omset Hari Ini */}
        <div className="p-5 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 flex items-center justify-between">
            <span>Omset Penjualan Hari Ini</span>
            <DollarSign className="w-4 h-4 text-emerald-500" />
          </span>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
            Rp {todayRevenue.toLocaleString('id-ID')}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold pt-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Terus bertambah secara realtime</span>
          </div>
        </div>

        {/* KPI 2: Transaksi Sukses */}
        <div className="p-5 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 flex items-center justify-between">
            <span>Transaksi Sukses Hari Ini</span>
            <CheckCircle2 className="w-4 h-4 text-sky-500" />
          </span>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {todayOrdersCount} Transaksi
          </p>
          <span className="text-[11px] text-slate-400 pt-1 block">
            Online checkout + Struk kasir gerai
          </span>
        </div>

        {/* KPI 3: Unit Terjual Hari Ini */}
        <div className="p-5 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 flex items-center justify-between">
            <span>Barang Terjual Hari Ini</span>
            <ShoppingBag className="w-4 h-4 text-blue-500" />
          </span>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
            {todayItemsSold} Unit
          </p>
          <span className="text-[11px] text-slate-400 pt-1 block">
            Sembako, ATK, Listrik & Jajanan
          </span>
        </div>

        {/* KPI 4: Rata-Rata Keranjang */}
        <div className="p-5 bg-white dark:bg-[#0a1628] rounded-2xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-1">
          <span className="text-xs text-slate-500 flex items-center justify-between">
            <span>Rata-Rata Nilai Transaksi</span>
            <Activity className="w-4 h-4 text-cyan-500" />
          </span>
          <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white">
            Rp {todayAverageOrder.toLocaleString('id-ID')}
          </p>
          <span className="text-[11px] text-slate-400 pt-1 block">
            Nilai keranjang belanja rata-rata
          </span>
        </div>

      </div>

      {/* SEKSI: WEEKLY SALES TRENDS (TREN PENJUALAN 7 HARI TERAKHIR BERBASIS RECHARTS) */}
      <div className="bg-white dark:bg-[#0a1628] p-6 sm:p-7 rounded-3xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-6">
        
        {/* Header Seksi Weekly Trends */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-sky-100 dark:border-sky-950 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <div className="p-1.5 rounded-xl bg-gradient-to-tr from-blue-700 to-sky-500 text-white shadow-sm shadow-sky-500/30">
                <CalendarDays className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-base sm:text-lg font-bold font-display text-slate-900 dark:text-white">
                Weekly Sales Trends (Tren Penjualan 7 Hari Terakhir)
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold text-[10px] font-mono border border-sky-500/20">
                7 Hari Terakhir
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] font-mono border border-emerald-500/20">
                Realisasi: {weeklyAchievementRate}% Target
              </span>
            </div>
            <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
              Ringkasan visual performa omset harian selama 7 hari terakhir berbasis Recharts untuk memantau pendapatan, pencapaian target harian, dan evaluasi ritme performa toko bagi Owner Toko Galas.
            </p>
          </div>

          {/* Controls: Metrik & Tipe Chart */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            
            {/* Toggle Metrik Weekly */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setWeeklyMetric('revenue')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  weeklyMetric === 'revenue'
                    ? 'bg-blue-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Omset Harian
              </button>
              <button
                onClick={() => setWeeklyMetric('target')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  weeklyMetric === 'target'
                    ? 'bg-sky-500 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Omset vs Target
              </button>
              <button
                onClick={() => setWeeklyMetric('profit')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  weeklyMetric === 'profit'
                    ? 'bg-emerald-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Estimasi Laba
              </button>
              <button
                onClick={() => setWeeklyMetric('orders')}
                className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  weeklyMetric === 'orders'
                    ? 'bg-cyan-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Transaksi
              </button>
            </div>

            {/* Toggle Tipe Chart: Area vs Bar */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setWeeklyChartType('area')}
                title="Area Chart (Grafik Tren Halus)"
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  weeklyChartType === 'area'
                    ? 'bg-sky-500 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setWeeklyChartType('bar')}
                title="Bar Chart (Grafik Batang)"
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  weeklyChartType === 'bar'
                    ? 'bg-sky-500 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>

        {/* 4 Kartu KPI Ringkasan Mingguan (Last 7 Days) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          <div className="p-4 bg-slate-50/80 dark:bg-slate-900/60 rounded-2xl border border-sky-100 dark:border-sky-950/80 space-y-1">
            <span className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
              <span>Total Omset 7 Hari</span>
              <DollarSign className="w-3.5 h-3.5 text-blue-500" />
            </span>
            <p className="text-xl font-bold text-slate-900 dark:text-white font-mono">
              Rp {totalWeeklyRevenue.toLocaleString('id-ID')}
            </p>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" />
              <span>Target: Rp {totalWeeklyTarget.toLocaleString('id-ID')}</span>
            </span>
          </div>

          <div className="p-4 bg-slate-50/80 dark:bg-slate-900/60 rounded-2xl border border-sky-100 dark:border-sky-950/80 space-y-1">
            <span className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
              <span>Rata-Rata Omset / Hari</span>
              <Activity className="w-3.5 h-3.5 text-cyan-500" />
            </span>
            <p className="text-xl font-bold text-slate-900 dark:text-white font-mono">
              Rp {avgDailyRevenue.toLocaleString('id-ID')}
            </p>
            <span className="text-[10px] text-slate-400 block">
              Dari {totalWeeklyOrders} total pesanan 7 hari
            </span>
          </div>

          <div className="p-4 bg-slate-50/80 dark:bg-slate-900/60 rounded-2xl border border-sky-100 dark:border-sky-950/80 space-y-1">
            <span className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
              <span>Hari Penjualan Terbaik (Peak)</span>
              <Flame className="w-3.5 h-3.5 text-amber-500" />
            </span>
            <p className="text-xl font-bold text-slate-900 dark:text-white font-mono">
              {peakDay.dayName}
            </p>
            <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold block font-mono">
              Rp {peakDay.revenue.toLocaleString('id-ID')} ({peakDay.orders} order)
            </span>
          </div>

          <div className="p-4 bg-slate-50/80 dark:bg-slate-900/60 rounded-2xl border border-sky-100 dark:border-sky-950/80 space-y-1">
            <span className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
              <span>Target Achievement Rate</span>
              <Target className="w-3.5 h-3.5 text-emerald-500" />
            </span>
            <p className="text-xl font-bold text-slate-900 dark:text-white font-mono">
              {weeklyAchievementRate}%
            </p>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block">
              {weeklyAchievementRate >= 100 ? 'Melampaui target mingguan' : 'Mendekati target mingguan'}
            </span>
          </div>

        </div>

        {/* Visualisasi Recharts untuk 7 Hari Terakhir */}
        <div className="h-64 sm:h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            {weeklyChartType === 'area' ? (
              <AreaChart data={weeklySalesData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorWeeklyRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.45}/>
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorWeeklyTarget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorWeeklyProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.45}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorWeeklyOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.45}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} vertical={false} />
                <XAxis 
                  dataKey="displayLabel" 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#cbd5e1', opacity: 0.3 }}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#cbd5e1', opacity: 0.3 }}
                  tickFormatter={(val) => weeklyMetric === 'orders' ? `${val}` : `${(val / 1000000).toFixed(1)} jt`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#071226',
                    borderColor: '#0284c7',
                    borderRadius: '16px',
                    color: '#ffffff',
                    fontSize: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)'
                  }}
                  formatter={(val: any, name: any) => [
                    weeklyMetric === 'orders' 
                      ? `${val} Pesanan Selesai` 
                      : `Rp ${Number(val).toLocaleString('id-ID')}`,
                    name
                  ]}
                  labelFormatter={(lbl, payload) => {
                    const item = payload && payload[0]?.payload;
                    return item ? `${item.fullDate}` : lbl;
                  }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  formatter={(value) => (
                    <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">{value}</span>
                  )}
                />

                {weeklyMetric === 'revenue' && (
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    name="Omset Harian (Rp)" 
                    stroke="#0284c7" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorWeeklyRev)" 
                    dot={{ fill: '#0284c7', r: 4, strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 6, fill: '#38bdf8', stroke: '#071226', strokeWidth: 2 }}
                  />
                )}

                {weeklyMetric === 'target' && (
                  <>
                    <Area 
                      type="monotone" 
                      dataKey="target" 
                      name="Target Harian (Rp)" 
                      stroke="#94a3b8" 
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      fillOpacity={1} 
                      fill="url(#colorWeeklyTarget)" 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      name="Realisasi Omset (Rp)" 
                      stroke="#0284c7" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorWeeklyRev)" 
                      dot={{ fill: '#0284c7', r: 4, strokeWidth: 2, stroke: '#ffffff' }}
                      activeDot={{ r: 6, fill: '#38bdf8', stroke: '#071226', strokeWidth: 2 }}
                    />
                  </>
                )}

                {weeklyMetric === 'profit' && (
                  <Area 
                    type="monotone" 
                    dataKey="profit" 
                    name="Estimasi Laba Bersih (Rp)" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorWeeklyProfit)" 
                    dot={{ fill: '#10b981', r: 4, strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 6, fill: '#34d399', stroke: '#071226', strokeWidth: 2 }}
                  />
                )}

                {weeklyMetric === 'orders' && (
                  <Area 
                    type="monotone" 
                    dataKey="orders" 
                    name="Volume Transaksi Selesai" 
                    stroke="#06b6d4" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorWeeklyOrders)" 
                    dot={{ fill: '#06b6d4', r: 4, strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 6, fill: '#22d3ee', stroke: '#071226', strokeWidth: 2 }}
                  />
                )}
              </AreaChart>
            ) : (
              <BarChart data={weeklySalesData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} vertical={false} />
                <XAxis 
                  dataKey="displayLabel" 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#cbd5e1', opacity: 0.3 }}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#cbd5e1', opacity: 0.3 }}
                  tickFormatter={(val) => weeklyMetric === 'orders' ? `${val}` : `${(val / 1000000).toFixed(1)} jt`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#071226',
                    borderColor: '#0284c7',
                    borderRadius: '16px',
                    color: '#ffffff',
                    fontSize: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)'
                  }}
                  formatter={(val: any, name: any) => [
                    weeklyMetric === 'orders' 
                      ? `${val} Pesanan` 
                      : `Rp ${Number(val).toLocaleString('id-ID')}`,
                    name
                  ]}
                  labelFormatter={(lbl, payload) => {
                    const item = payload && payload[0]?.payload;
                    return item ? `${item.fullDate}` : lbl;
                  }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  formatter={(value) => (
                    <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">{value}</span>
                  )}
                />

                {weeklyMetric === 'revenue' && (
                  <Bar dataKey="revenue" name="Omset Harian (Rp)" fill="#0284c7" radius={[6, 6, 0, 0]} />
                )}

                {weeklyMetric === 'target' && (
                  <>
                    <Bar dataKey="target" name="Target Harian" fill="#94a3b8" radius={[6, 6, 0, 0]} opacity={0.4} />
                    <Bar dataKey="revenue" name="Realisasi Omset" fill="#0284c7" radius={[6, 6, 0, 0]} />
                  </>
                )}

                {weeklyMetric === 'profit' && (
                  <Bar dataKey="profit" name="Estimasi Laba Bersih (Rp)" fill="#10b981" radius={[6, 6, 0, 0]} />
                )}

                {weeklyMetric === 'orders' && (
                  <Bar dataKey="orders" name="Volume Pesanan" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                )}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Breakdown Jalur 7 Hari Terakhir (Day-by-Day Strip) */}
        <div className="pt-2 border-t border-sky-100 dark:border-sky-950">
          <div className="flex flex-wrap items-center justify-between gap-1.5 mb-3 text-xs text-slate-500 font-semibold">
            <span>Rincian Harian 7 Hari Terakhir:</span>
            <span className="font-mono text-[11px] text-sky-600 dark:text-sky-400">
              Sinkronisasi realtime pesanan masuk
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {weeklySalesData.map((day, idx) => {
              const isAhead = day.targetDiff >= 0;
              return (
                <div 
                  key={idx}
                  className={`p-3 rounded-2xl border transition-all text-xs flex flex-col justify-between gap-1.5 ${
                    day.isToday
                      ? 'bg-gradient-to-b from-sky-500/10 via-blue-600/10 to-transparent border-sky-400 dark:border-sky-600 shadow-md shadow-sky-500/10 ring-1 ring-sky-400/40'
                      : 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800/80 hover:border-sky-300 dark:hover:border-sky-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-bold ${day.isToday ? 'text-sky-600 dark:text-sky-400' : 'text-slate-800 dark:text-slate-200'}`}>
                      {day.dayName}
                    </span>
                    {day.isToday && (
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping" title="Hari Ini" />
                    )}
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono">
                    {day.dateStr}
                  </span>

                  <p className="font-mono font-extrabold text-sm text-slate-900 dark:text-white mt-1">
                    Rp {(day.revenue / 1000000).toFixed(2)} jt
                  </p>

                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className={isAhead ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-amber-600 dark:text-amber-400 font-semibold'}>
                        {day.achievementRate}% Target
                      </span>
                      <span className="text-slate-400">{day.orders} ord</span>
                    </div>

                    {/* Progress Bar Target */}
                    <div className="w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${isAhead ? 'bg-emerald-500' : 'bg-amber-500'}`}
                        style={{ width: `${Math.min(100, day.achievementRate)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* SEKSI UTAMA 1: VISUALISASI CHART RECHARTS TREN PENJUALAN BULANAN (STRATEGIC DECISION-MAKING) */}
      <div className="bg-white dark:bg-[#0a1628] p-6 sm:p-7 rounded-3xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-6">
        
        {/* Header Seksi Recharts */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-sky-100 dark:border-sky-950 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <div className="p-1.5 rounded-lg bg-sky-500/10 text-sky-500 shrink-0">
                <BarChart3 className="w-5 h-5 text-sky-500" />
              </div>
              <h2 className="text-base sm:text-lg font-bold font-display text-slate-900 dark:text-white">
                Analisis Tren Penjualan Bulanan Strategis (Visualisasi Recharts)
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] font-mono">
                Pencapaian: {targetAchievementRate}% Target
              </span>
            </div>
            <p className="text-xs text-slate-500 max-w-2xl">
              Visualisasi tren omset historis bulanan, realisasi target penjualan retail, margin estimasi laba bersih, dan volume transaksi untuk membantu owner mengambil keputusan ekspansi dan alokasi modal kerja.
            </p>
          </div>

          {/* Controls: Metrik & Tipe Chart */}
          <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
            
            {/* Filter Kuartal */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setSelectedQuarter('all')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  selectedQuarter === 'all'
                    ? 'bg-sky-500 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                12 Bulan
              </button>
              <button
                onClick={() => setSelectedQuarter('q1')}
                className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                  selectedQuarter === 'q1'
                    ? 'bg-sky-500 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Q1
              </button>
              <button
                onClick={() => setSelectedQuarter('q2')}
                className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                  selectedQuarter === 'q2'
                    ? 'bg-sky-500 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Q2
              </button>
              <button
                onClick={() => setSelectedQuarter('q3')}
                className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                  selectedQuarter === 'q3'
                    ? 'bg-sky-500 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Q3
              </button>
              <button
                onClick={() => setSelectedQuarter('q4')}
                className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${
                  selectedQuarter === 'q4'
                    ? 'bg-sky-500 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Q4
              </button>
            </div>

            {/* Toggle Metrik Recharts */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setRechartsMetric('revenue')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  rechartsMetric === 'revenue'
                    ? 'bg-blue-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Omset vs Target
              </button>
              <button
                onClick={() => setRechartsMetric('profit')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  rechartsMetric === 'profit'
                    ? 'bg-emerald-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Laba Bersih
              </button>
              <button
                onClick={() => setRechartsMetric('orders')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  rechartsMetric === 'orders'
                    ? 'bg-cyan-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Volume Transaksi
              </button>
            </div>

            {/* Toggle Tipe Chart: Area vs Bar */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setRechartsChartType('area')}
                title="Area Chart"
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  rechartsChartType === 'area'
                    ? 'bg-sky-500 text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setRechartsChartType('bar')}
                title="Bar Chart"
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  rechartsChartType === 'bar'
                    ? 'bg-sky-500 text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>

        {/* Render Komponen Recharts Container */}
        <div className="h-64 sm:h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            {rechartsChartType === 'area' ? (
              <AreaChart data={filteredMonthlyData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.45}/>
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#94a3b8" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.45}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.45}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} vertical={false} />
                <XAxis 
                  dataKey="month" 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#cbd5e1', opacity: 0.3 }}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#cbd5e1', opacity: 0.3 }}
                  tickFormatter={(val) => rechartsMetric === 'orders' ? `${val}` : `${(val / 1000000).toFixed(0)} jt`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#071226',
                    borderColor: '#0284c7',
                    borderRadius: '16px',
                    color: '#ffffff',
                    fontSize: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)'
                  }}
                  formatter={(val: any) => [
                    rechartsMetric === 'orders' ? `${val} Pesanan` : `Rp ${Number(val).toLocaleString('id-ID')}`,
                    ''
                  ]}
                  labelFormatter={(lbl) => {
                    const match = rawMonthlyData.find(d => d.month === lbl);
                    return match ? match.monthFullName : lbl;
                  }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  formatter={(value) => (
                    <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">{value}</span>
                  )}
                />

                {rechartsMetric === 'revenue' && (
                  <>
                    <Area 
                      type="monotone" 
                      dataKey="target" 
                      name="Target Omset" 
                      stroke="#94a3b8" 
                      strokeDasharray="4 4"
                      fillOpacity={1} 
                      fill="url(#colorTarget)" 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      name="Omset Realisasi (Rp)" 
                      stroke="#0284c7" 
                      strokeWidth={2.5}
                      fillOpacity={1} 
                      fill="url(#colorRevenue)" 
                    />
                  </>
                )}

                {rechartsMetric === 'profit' && (
                  <Area 
                    type="monotone" 
                    dataKey="profit" 
                    name="Estimasi Laba Bersih (Rp)" 
                    stroke="#10b981" 
                    strokeWidth={2.5}
                    fillOpacity={1} 
                    fill="url(#colorProfit)" 
                  />
                )}

                {rechartsMetric === 'orders' && (
                  <Area 
                    type="monotone" 
                    dataKey="orders" 
                    name="Jumlah Transaksi" 
                    stroke="#06b6d4" 
                    strokeWidth={2.5}
                    fillOpacity={1} 
                    fill="url(#colorOrders)" 
                  />
                )}
              </AreaChart>
            ) : (
              <BarChart data={filteredMonthlyData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} vertical={false} />
                <XAxis 
                  dataKey="month" 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#cbd5e1', opacity: 0.3 }}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                  axisLine={{ stroke: '#cbd5e1', opacity: 0.3 }}
                  tickFormatter={(val) => rechartsMetric === 'orders' ? `${val}` : `${(val / 1000000).toFixed(0)} jt`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#071226',
                    borderColor: '#0284c7',
                    borderRadius: '16px',
                    color: '#ffffff',
                    fontSize: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)'
                  }}
                  formatter={(val: any) => [
                    rechartsMetric === 'orders' ? `${val} Pesanan` : `Rp ${Number(val).toLocaleString('id-ID')}`,
                    ''
                  ]}
                  labelFormatter={(lbl) => {
                    const match = rawMonthlyData.find(d => d.month === lbl);
                    return match ? match.monthFullName : lbl;
                  }}
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  formatter={(value) => (
                    <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">{value}</span>
                  )}
                />

                {rechartsMetric === 'revenue' && (
                  <>
                    <Bar dataKey="target" name="Target Omset" fill="#94a3b8" radius={[6, 6, 0, 0]} opacity={0.5} />
                    <Bar dataKey="revenue" name="Omset Realisasi (Rp)" fill="#0284c7" radius={[6, 6, 0, 0]} />
                  </>
                )}

                {rechartsMetric === 'profit' && (
                  <Bar dataKey="profit" name="Estimasi Laba Bersih (Rp)" fill="#10b981" radius={[6, 6, 0, 0]} />
                )}

                {rechartsMetric === 'orders' && (
                  <Bar dataKey="orders" name="Jumlah Transaksi" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                )}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* 4 Kartu Insight Strategis Keputusan Bisnis Owner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          
          <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-sky-100 dark:border-sky-950/80 space-y-1">
            <span className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
              <span>Bulan Puncak Penjualan</span>
              <Flame className="w-3.5 h-3.5 text-amber-500" />
            </span>
            <p className="text-base font-bold text-slate-900 dark:text-white font-mono">
              Desember (Rp 56.0 jt)
            </p>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold block">
              Tren belanja akhir tahun & liburan sekolah
            </span>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-sky-100 dark:border-sky-950/80 space-y-1">
            <span className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
              <span>Pencapaian Target Q4</span>
              <Target className="w-3.5 h-3.5 text-sky-500" />
            </span>
            <p className="text-base font-bold text-slate-900 dark:text-white font-mono">
              Rp 149.1 jt / Rp 120 jt
            </p>
            <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold block">
              124% di atas estimasi target Q4
            </span>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-sky-100 dark:border-sky-950/80 space-y-1">
            <span className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
              <span>Rata-Rata Margin Laba</span>
              <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
            </span>
            <p className="text-base font-bold text-slate-900 dark:text-white font-mono">
              25.0% Margin Kotor
            </p>
            <span className="text-[10px] text-slate-400 block">
              Sembako 18%, ATK 32%, Listrik 28%
            </span>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-sky-100 dark:border-sky-950/80 space-y-1">
            <span className="text-[11px] text-slate-500 font-medium flex items-center justify-between">
              <span>Rekomendasi Taktis Owner</span>
              <Lightbulb className="w-3.5 h-3.5 text-cyan-500" />
            </span>
            <p className="text-xs font-bold text-sky-600 dark:text-sky-400 leading-snug">
              Perbanyak Stok Sembako Q4
            </p>
            <span className="text-[10px] text-slate-400 block">
              Optimalkan modal kulakan awal bulan
            </span>
          </div>

        </div>

      </div>

      {/* SEKSI 2: GRAFIK PENJUALAN TERJUAL HARI INI (REALTIME PER JAM) */}
      <div className="bg-white dark:bg-[#0a1628] p-6 sm:p-7 rounded-3xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="text-base sm:text-lg font-bold font-display text-slate-900 dark:text-white">
                Dinamika Penjualan Terjual Hari Ini (Per Jam Realtime)
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Visualisasi dinamika transaksi masuk dari pukul 08:00 hingga saat ini secara otomatis terbarui saat order selesai.
            </p>
          </div>

          {/* Toggle Metrik Hari Ini */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs font-semibold self-start sm:self-auto">
            <button
              onClick={() => setChartMetric('revenue')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                chartMetric === 'revenue'
                  ? 'bg-sky-500 text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Grafik Omset (Rp)
            </button>
            <button
              onClick={() => setChartMetric('volume')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                chartMetric === 'volume'
                  ? 'bg-sky-500 text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Grafik Volume Transaksi
            </button>
          </div>
        </div>

        {/* Visual Realtime Bar Chart */}
        <div className="pt-4 overflow-x-auto no-scrollbar">
          <div className="h-56 min-w-[420px] flex items-end justify-between gap-2 sm:gap-4 px-2 border-b border-sky-100 dark:border-sky-950 pb-2">
            {hourlySales.map((item, idx) => {
              const isCurrent = idx === hourlySales.length - 1;
              const displayVal = chartMetric === 'revenue' 
                ? `Rp ${(item.sales / 1000).toFixed(0)}k` 
                : `${item.count} order`;

              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative">
                  
                  {/* Tooltip Hover Nilai */}
                  <div className="text-[10px] font-mono font-bold text-slate-500 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors tabular-nums">
                    {displayVal}
                  </div>

                  {/* Batang Grafik Bar */}
                  <div className="w-full bg-slate-100 dark:bg-slate-900/80 rounded-2xl h-40 flex items-end p-1.5 relative overflow-hidden">
                    <div
                      className={`w-full rounded-xl transition-all duration-700 ${
                        isCurrent
                          ? 'bg-gradient-to-t from-blue-700 via-sky-500 to-cyan-300 shadow-md shadow-sky-500/40 animate-pulse'
                          : 'bg-gradient-to-t from-slate-800 to-sky-600/80 group-hover:from-sky-600 group-hover:to-cyan-400'
                      }`}
                      style={{ height: `${item.heightPercent}%` }}
                    />
                  </div>

                  {/* Label Jam */}
                  <span className={`text-[11px] font-medium ${isCurrent ? 'text-sky-600 dark:text-sky-400 font-bold' : 'text-slate-500'}`}>
                    {item.hour}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Keterangan & Status Singkat */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 pt-2 gap-2">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-md bg-gradient-to-t from-blue-700 to-cyan-300 inline-block" />
            <span>Kolom bercahaya menunjukkan performa jam aktif saat ini</span>
          </div>
          <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
            Omset Hari Ini: Rp {todayRevenue.toLocaleString('id-ID')}
          </span>
        </div>

      </div>

      {/* Grid Bawah: Top Produk Terjual Hari Ini & Live Transaksi Terakhir (DENGAN PAGINATION) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Top Produk Terjual Hari Ini */}
        <div className="bg-white dark:bg-[#0a1628] p-5 sm:p-6 rounded-3xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sky-100 dark:border-sky-950">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-sky-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Produk Paling Laris Terjual Hari Ini
              </h3>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              Volume Terbanyak ({topProductsToday.length})
            </span>
          </div>

          <div className="space-y-3">
            {topProductsToday.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                Belum ada produk yang terjual hari ini.
              </div>
            ) : (
              paginatedTopProducts.map((item, idx) => (
                <div key={item.product.id} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono font-bold text-slate-400 w-4 text-center">
                      {(topProductPage - 1) * itemsPerPage + idx + 1}.
                    </span>
                    <img 
                      src={item.product.image} 
                      alt={item.product.title} 
                      className="w-9 h-9 rounded-xl object-cover bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-800"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-white truncate">
                        {item.product.title}
                      </p>
                      <span className="font-mono text-[11px] text-slate-400">
                        {item.product.sku} · {item.product.category}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-mono font-bold text-sky-600 dark:text-sky-400">
                      {item.soldToday} terjual
                    </p>
                    <span className="font-mono text-[10px] text-slate-400">
                      Rp {item.revenueToday.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination Controls for Top Products */}
          {topProductTotalPages > 1 && (
            <div className="flex items-center justify-between pt-2 border-t border-sky-100 dark:border-sky-950 text-[11px] text-slate-500 font-mono">
              <span>Hal {topProductPage} dari {topProductTotalPages}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setTopProductPage(prev => Math.max(1, prev - 1))}
                  disabled={topProductPage === 1}
                  className="p-1 rounded-md border border-sky-100 dark:border-sky-900/60 disabled:opacity-30 cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-950/40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setTopProductPage(prev => Math.min(topProductTotalPages, prev + 1))}
                  disabled={topProductPage === topProductTotalPages}
                  className="p-1 rounded-md border border-sky-100 dark:border-sky-900/60 disabled:opacity-30 cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-950/40"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Live Transaksi Terakhir Hari Ini */}
        <div className="bg-white dark:bg-[#0a1628] p-5 sm:p-6 rounded-3xl border border-sky-100 dark:border-sky-900/60 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-sky-100 dark:border-sky-950">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Live Transaksi Terakhir Masuk
              </h3>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              {recentTodayOrders.length} Masuk
            </span>
          </div>

          <div className="space-y-3">
            {recentTodayOrders.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                Belum ada transaksi yang tercatat hari ini.
              </div>
            ) : (
              paginatedRecentOrders.map((ord) => (
                <div key={ord.id} className="p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-900/50 border border-sky-100/60 dark:border-sky-950/60 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {ord.orderNumber}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-500/10 text-sky-600 dark:text-sky-400 uppercase">
                        {ord.paymentMethod}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {ord.customerName} · {ord.createdAt}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-mono font-bold text-slate-900 dark:text-white">
                      Rp {ord.totalAmount.toLocaleString('id-ID')}
                    </p>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-end gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Lunas
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination Controls for Recent Orders */}
          {recentOrderTotalPages > 1 && (
            <div className="flex items-center justify-between pt-2 border-t border-sky-100 dark:border-sky-950 text-[11px] text-slate-500 font-mono">
              <span>Hal {recentOrderPage} dari {recentOrderTotalPages}</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setRecentOrderPage(prev => Math.max(1, prev - 1))}
                  disabled={recentOrderPage === 1}
                  className="p-1 rounded-md border border-sky-100 dark:border-sky-900/60 disabled:opacity-30 cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-950/40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setRecentOrderPage(prev => Math.min(recentOrderTotalPages, prev + 1))}
                  disabled={recentOrderPage === recentOrderTotalPages}
                  className="p-1 rounded-md border border-sky-100 dark:border-sky-900/60 disabled:opacity-30 cursor-pointer hover:bg-sky-50 dark:hover:bg-sky-950/40"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* MODAL 1: UNDUH LAPORAN PENJUALAN PDF */}
      {isPdfModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div 
            className="bg-white dark:bg-[#091528] rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 border border-sky-200 dark:border-sky-900 shadow-2xl relative space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-sky-100 dark:border-sky-950">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-sky-500/10 text-sky-500">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Unduh Laporan Penjualan Resmi PDF
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Format cetak terstandarisasi untuk Owner & Pajak
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsPdfModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1.5 font-semibold">
                  Pilih Periode Laporan:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPdfReportType('daily');
                      setPdfPeriodLabel(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }));
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      pdfReportType === 'daily'
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="block text-xs">📅 Laporan Harian</span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Hari ini & transaksi aktif</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPdfReportType('monthly');
                      setPdfPeriodLabel('Bulan Oktober 2026 (Kuartal 4)');
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      pdfReportType === 'monthly'
                        ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200 font-bold'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="block text-xs">📊 Laporan Bulanan</span>
                    <span className="text-[10px] text-slate-400 mt-0.5 block">Rekapitulasi 1 bulan penuh</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-300 mb-1 font-semibold">
                  Label / Keterangan Periode:
                </label>
                <input
                  type="text"
                  value={pdfPeriodLabel}
                  onChange={(e) => setPdfPeriodLabel(e.target.value)}
                  placeholder="Contoh: Oktober 2026 atau 12 Oktober 2026"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-sky-200 dark:border-sky-900 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              {/* Ringkasan Data yang Akan Diekspor */}
              <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-sky-100 dark:border-sky-900/50 space-y-1.5 text-[11px]">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Estimasi Omset:</span>
                  <span className="font-mono font-bold text-sky-600 dark:text-sky-400">
                    Rp {(pdfReportType === 'daily' ? todayRevenue : totalAnnualRevenue).toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Transaksi Terdata:</span>
                  <span className="font-mono font-bold">
                    {pdfReportType === 'daily' ? todayOrdersCount : rawMonthlyData.reduce((s, d) => s + d.orders, 0)} Pesanan
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Format Dokumen:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">PDF Standar A4 (Kop Toko Galas)</span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPdfModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  disabled={isExportingPdf}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-blue-700 via-sky-600 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white font-bold shadow-md shadow-sky-500/20 active:scale-95 transition-transform disabled:opacity-50 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{isExportingPdf ? 'Membuat PDF...' : 'Unduh File PDF Sekarang'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: AI SMART PLANNER TOKO GALAS (PROMOTIONAL THEMES & DISCOUNT STRATEGIES) */}
      {isSmartPlannerOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
          <div 
            className="bg-white dark:bg-[#091528] rounded-3xl max-w-2xl w-full p-5 sm:p-6 border border-cyan-400/30 shadow-2xl relative space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="flex items-center justify-between pb-4 border-b border-sky-100 dark:border-sky-950">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-cyan-500/20 shrink-0">
                  <Sparkles className="w-5 h-5 text-slate-950" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white flex flex-wrap items-center gap-2 font-display">
                    <span>AI Smart Planner Toko Galas</span>
                    <span className="px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 font-extrabold text-[10px] uppercase">
                      Executive Advisor
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Rekomendasi Tema Promosi Musiman & Strategi Diskon Berbasis Tren Omset Historis
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSmartPlannerOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Controls Konfigurasi Musim & Tombol Generate Ulang */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-sky-100 dark:border-sky-900/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1 font-semibold">Musim / Event Target</label>
                  <select
                    value={plannerSeason}
                    onChange={(e) => setPlannerSeason(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-900 rounded-xl font-medium"
                  >
                    <option value="Gajian Awal Bulan & Akhir Pekan">🎉 Gajian Awal Bulan</option>
                    <option value="Tahun Ajaran Baru & Masuk Sekolah">📚 Tahun Ajaran Baru (ATK)</option>
                    <option value="Ramadhan & Hari Raya Idul Fitri">🌙 Ramadhan & Idul Fitri</option>
                    <option value="Promo Festival Akhir Tahun (12.12)">🎄 Festival Akhir Tahun</option>
                    <option value="Flash Sale Cuci Gudang Tengah Tahun">⚡ Flash Sale Cuci Gudang</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-500 mb-1 font-semibold">Bulan Periode</label>
                  <select
                    value={plannerMonth}
                    onChange={(e) => setPlannerMonth(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white dark:bg-slate-800 border border-sky-200 dark:border-sky-900 rounded-xl font-medium"
                  >
                    <option value="Oktober 2026">Oktober 2026</option>
                    <option value="November 2026">November 2026</option>
                    <option value="Desember 2026">Desember 2026</option>
                    <option value="Januari 2027">Januari 2027</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleGenerateSmartPlan}
                disabled={isPlanning}
                className="self-end sm:self-center px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 text-slate-950 font-black flex items-center gap-1.5 transition-transform active:scale-95 disabled:opacity-50 cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isPlanning ? 'animate-spin' : ''}`} />
                <span>{isPlanning ? 'Menganalisis Data...' : 'Analisis Ulang AI'}</span>
              </button>
            </div>

            {/* Hasil Rekomendasi AI Smart Planner */}
            {isPlanning && (
              <div className="py-12 flex flex-col items-center justify-center space-y-3">
                <div className="w-10 h-10 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin" />
                <p className="text-xs font-semibold text-slate-500 font-mono">
                  Gemini AI sedang menganalisis omset Rp {todayRevenue.toLocaleString('id-ID')} dan merumuskan strategi promosi musiman...
                </p>
              </div>
            )}

            {!isPlanning && plannerData && (
              <div className="space-y-4">
                
                {/* Campaign Header Card */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-900/60 via-sky-900/40 to-slate-900/80 border border-sky-400/40 space-y-1.5">
                  <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-wider block">
                    Tema Kampanye Rekomendasi AI
                  </span>
                  <h4 className="font-extrabold text-base text-white font-display">
                    {plannerData.campaignTheme}
                  </h4>
                  <p className="text-xs text-sky-200 italic">
                    "{plannerData.tagline}"
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                      {plannerData.projectedRevenueUplift}
                    </span>
                    <span className="text-[11px] text-slate-300">
                      {plannerData.peakHoursRecommendation}
                    </span>
                  </div>
                </div>

                {/* Discount Strategy Cards */}
                <div className="space-y-2.5">
                  <h5 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-sky-500" />
                    <span>Strategi Diskon per Kategori Produk</span>
                  </h5>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    {(plannerData.discountStrategies || []).map((strat: any, i: number) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-sky-100 dark:border-sky-900/60 space-y-1.5 flex flex-col justify-between"
                      >
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white block">
                            {strat.targetCategory}
                          </span>
                          <span className="font-mono font-bold text-sky-600 dark:text-sky-400 text-[11px] block mt-0.5">
                            {strat.recommendedDiscount}
                          </span>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                            {strat.rationale}
                          </p>
                        </div>
                        <div className="pt-2 border-t border-sky-100 dark:border-sky-950 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 font-mono">Kode Kupon:</span>
                          <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-300 font-mono font-bold text-[10px] border border-sky-400/20">
                            {strat.suggestedCouponCode}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actionable Steps */}
                {plannerData.actionableSteps && (
                  <div className="p-3.5 rounded-xl bg-sky-50/50 dark:bg-sky-950/20 border border-sky-200/50 dark:border-sky-900/50 text-xs space-y-2">
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-cyan-500" />
                      <span>Rencana Eksekusi Taktis Owner:</span>
                    </span>
                    <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300 pl-4 list-disc">
                      {plannerData.actionableSteps.map((step: string, idx: number) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ul>
                  </div>
                )}

              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
