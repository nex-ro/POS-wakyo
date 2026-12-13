import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import MainDashboard from '@/Layouts/MainDashboard';
import { Calendar, Package, TrendingUp, Search, ChevronLeft, ChevronRight, X, BarChart2 } from 'lucide-react';

const CATEGORIES = ['Semua', 'Ayam', 'Ikan', 'Seafood', 'Sayur', 'Minuman', 'Lainnya'];
const PERIODS = { day: 'Harian', week: 'Mingguan', month: 'Bulanan' };
const reportDateFormat = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

export default function StockOpnamePage({ stockData, selectedDate, period, previousDate, nextDate, today, days }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('Semua');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const isWeekly = period === 'week';

    const changePeriod = (date, nextPeriod = period) => {
        if (!date) return;
        setSelectedProduct(null);
        router.get(route('stock-opname.index'), { date, period: nextPeriod }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const reportRange = [days[0], days[days.length - 1]]
        .filter((date, index, dates) => index === 0 || date !== dates[0])
        .map(date => reportDateFormat.format(new Date(date)))
        .join(' – ');

    const filteredData = stockData?.filter(item => {
        const matchSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            item.category.toLowerCase().includes(searchQuery.toLowerCase());
        const matchCategory = activeCategory === 'Semua' || 
                              item.category.toLowerCase() === activeCategory.toLowerCase();
        
        return matchSearch && matchCategory;
    }) || [];

    // Format display for days, e.g. "Senin, 10 Jul"
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date);
    };

    const formatQuantity = (val, method) => {
        let unit = 'Porsi';
        if (method === 'Berdasarkan Berat (Gram)') {
            unit = 'ons'; // Since they requested ons (100g = 1 ons usually, but if unit is ons, we just append 'ons')
        } else if (method === 'Per Biji/Potong') {
            unit = 'pcs';
        }

        const num = Number(val);
        const formattedNum = Number.isInteger(num) ? num : parseFloat(num.toFixed(1));
        return `${formattedNum} ${unit}`;
    };

    // Update selectedProduct reference if data changes
    const activeProduct = selectedProduct ? stockData?.find(p => p.id === selectedProduct.id) : null;

    return (
        <MainDashboard title="Stock Opname">
            <div className="flex h-[calc(100vh-73px)] flex-col bg-slate-50/50 sm:flex-row overflow-hidden">
                {/* Main Content Area */}
                <div className={`flex-1 flex-col overflow-y-auto p-6 sm:p-8 transition-all duration-300 ${activeProduct ? 'sm:pr-4' : ''}`}>
                    <div className="mx-auto max-w-7xl">
                        
                        {/* Header Section */}
                        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                            <div>
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                    Laporan Penjualan
                                </h1>
                                <p className="mt-1 text-sm text-slate-500">
                                    {isWeekly ? `Pantau riwayat penjualan produk pada ${reportRange}.` : reportRange}
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        placeholder="Cari produk..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm outline-none transition-all focus:border-[#FECE3C] focus:ring-2 focus:ring-[#FECE3C]/20 sm:w-56"
                                    />
                                </div>
                                
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => changePeriod(previousDate)}
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FECE3C]"
                                        aria-label={isWeekly ? 'Minggu Lalu' : 'Periode sebelumnya'}
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>
                                    
                                    <div className="relative w-full sm:w-auto">
                                        <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 pointer-events-none" />
                                        <input 
                                            type="date"
                                            value={selectedDate}
                                            onChange={(e) => changePeriod(e.target.value)}
                                            aria-label="Tanggal laporan"
                                            className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm font-medium text-slate-700 outline-none transition-all hover:bg-slate-50 focus:border-[#FECE3C] focus:ring-2 focus:ring-[#FECE3C]/20"
                                        />
                                    </div>
                                    
                                    <button
                                        onClick={() => changePeriod(nextDate)}
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FECE3C]"
                                        aria-label={isWeekly ? 'Minggu Depan' : 'Periode berikutnya'}
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Periode laporan">
                            {Object.entries(PERIODS).map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-pressed={period === value}
                                    onClick={() => changePeriod(selectedDate, value)}
                                    className={`rounded-xl border px-4 py-2 text-sm font-semibold ${period === value
                                        ? 'border-[#FECE3C] bg-[#FECE3C] text-slate-900'
                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {/* Category Filter Tabs */}
                        <div className="mb-6 overflow-x-auto pb-2 scrollbar-hide">
                            <div className="flex gap-2">
                                {CATEGORIES.map((cat) => (
                                    <button
                                        key={cat}
                                        onClick={() => {
                                            setActiveCategory(cat);
                                            setSelectedProduct(null); // Close panel when category changes
                                        }}
                                        className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                                            activeCategory === cat
                                                ? 'bg-slate-800 text-white shadow-sm'
                                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Product Report Cards */}
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3 transition-all">
                            {filteredData.length > 0 ? (
                                filteredData.map((item) => {
                                    const isSelected = activeProduct?.id === item.id;
                                    return (
                                        <div 
                                            key={item.id} 
                                            onClick={() => setSelectedProduct(item)}
                                            className={`group cursor-pointer flex items-center justify-between rounded-2xl border p-4 shadow-sm transition-all duration-300 ${
                                                isSelected 
                                                    ? 'border-[#FECE3C] ring-1 ring-[#FECE3C] bg-orange-50/30' 
                                                    : 'border-slate-200 bg-white hover:border-[#FECE3C]/50 hover:shadow-md'
                                            }`}
                                        >
                                            <div className="flex flex-col">
                                                <h3 className="font-bold text-slate-800 text-base line-clamp-1">{item.name}</h3>
                                                <div className="mt-1 flex items-center gap-2">
                                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                                        {item.category}
                                                    </span>
                                                </div>
                                            </div>
                                            
                                            <div className={`flex flex-col items-end pl-4 border-l ${isSelected ? 'border-[#FECE3C]/30' : 'border-slate-100'}`}>
                                                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Total</span>
                                                <span className="text-lg font-black text-[#E8612E] leading-none mt-1">
                                                    {formatQuantity(item.total_sold, item.calculation_method)}
                                                </span>
                                            </div>
                                        </div>
                                    )
                                })
                            ) : (
                                <div className="col-span-full rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                                    <Package className="mx-auto mb-3 h-12 w-12 text-slate-300" />
                                    <h3 className="text-lg font-medium text-slate-900">Tidak ada produk</h3>
                                    <p className="text-sm text-slate-500">Kategori "{activeCategory}" kosong atau kata kunci tidak cocok.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Side Panel for Details */}
                {activeProduct && (
                    <div className="w-full sm:w-[380px] shrink-0 border-l border-slate-200 bg-white shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)] flex flex-col z-10 transition-transform duration-300">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                                <BarChart2 className="w-5 h-5 text-[#FECE3C]" />
                                Detail Penjualan
                            </h2>
                            <button 
                                onClick={() => setSelectedProduct(null)}
                                className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-6">
                            <div className="mb-8">
                                <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 mb-3">
                                    {activeProduct.category}
                                </span>
                                <h3 className="text-2xl font-extrabold text-slate-900 leading-tight">
                                    {activeProduct.name}
                                </h3>
                                
                                <div className="mt-6 flex items-center justify-between rounded-xl bg-slate-50 p-4 border border-slate-100">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500">
                                            {isWeekly ? 'Total Terjual (7 Hari)' : 'Total Terjual'}
                                        </p>
                                        <p className="text-3xl font-black text-slate-900 mt-1">{formatQuantity(activeProduct.total_sold, activeProduct.calculation_method)}</p>
                                    </div>
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                        <TrendingUp className="h-6 w-6" />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    Rincian Harian
                                    <span className="h-px flex-1 bg-slate-100"></span>
                                </h4>
                                
                                <div className="space-y-3">
                                    {/* Reverse the days to show newest first */}
                                    {[...days].reverse().map((day) => {
                                        const sold = activeProduct.daily_sales[day] || 0;
                                        const todayFlag = day === today;
                                        const isMax = activeProduct.total_sold > 0 && sold === Math.max(...Object.values(activeProduct.daily_sales));
                                        
                                        return (
                                            <div key={day} className={`flex items-center justify-between rounded-xl p-3 border ${todayFlag ? 'border-blue-100 bg-blue-50/50' : 'border-slate-100 bg-white'}`}>
                                                <div>
                                                    <p className={`font-semibold ${todayFlag ? 'text-blue-700' : 'text-slate-700'}`}>
                                                        {todayFlag ? 'Hari Ini' : formatDate(day).split(',')[0]}
                                                    </p>
                                                    <p className="text-xs text-slate-400 mt-0.5">{formatDate(day)}</p>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    {isMax && sold > 0 && (
                                                        <span className="text-[10px] font-bold text-[#d97706] bg-[#fef3c7] px-2 py-0.5 rounded-full border border-[#fcd34d]">
                                                            Terlaris
                                                        </span>
                                                    )}
                                                    <span className={`flex h-9 min-w-[3rem] px-3 items-center justify-center rounded-lg font-bold text-sm ${
                                                        sold > 0 
                                                            ? 'bg-emerald-100 text-emerald-700' 
                                                            : 'bg-slate-100 text-slate-400'
                                                    }`}>
                                                        {formatQuantity(sold, activeProduct.calculation_method)}
                                                    </span>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </MainDashboard>
    );
}
