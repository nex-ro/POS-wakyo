<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number')->unique();
            $table->string('table_number')->nullable();
            $table->string('order_type'); // 'Dine In', 'Takeaway'
            $table->string('status')->default('In Progress'); // 'Pending', 'In Progress', 'Ready', 'Completed', 'Cancelled'
            $table->string('payment_type')->nullable(); // 'Cash', 'Non Cash'
            $table->decimal('total_price', 15, 2);
            $table->decimal('amount_paid', 15, 2)->nullable();
            $table->decimal('change_due', 15, 2)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
