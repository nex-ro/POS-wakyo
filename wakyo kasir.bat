@echo off
title Menjalankan Wakyo Kasir
echo ==========================================
echo Menyiapkan Aplikasi Wakyo Kasir...
echo Jangan tutup jendela ini selama pemakaian!
echo ==========================================
echo.

cd /d "%~dp0"


echo [1/3] Membuka Laravel Tinker...
start "Laravel Tinker" cmd /k "php artisan tinker"

echo [2/3] Membuka browser...
timeout /t 4 >nul
start http://127.0.0.1:8000

echo [3/3] Menjalankan server aplikasi...
composer run dev
