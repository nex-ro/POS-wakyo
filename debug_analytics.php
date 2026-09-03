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

echo "Trend Data:\n";
print_r($trendData->toArray());

echo "Gross Revenue:\n";
echo (clone $ordersInPeriod)->sum('total_price') . "\n";
