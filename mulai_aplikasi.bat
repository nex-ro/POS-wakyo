@echo off
title Menjalankan POS Wakyo
echo ==========================================
echo Menyiapkan Aplikasi POS Wakyo...
echo Jangan tutup jendela ini selama pemakaian!
echo ==========================================
echo.

cd /d "%~dp0"

echo [1/2] Membuka browser...
timeout /t 3 >nul
start http://localhost:8000

echo [2/2] Menjalankan server aplikasi...
composer run dev
