# Fabric Defect Detection - Raspberry Pi Setup

## Quick Start

### 1. Copy files to Pi
Copy this entire `raspberry_pi/` folder to your Raspberry Pi:
```bash
scp -r raspberry_pi/ pi@192.168.137.13:~/fabric_detector/
```

### 2. Run the setup script
```bash
ssh pi@192.168.137.13
cd ~/fabric_detector
chmod +x setup.sh
./setup.sh
```

This will:
- Install all dependencies
- Connect to WiFi (`Bharani R` / `bharani07`)
- Create a systemd service that auto-starts on boot

### 3. Convert & copy the model
On your **laptop**, run:
```bash
cd d:\FDD\raspberry_pi
python convert_to_tflite.py
```
Then copy the generated `.tflite` file to Pi:
```bash
scp fabric_defect_model.tflite pi@192.168.137.13:~/fabric_detector/
```

### 4. Verify it's running
```bash
curl http://192.168.137.13:5001/health
curl http://192.168.137.13:5001/pi_status
```

## Architecture
```
IP Camera (10.219.80.148)
        │
        ▼  MJPEG stream
Raspberry Pi (192.168.137.13:5001)
  - Fetches frames from camera
  - Runs TFLite model inference
  - Exposes /pi_status API
        │
        ▼  HTTP polling
Laptop Backend (localhost:5000)
  - Proxies camera feed (/camera_feed)
  - Proxies Pi status (/pi_status)
        │
        ▼
React Dashboard (localhost:5173)
  - Left pane: Camera stream
  - Right pane: Pi predictions
```

## Service Management
```bash
# Check status
sudo systemctl status fabric-detector

# View live logs
journalctl -u fabric-detector -f

# Restart
sudo systemctl restart fabric-detector

# Stop
sudo systemctl stop fabric-detector
```
