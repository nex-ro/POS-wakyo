<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\DashboardController;
// Route::get('/', function () {
//     return Inertia::render('Welcome', [
//         'canLogin' => Route::has('login'),
//         'canRegister' => Route::has('register'),
//         'laravelVersion' => Application::VERSION,
//         'phpVersion' => PHP_VERSION,
//     ]);
// });

Route::middleware('auth')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/products', function() { return Inertia::render('ItemPage'); })->name('products.index')->middleware('permission:inventory');
    Route::get('/staff', function() { return Inertia::render('StaffPage'); })->name('staff.index')->middleware('permission:staff');
    Route::get('/stock-opname', function() { return Inertia::render('StockOpnamePage'); })->name('stock-opname.index')->middleware('permission:stock-opname');
    
    // User routes
    Route::resource('employees', \App\Http\Controllers\UserController::class)
        ->names('employees')
        ->except(['create', 'show', 'edit'])
        ->middleware('permission:Akun');
        
    // Analytics route
    Route::get('/analytics', function() { return Inertia::render('AnalyticsPage'); })->name('analytics.index')->middleware('permission:analytics');
});

Route::get('/', function () {
    return redirect()->route('login');
});
// Removed welcome route


Route::middleware('admin')->group(function () {
    // Route::get('/dashboard', function () {
    //     return Inertia::render('Dashboard');
    // })->name('dashboard');
});
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
