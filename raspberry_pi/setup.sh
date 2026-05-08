#!/bin/bash
# ============================================================
# Fabric Defect Detection - Raspberry Pi Setup Script
# ============================================================
# Run this once on your Pi to install everything:
#   chmod +x setup.sh && ./setup.sh
# ============================================================

echo "============================================"
echo " Fabric Defect Pi - Setup Script"
echo "============================================"

# Update system
sudo apt update && sudo apt upgrade -y

# Install system dependencies
sudo apt install -y python3-pip python3-venv libatlas-base-dev \
    libjpeg-dev zlib1g-dev libfreetype6-dev \
    network-manager

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install Python packages
pip install --upgrade pip
pip install flask flask-cors numpy pillow requests

# Try tflite-runtime (much lighter than full tensorflow)
pip install tflite-runtime || echo "[WARN] tflite-runtime failed, try: pip install tensorflow"

# Connect to WiFi
echo "Connecting to WiFi..."
sudo nmcli dev wifi connect "Bharani R" password "bharani07" || echo "[WARN] WiFi connect failed, connect manually."

# Create systemd service for auto-boot
sudo tee /etc/systemd/system/fabric-detector.service > /dev/null <<EOF
[Unit]
Description=Fabric Defect Detection Pi Server
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$(pwd)
ExecStart=$(pwd)/venv/bin/python3 $(pwd)/fabric_detector.py
Restart=always
RestartSec=5
Environment=CAMERA_IP=http://10.230.151.148

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable fabric-detector.service
sudo systemctl start fabric-detector.service

echo "============================================"
echo " Setup complete!"
echo " Service status: sudo systemctl status fabric-detector"
echo " View logs: journalctl -u fabric-detector -f"
echo " Pi API: http://$(hostname -I | awk '{print $1}'):5001"
echo "============================================"
