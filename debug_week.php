<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Order;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

$startDate = Carbon::today()->subDays(6)->startOfDay();
$endDate = Carbon::today()->endOfDay();

$ordersInPeriod = Order::whereBetween('created_at', [$startDate, $endDate])
    ->where('status', 'completed');

$trendData = (clone $ordersInPeriod)
    ->select(DB::raw('DATE(created_at) as date'), DB::raw('SUM(total_price) as revenue'))
    ->groupBy('date')->get()->keyBy('date');

$revenueTrend = [];
for ($i = 0; $i < 7; $i++) {
    $date = Carbon::today()->subDays(6 - $i)->format('Y-m-d');
    $revenueTrend[] = [
        'label' => Carbon::parse($date)->translatedFormat('D'), // Sen, Sel
        'revenue' => $trendData->has($date) ? $trendData[$date]->revenue : 0,
    ];
}

echo "Week Trend Data:\n";
print_r($trendData->toArray());

echo "Week Revenue Trend:\n";
print_r($revenueTrend);
