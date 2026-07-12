<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'order_number',
        'table_number',
        'order_type',
        'status',
        'payment_type',
        'total_price',
        'amount_paid',
        'change_due',
        'discount_type',
        'discount_amount',
    ];

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }
}
