<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;

class StockOpnameController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'date' => ['sometimes', 'required', 'date_format:Y-m-d'],
            'period' => ['sometimes', 'required', 'in:day,week,month'],
        ]);
        $timezone = 'Asia/Jakarta';
        $today = Carbon::today($timezone)->toDateString();
        $period = $filters['period'] ?? 'week';
        $selectedDate = Carbon::parse($filters['date'] ?? $today, $timezone);

        [$startDate, $endDate, $previousDate, $nextDate] = match ($period) {
            'day' => [$selectedDate, $selectedDate, $selectedDate->copy()->subDay(), $selectedDate->copy()->addDay()],
            'week' => [$selectedDate->copy()->subDays(6), $selectedDate, $selectedDate->copy()->subWeek(), $selectedDate->copy()->addWeek()],
            'month' => [$selectedDate->copy()->startOfMonth(), $selectedDate->copy()->endOfMonth(), $selectedDate->copy()->subMonthNoOverflow(), $selectedDate->copy()->addMonthNoOverflow()],
        };

        $days = [];
        for ($day = $startDate->copy(); $day->toDateString() <= $endDate->toDateString(); $day->addDay()) {
            $days[] = $day->toDateString();
        }

        $rangeStart = $startDate->copy()->startOfDay()->utc();
        $rangeEnd = $endDate->copy()->addDay()->startOfDay()->utc();
        $salesData = OrderItem::with('order')
            ->whereHas('order', function ($q) use ($rangeStart, $rangeEnd) {
                $q->where('created_at', '>=', $rangeStart)
                  ->where('created_at', '<', $rangeEnd)
                  ->where('status', 'Completed');
            })
            ->get();

        // Group in memory to avoid DB driver issues with DATE()
        $salesByProductAndDate = [];
        foreach ($salesData as $item) {
            $date = $item->order->created_at->copy()->timezone($timezone)->toDateString();
            $pid = $item->product_id;
            
            if (!isset($salesByProductAndDate[$pid])) {
                $salesByProductAndDate[$pid] = [];
            }
            if (!isset($salesByProductAndDate[$pid][$date])) {
                $salesByProductAndDate[$pid][$date] = 0;
            }
            
            $salesByProductAndDate[$pid][$date] += $item->quantity;
        }

        // Get all active products
        $products = Product::where('is_active', true)->orderBy('category')->get();

        $stockData = $products->map(function($product) use ($salesByProductAndDate, $days) {
            $dailySales = [];
            $totalSold = 0;
            
            foreach ($days as $day) {
                $soldOnDay = isset($salesByProductAndDate[$product->id][$day]) 
                    ? $salesByProductAndDate[$product->id][$day] 
                    : 0;
                    
                $dailySales[$day] = (float) $soldOnDay;
                $totalSold += $soldOnDay;
            }

            return [
                'id' => $product->id,
                'name' => $product->name,
                'category' => $product->category,
                'image' => $product->image,
                'calculation_method' => $product->calculation_method,
                'total_sold' => $totalSold,
                'daily_sales' => $dailySales,
            ];
        });

        // Sort by total sold descending so top sellers are at the top
        $stockData = $stockData->sortByDesc('total_sold')->values();

        return Inertia::render('StockOpnamePage', [
            'stockData' => $stockData,
            'selectedDate' => $selectedDate->toDateString(),
            'period' => $period,
            'previousDate' => $previousDate->toDateString(),
            'nextDate' => $nextDate->toDateString(),
            'today' => $today,
            'days' => $days,
        ]);
    }
}
