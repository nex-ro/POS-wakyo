<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$request = Illuminate\Http\Request::create('/analytics', 'GET', ['filter' => 'today']);
$controller = new App\Http\Controllers\AnalyticsController();
$response = $controller->index($request);

// The response is an Inertia Response, which returns a View or a Response.
// Since we are mocking a request, we can extract the props.
$props = $response->toResponse($request)->getOriginalContent()->getData()['page']['props'];

echo json_encode($props['revenueTrend'], JSON_PRETTY_PRINT);
