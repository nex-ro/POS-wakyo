<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$request = Illuminate\Http\Request::create('/analytics', 'GET', ['filter' => 'week']);
$controller = new App\Http\Controllers\AnalyticsController();
$response = $controller->index($request);

$props = $response->toResponse($request)->getOriginalContent()->getData()['page']['props'];

echo "WEEK TREND:\n";
echo json_encode($props['revenueTrend'], JSON_PRETTY_PRINT);
