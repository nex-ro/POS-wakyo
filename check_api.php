<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$request = Illuminate\Http\Request::create('/analytics', 'GET', ['filter' => 'today']);
$controller = new App\Http\Controllers\AnalyticsController();
$response = $controller->index($request);
$data = $response->toResponse($request)->getData();

echo "=== TODAY ===\n";
echo json_encode($data->page->props->revenueTrend, JSON_PRETTY_PRINT);
