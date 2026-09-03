<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function index(Request $request)
    {
        $filter = $request->input('filter', 'today'); // 'today', 'yesterday', 'week'

        if ($filter === 'yesterday') {
            $startDate = Carbon::yesterday()->startOfDay();
            $endDate = Carbon::yesterday()->endOfDay();
            $periodLabel = 'Kemarin';
        } elseif ($filter === 'week') {
            $startDate = Carbon::today()->subDays(6)->startOfDay();
            $endDate = Carbon::today()->endOfDay();
            $periodLabel = '7 Hari Terakhir';
        } else {
            // today
            $startDate = Carbon::today()->startOfDay();
            $endDate = Carbon::today()->endOfDay();
            $periodLabel = 'Hari Ini';
        }

        // Query Base for Orders in the period
        $ordersInPeriod = Order::whereBetween('created_at', [$startDate, $endDate])
            ->where('status', 'completed');

        // KPIs
        $grossRevenue = (clone $ordersInPeriod)->sum('total_price');
        $totalOrders = (clone $ordersInPeriod)->count();
        $averageOrderValue = $totalOrders > 0 ? $grossRevenue / $totalOrders : 0;

        // Trend Chart Data (Hourly for today/yesterday, Daily for week)
        $revenueTrend = [];
        if ($filter === 'week') {
            $trendData = (clone $ordersInPeriod)->get()
                ->groupBy(function($order) {
                    return Carbon::parse($order->created_at)->timezone('Asia/Jakarta')->format('Y-m-d');
                })->map(function($items) {
                    return (object) ['revenue' => $items->sum('total_price')];
                });
            
            for ($i = 0; $i < 7; $i++) {
                $date = Carbon::today()->subDays(6 - $i)->format('Y-m-d');
                $revenueTrend[] = [
                    'label' => Carbon::parse($date)->translatedFormat('D'), // Sen, Sel
                    'revenue' => $trendData->has($date) ? $trendData[$date]->revenue : 0,
                ];
            }
        } else {
            $trendData = (clone $ordersInPeriod)->get()
                ->groupBy(function($order) {
                    return Carbon::parse($order->created_at)->timezone('Asia/Jakarta')->hour;
                })->map(function($items) {
                    return (object) ['revenue' => $items->sum('total_price')];
                });
            
            // From 8 AM to 10 PM
            for ($h = 8; $h <= 22; $h += 2) {
                // Sum revenue for h and h+1
                $rev = ($trendData->has($h) ? $trendData[$h]->revenue : 0) + 
                       ($trendData->has($h + 1) ? $trendData[$h + 1]->revenue : 0);
                
                $revenueTrend[] = [
                    'label' => str_pad($h, 2, '0', STR_PAD_LEFT) . ':00',
                    'revenue' => $rev,
                ];
            }
        }

        // Top Selling Products
        $topProducts = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->join('products', 'order_items.product_id', '=', 'products.id')
            ->whereBetween('orders.created_at', [$startDate, $endDate])
            ->where('orders.status', 'completed')
            ->select('products.name', 'products.image', DB::raw('SUM(order_items.quantity) as total_quantity'), DB::raw('SUM(order_items.price * order_items.quantity) as total_revenue'))
            ->groupBy('products.id', 'products.name', 'products.image')
            ->orderBy('total_quantity', 'desc')
            ->limit(5)
            ->get();

        // Payment Methods (Replaces Low Stock)
        $paymentMethods = (clone $ordersInPeriod)
            ->select('payment_type', DB::raw('COUNT(*) as count'), DB::raw('SUM(total_price) as revenue'))
            ->groupBy('payment_type')
            ->orderBy('count', 'desc')
            ->get();

        // Recent Transactions
        $recentTransactions = Order::with('items')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        return Inertia::render('AnalyticsPage', [
            'metrics' => [
                'grossRevenue' => $grossRevenue,
                'totalOrders' => $totalOrders,
                'averageOrderValue' => $averageOrderValue,
                'periodLabel' => $periodLabel,
            ],
            'revenueTrend' => $revenueTrend,
            'topProducts' => $topProducts,
            'paymentMethods' => $paymentMethods,
            'recentTransactions' => $recentTransactions,
            'currentFilter' => $filter,
        ]);
    }
}
