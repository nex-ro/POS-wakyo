import React from 'react';
import { Head, router } from '@inertiajs/react';
import MainDashboard from '@/Layouts/MainDashboard';
import {
    TrendingUp,
    ShoppingBag,
    AlertTriangle,
    Package,
    DollarSign,
    Clock,
    CreditCard,
    ChevronDown,
    Activity
} from 'lucide-react';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
};

export default function AnalyticsPage({ metrics = { grossRevenue: 0, totalOrders: 0, averageOrderValue: 0, periodLabel: 'Hari Ini' }, revenueTrend = [], topProducts = [], paymentMethods = [], recentTransactions = [], currentFilter = 'today' }) {

    const handleFilterChange = (e) => {
        router.get(route('analytics.index'), { filter: e.target.value }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Find max revenue for chart scaling
    const maxRevenue = Math.max(...revenueTrend.map(d => Number(d.revenue)), 1);

    return (
        <MainDashboard title={`Analitik (${metrics.periodLabel})`}>
            <Head title="Analitik" />

            <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Analitik & Laporan</h1>
                        <p className="text-slate-500 mt-1">Ringkasan performa bisnis Anda untuk {metrics.periodLabel}.</p>
                    </div>

                    {/* Filter Dropdown */}
                    <div className="relative">
                        <select
                            value={currentFilter}
                            onChange={handleFilterChange}
                            className="appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FECE3C] focus:border-transparent font-medium shadow-sm cursor-pointer"
                        >
                            <option value="today">Hari Ini</option>
                            <option value="yesterday">Kemarin</option>
                            <option value="week">7 Hari Terakhir</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {/* Gross Revenue Card */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                        <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
                            <TrendingUp size={100} />
                        </div>
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="bg-emerald-100 text-emerald-600 p-3 rounded-xl">
                                <DollarSign size={24} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-500">Total Pendapatan</p>
                                <h3 className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(metrics.grossRevenue)}</h3>
                            </div>
                        </div>
                    </div>

                    {/* Total Orders Card */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                        <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
                            <ShoppingBag size={100} />
                        </div>
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                                <ShoppingBag size={24} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-500">Total Pesanan</p>
                                <h3 className="text-2xl font-bold text-slate-900 mt-1">{metrics.totalOrders}</h3>
                            </div>
                        </div>
                    </div>

                    {/* Average Order Value Card */}
                    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                        <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
                            <Activity size={100} />
                        </div>
                        <div className="flex items-center gap-4 relative z-10">
                            <div className="bg-purple-100 text-purple-600 p-3 rounded-xl">
                                <Activity size={24} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-500">Rata-rata Nilai Pesanan</p>
                                <h3 className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(metrics.averageOrderValue)}</h3>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {console.log(revenueTrend)}
                    {/* Revenue Trend Chart */}
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                        <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <TrendingUp className="text-slate-400" size={20} />
                            Tren Pendapatan Harian
                        </h2>

                        <div className="h-64 flex items-end gap-2 sm:gap-4 justify-between mt-4">
                            {revenueTrend.map((item, index) => {
                                const heightPercentage = (Number(item.revenue) / maxRevenue) * 100;
                                return (
                                    <div key={index} className="flex flex-col items-center flex-1 group relative h-full">
                                        {/* Tooltip (CSS only) */}
                                        <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-xs rounded py-1 px-2 pointer-events-none whitespace-nowrap z-10">
                                            {formatCurrency(item.revenue)}
                                        </div>

                                        {/* Bar */}
                                        <div className="w-full max-w-[40px] bg-slate-100 rounded-t-lg relative flex items-end justify-center group-hover:bg-slate-200 transition-colors flex-1">
                                            <div
                                                className="w-full bg-[#FECE3C] rounded-t-lg transition-all duration-500 ease-out"
                                                style={{ height: `${Math.max(heightPercentage, 2)}%` }}
                                            ></div>
                                        </div>

                                        {/* Label */}
                                        <span className="text-xs font-medium text-slate-500 mt-3">{item.label}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Column: Top Products & Low Stock */}
                    <div className="space-y-6">

                        {/* Top Products */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <Package className="text-slate-400" size={20} />
                                Produk Terlaris
                            </h2>
                            <div className="space-y-4">
                                {topProducts.length > 0 ? topProducts.map((product, idx) => (
                                    <div key={idx} className="flex items-center gap-4 group">
                                        <div className="h-12 w-12 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                                            {product.image ? (
                                                <img src={`/storage/${product.image}`} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                                    <Package size={20} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-semibold text-slate-900 truncate">{product.name}</h4>
                                            <p className="text-xs text-slate-500">{product.total_quantity} terjual</p>
                                        </div>
                                        <div className="text-sm font-bold text-emerald-600">
                                            {formatCurrency(product.total_revenue)}
                                        </div>
                                    </div>
                                )) : (
                                    <p className="text-sm text-slate-500 text-center py-4">Belum ada data penjualan.</p>
                                )}
                            </div>
                        </div>

                        {/* Payment Methods */}
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 relative overflow-hidden">
                            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2 relative z-10">
                                <CreditCard className="text-slate-400" size={20} />
                                Metode Pembayaran
                            </h2>
                            <div className="space-y-3 relative z-10">
                                {paymentMethods.length > 0 ? paymentMethods.map((method, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded bg-white overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center">
                                                <CreditCard size={14} className="text-slate-500" />
                                            </div>
                                            <div>
                                                <span className="text-sm font-medium text-slate-800 block capitalize">
                                                    {method.payment_type === 'Cash' ? 'Tunai' : method.payment_type === 'Non Cash' ? 'Non Tunai' : method.payment_type}
                                                </span>
                                                <span className="text-xs text-slate-500">{method.count} transaksi</span>
                                            </div>
                                        </div>
                                        <span className="text-sm font-bold text-slate-900">
                                            {formatCurrency(method.revenue)}
                                        </span>
                                    </div>
                                )) : (
                                    <p className="text-sm text-slate-500 text-center py-4">Belum ada data pembayaran.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Transactions */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100">
                        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                            <Clock className="text-slate-400" size={20} />
                            Transaksi Terakhir
                        </h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="bg-slate-50 text-slate-500 font-medium">
                                <tr>
                                    <th className="px-6 py-4">No. Pesanan</th>
                                    <th className="px-6 py-4">Waktu</th>
                                    <th className="px-6 py-4">Tipe</th>
                                    <th className="px-6 py-4 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentTransactions.length > 0 ? recentTransactions.map((tx) => (
                                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900">
                                            #{tx.order_number}
                                        </td>
                                        <td className="px-6 py-4">
                                            {new Date(tx.created_at).toLocaleString('id-ID', {
                                                day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                                            })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 capitalize">
                                                {tx.order_type === 'Dine In' ? 'Makan di Tempat' : tx.order_type === 'Takeaway' ? 'Bawa Pulang' : tx.order_type.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-bold text-slate-900">
                                            {formatCurrency(tx.total_price)}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                                            Belum ada transaksi.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </MainDashboard>
    );
}
