<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    /**
     * Show the form for creating a new order.
     */
    public function create()
    {
        $products = Product::where('is_active', true)->orderBy('category')->get();
        return Inertia::render('Orders/Create', [
            'products' => $products
        ]);
    }

    /**
     * Store a newly created order in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'order_number' => 'required|string|unique:orders,order_number',
            'table_number' => 'nullable|string',
            'order_type' => 'required|string|in:Dine In,Takeaway',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|numeric|min:0.1',
            'items.*.price' => 'required|numeric',
            'items.*.isGram' => 'nullable|boolean',
        ], [
            'order_number.unique' => 'Nomor Pesanan ini sudah digunakan. Silakan gunakan nomor lain.'
        ]);

        // Calculation for total price

        // Calculate total price
        $rawTotalPrice = collect($validated['items'])->sum(function ($item) {
            return $item['price'] * $item['quantity'];
        });
        $totalPrice = round($rawTotalPrice / 1000) * 1000;

        $order = Order::create([
            'order_number' => $validated['order_number'],
            'table_number' => $validated['table_number'] ?? null,
            'order_type' => $validated['order_type'],
            'status' => 'In Progress',
            'total_price' => $totalPrice,
        ]);

        foreach ($validated['items'] as $item) {
            $order->items()->create([
                'product_id' => $item['product_id'],
                'quantity' => $item['quantity'],
                'price' => $item['price'],
            ]);
        }

        return redirect()->route('dashboard')->with('success', 'Pesanan berhasil dibuat.');
    }

    /**
     * Update the specified order.
     */
    public function update(Request $request, Order $order)
    {
        $validated = $request->validate([
            'order_number' => 'required|string|unique:orders,order_number,' . $order->id,
            'table_number' => 'nullable|string',
            'order_type' => 'required|string|in:Dine In,Takeaway',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|numeric|min:0.1',
            'items.*.price' => 'required|numeric',
            'items.*.isGram' => 'nullable|boolean',
        ], [
            'order_number.unique' => 'Nomor Pesanan ini sudah digunakan. Silakan gunakan nomor lain.'
        ]);

        $rawTotalPrice = collect($validated['items'])->sum(function ($item) {
            return $item['price'] * $item['quantity'];
        });
        $totalPrice = round($rawTotalPrice / 1000) * 1000;

        $order->update([
            'order_number' => $validated['order_number'],
            'table_number' => $validated['table_number'] ?? null,
            'order_type' => $validated['order_type'],
            'total_price' => $totalPrice,
        ]);

        // Re-sync items: delete old ones and insert new ones
        $order->items()->delete();
        foreach ($validated['items'] as $item) {
            $order->items()->create([
                'product_id' => $item['product_id'],
                'quantity' => $item['quantity'],
                'price' => $item['price'],
            ]);
        }

        return redirect()->route('dashboard')->with('success', 'Pesanan berhasil diperbarui.');
    }

    /**
     * Update the status of the specified order.
     */
    public function updateStatus(Request $request, Order $order)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:Pending,In Progress,Ready,Completed,Cancelled'
        ]);

        $order->update(['status' => $validated['status']]);

        return back()->with('success', 'Status pesanan berhasil diperbarui.');
    }

    /**
     * Process payment for the specified order.
     */
    public function pay(Request $request, Order $order)
    {
        $validated = $request->validate([
            'payment_type' => 'required|string|in:Cash,Non Cash',
            'amount_paid' => 'nullable|numeric|min:0',
            'discount_type' => 'nullable|string|in:nominal,percentage',
            'discount_value' => 'nullable|numeric|min:0',
        ]);

        $finalPrice = $order->total_price;
        $discountAmount = 0;

        if (!empty($validated['discount_type']) && !empty($validated['discount_value'])) {
            $dv = $validated['discount_value'];
            if ($validated['discount_type'] === 'percentage') {
                $discountAmount = ($order->total_price * $dv) / 100;
            } else {
                $discountAmount = $dv;
            }
            $finalPrice = max(0, $order->total_price - $discountAmount);
        }

        $amountPaid = $validated['amount_paid'] ?? $finalPrice;
        $changeDue = max(0, $amountPaid - $finalPrice);

        $order->update([
            'payment_type' => $validated['payment_type'],
            'amount_paid' => $amountPaid,
            'change_due' => $changeDue,
            'status' => 'Completed',
            'discount_type' => $validated['discount_type'] ?? null,
            'discount_amount' => $discountAmount > 0 ? $discountAmount : null,
            // Keep total_price as original, or update if preferred. We'll keep it as original and UI will compute final price using discount_amount.
        ]);

        return back()->with('success', 'Pembayaran berhasil diselesaikan.');
    }

    /**
     * Remove the specified order from storage.
     */
    public function destroy(Order $order)
    {
        if ($order->status === 'Completed' && strtolower(auth()->user()->role) !== 'admin') {
            return back()->with('error', 'Pesanan yang sudah selesai tidak dapat dihapus.');
        }

        // Delete order items first
        $order->items()->delete();
        
        // Delete the order
        $order->delete();

        return back()->with('success', 'Pesanan berhasil dihapus.');
    }
}
