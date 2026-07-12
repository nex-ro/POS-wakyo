<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;
use App\Models\Order;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index(\Illuminate\Http\Request $request): Response
    {
        $date = $request->query('date', Carbon::today()->toDateString());

        $orders = Order::with('items.product')
            ->whereDate('created_at', $date)
            ->orderBy('created_at', 'desc')
            ->get();

        $products = \App\Models\Product::where('is_active', true)->orderBy('category')->get();

        return Inertia::render('PaymentPage', [
            'orders' => $orders,
            'products' => $products,
            'currentDate' => $date,
        ]);
    }
}