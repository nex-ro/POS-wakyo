<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Order;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

$startDate = Carbon::today()->startOfDay();
$endDate = Carbon::today()->endOfDay();

$ordersInPeriod = Order::whereBetween('created_at', [$startDate, $endDate])
    ->where('status', 'completed');

$trendData = (clone $ordersInPeriod)
    ->select(DB::raw('HOUR(created_at) as hour'), DB::raw('SUM(total_price) as revenue'))
    ->groupBy('hour')->get()->keyBy('hour');

$revenueTrend = [];
for ($h = 8; $h <= 22; $h += 2) {
    $rev = ($trendData->has($h) ? $trendData[$h]->revenue : 0) + 
           ($trendData->has($h + 1) ? $trendData[$h + 1]->revenue : 0);
    
    $revenueTrend[] = [
        'label' => str_pad($h, 2, '0', STR_PAD_LEFT) . ':00',
        'revenue' => $rev,
    ];
}

echo "Revenue Trend:\n";
print_r($revenueTrend);
