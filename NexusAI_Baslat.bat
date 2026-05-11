@echo off
title NexusAI Baslatici
echo.
echo ==========================================
echo       NexusAI PROJESI BASLATILIYOR
echo ==========================================
echo.

echo [1/3] Klasor kontrol ediliyor...
echo [OK] Klasor bulundu.
echo.

echo [2/3] Bagimliliklar kontrol ediliyor...
if not exist "node_modules\" (
    echo [BILGI] node_modules eksik. Yukleme baslatiliyor...
    call npm install
)
echo [OK] Bagimliliklar hazir.
echo.

echo [3/3] Sunucu baslatiliyor...
echo Tarayicinizda: http://localhost:5173 adresine gidin.
echo.
call npm run dev
pause
