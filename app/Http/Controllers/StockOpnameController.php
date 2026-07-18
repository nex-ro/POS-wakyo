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
        $endDateString = $request->input('date', Carbon::today()->toDateString());
        $endDate = Carbon::parse($endDateString);
        $startDate = $endDate->copy()->subDays(6);

        // Generate the 7 days array
        $days = [];
        for ($i = 0; $i <= 6; $i++) {
            $days[] = $startDate->copy()->addDays($i)->toDateString();
        }

        // Fetch sales data within the 7-day range
        $salesData = OrderItem::with('order')
            ->whereHas('order', function($q) use ($startDate, $endDate) {
                $q->whereBetween('created_at', [$startDate->copy()->startOfDay(), $endDate->copy()->endOfDay()])
                  ->where('status', 'Completed');
            })
            ->get();

        // Group in memory to avoid DB driver issues with DATE()
        $salesByProductAndDate = [];
        foreach ($salesData as $item) {
            $date = Carbon::parse($item->order->created_at)->toDateString();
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
            'endDate' => $endDateString,
            'days' => $days
        ]);
    }
}
