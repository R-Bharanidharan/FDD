@echo off
title Fabric Defect AI - Full Pi Deploy & Start
color 0A

echo ==================================================
echo   Fabric Defect AI - Auto Deploy to Raspberry Pi
echo   Pi IP: 192.168.137.13
echo ==================================================
echo.
echo Make sure your Pi is connected (same WiFi or USB hotspot)
echo You will be asked for the Pi PASSWORD a few times.
echo.
pause

:: ── STEP 1: Create folder on Pi ──────────────────────────────
echo.
echo [1/5] Creating folder on Pi...
ssh -o StrictHostKeyChecking=no -o ConnectTimeout=10 pi@192.168.137.13 "mkdir -p ~/fabric_detector"
if errorlevel 1 (
    echo ERROR: Cannot reach Pi at 192.168.137.13
    echo Make sure Pi is ON and connected to your laptop.
    pause
    exit /b 1
)

:: ── STEP 2: Copy Python scripts ──────────────────────────────
echo.
echo [2/5] Copying Python scripts...
scp -o StrictHostKeyChecking=no "d:\FDD\raspberry_pi\fabric_detector.py" pi@192.168.137.13:~/fabric_detector/
scp -o StrictHostKeyChecking=no "d:\FDD\raspberry_pi\setup.sh"          pi@192.168.137.13:~/fabric_detector/

:: ── STEP 3: Copy AI Model ────────────────────────────────────
echo.
echo [3/5] Copying AI model (74 MB - may take 1-2 minutes)...
scp -o StrictHostKeyChecking=no "d:\FDD\backend\fabric_defect_model.h5" pi@192.168.137.13:~/fabric_detector/

:: ── STEP 4: Install dependencies on Pi ───────────────────────
echo.
echo [4/5] Installing Python packages on Pi (takes 3-5 min)...
ssh -o StrictHostKeyChecking=no pi@192.168.137.13 "sudo apt-get install -y python3-pip python3-venv libatlas-base-dev libopenjp2-7 2>/dev/null; cd ~/fabric_detector; python3 -m venv venv; source venv/bin/activate; pip install --upgrade pip; pip install flask flask-cors numpy pillow requests tflite-runtime 2>/dev/null || pip install flask flask-cors numpy pillow requests"

:: ── STEP 5: Start the Pi server ──────────────────────────────
echo.
echo [5/5] Starting Fabric Detector on Pi (in background)...
ssh -o StrictHostKeyChecking=no pi@192.168.137.13 "cd ~/fabric_detector; source venv/bin/activate; nohup python3 fabric_detector.py > fabric_detector.log 2>&1 &"

echo.
echo ==================================================
echo   SUCCESS! Pi server is running.
echo.
echo   Dashboard will show "Pi Connected"
echo   Camera: http://10.230.151.148
echo   Pi API: http://192.168.137.13:5001/pi_status
echo.
echo   To check Pi logs later:
echo   ssh pi@192.168.137.13 "tail -f ~/fabric_detector/fabric_detector.log"
echo ==================================================
pause
