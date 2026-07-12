<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'price',
        'cost_price',
        'stock',
        'image',
        'description',
        'category',
        'cooking_method',
        'is_active',
        'calculation_method',
    ];

    protected $casts = [
        'is_active' => 'boolean',
    ];
}
