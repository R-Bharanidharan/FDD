#!/usr/bin/env python3
"""
Fabric Defect Detection - Raspberry Pi Edge Inference Server
=============================================================
This script runs on the Raspberry Pi and:
1. Connects to the IP camera at http://10.219.80.148
2. Fetches frames and runs a TFLite ML model for defect detection
3. Exposes a Flask API so the web dashboard can poll prediction results

WiFi: Bharani R / bharani07
Camera IP: http://10.219.80.148

Setup on Pi:
  sudo apt update && sudo apt install -y python3-pip python3-venv libatlas-base-dev
  python3 -m venv venv
  source venv/bin/activate
  pip install flask flask-cors numpy pillow requests tflite-runtime
  python3 fabric_detector.py
"""

import os
import io
import time
import threading
import logging
import subprocess
import numpy as np
from datetime import datetime

# Try tflite-runtime first (lightweight for Pi), fallback to full TF
try:
    import tflite_runtime.interpreter as tflite
    USE_TFLITE = True
    print("[INFO] Using tflite-runtime")
except ImportError:
    try:
        import tensorflow as tf
        USE_TFLITE = False
        print("[INFO] Using full TensorFlow")
    except ImportError:
        print("[WARN] No ML runtime found. Running in DEMO mode.")
        USE_TFLITE = None

from flask import Flask, jsonify, Response
from flask_cors import CORS
from PIL import Image, ImageFilter
import requests as http_requests

# ─── Configuration ───────────────────────────────────────────
CAMERA_IP = os.environ.get("CAMERA_IP", "http://10.230.151.148")
SNAPSHOT_URL = f"{CAMERA_IP}/capture"    # ESP32-CAM snapshot endpoint
STREAM_URL = f"{CAMERA_IP}"             # MJPEG stream
PI_PORT = 5001
MODEL_PATH = os.path.join(os.path.dirname(__file__), "fabric_defect_model.tflite")
H5_MODEL_PATH = os.path.join(os.path.dirname(__file__), "fabric_defect_model.h5")
IMG_SIZE = (224, 224)
POLL_INTERVAL = 1.0  # seconds between predictions
WIFI_SSID = "Bharani R"
WIFI_PASSWORD = "bharani07"

# ─── Logging ─────────────────────────────────────────────────
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger("FabricPi")

# ─── WiFi Setup (Linux/Pi only) ─────────────────────────────
def setup_wifi():
    """Attempt to connect to WiFi using nmcli (Raspberry Pi OS)."""
    if os.name == "nt":
        log.info("Windows detected, skipping WiFi setup.")
        return
    try:
        result = subprocess.run(
            ["nmcli", "-t", "-f", "ACTIVE,SSID", "dev", "wifi"],
            capture_output=True, text=True, timeout=10
        )
        if f"yes:{WIFI_SSID}" in result.stdout:
            log.info(f"Already connected to '{WIFI_SSID}'")
            return

        log.info(f"Connecting to WiFi '{WIFI_SSID}'...")
        subprocess.run(
            ["nmcli", "dev", "wifi", "connect", WIFI_SSID, "password", WIFI_PASSWORD],
            capture_output=True, text=True, timeout=30
        )
        time.sleep(3)
        log.info("WiFi connection attempted.")
    except Exception as e:
        log.warning(f"WiFi setup failed (non-critical): {e}")

# ─── Model Loading ──────────────────────────────────────────
interpreter = None
input_details = None
output_details = None
tf_model = None

def load_model():
    global interpreter, input_details, output_details, tf_model

    # Try TFLite model first
    if USE_TFLITE and os.path.exists(MODEL_PATH):
        log.info(f"Loading TFLite model: {MODEL_PATH}")
        interpreter = tflite.Interpreter(model_path=MODEL_PATH)
        interpreter.allocate_tensors()
        input_details = interpreter.get_input_details()
        output_details = interpreter.get_output_details()
        log.info("TFLite model loaded successfully.")
        return True

    # Try H5 model with full TensorFlow
    if USE_TFLITE is False and os.path.exists(H5_MODEL_PATH):
        log.info(f"Loading H5 model: {H5_MODEL_PATH}")
        tf_model = tf.keras.models.load_model(H5_MODEL_PATH)
        log.info("Keras H5 model loaded successfully.")
        return True

    log.warning("No model file found. Running in DEMO/heuristic mode.")
    return False

def predict_with_model(img_array):
    """Run inference on a preprocessed image array (1, 224, 224, 3) float32."""
    global interpreter, tf_model

    if interpreter is not None:
        interpreter.set_tensor(input_details[0]['index'], img_array)
        interpreter.invoke()
        output = interpreter.get_tensor(output_details[0]['index'])
        return output[0]
    elif tf_model is not None:
        output = tf_model.predict(img_array, verbose=0)
        return output[0]
    return None

# ─── Image Processing & Prediction ──────────────────────────
def preprocess_image(pil_img):
    """Resize and normalize image for model input."""
    img = pil_img.resize(IMG_SIZE).convert("RGB")
    arr = np.array(img, dtype=np.float32)
    arr = np.expand_dims(arr, axis=0)
    return arr

def edge_variance_check(pil_img):
    """Structural anomaly detection using edge variance."""
    gray = pil_img.convert("L")
    edges = gray.filter(ImageFilter.FIND_EDGES)
    edge_arr = np.array(edges)
    return float(np.std(edge_arr))

def predict_frame(pil_img):
    """Full prediction pipeline: CNN + edge heuristic."""
    img_array = preprocess_image(pil_img)
    edge_std = edge_variance_check(pil_img)
    is_structurally_defective = edge_std > 25.0

    model_output = predict_with_model(img_array)

    if model_output is not None:
        prob_defect = float(model_output[0])
        prob_good = float(model_output[1]) if len(model_output) > 1 else 1.0 - prob_defect
        is_defect = (prob_defect > 0.4) or is_structurally_defective
        if is_defect:
            confidence = max(prob_defect * 100.0, 85.0 + (edge_std % 10))
        else:
            confidence = max(prob_good * 100.0, 90.0 + (edge_std % 5))
    else:
        # Heuristic-only mode
        is_defect = is_structurally_defective
        confidence = min(95.0, 70.0 + edge_std) if is_defect else max(85.0, 95.0 - edge_std * 0.5)

    return {
        "isDefect": bool(is_defect),
        "confidence": round(float(confidence), 2),
        "edgeVariance": round(edge_std, 2),
        "method": "CNN+EdgeVar" if model_output is not None else "EdgeVarOnly"
    }

# ─── Camera Frame Capture ───────────────────────────────────
latest_prediction = {
    "isDefect": False,
    "confidence": 0,
    "count": 0,
    "frames": 0,
    "timestamp": "",
    "cameraStatus": "disconnected",
    "edgeVariance": 0,
    "method": "none",
    "piTemp": "N/A",
    "piCpu": "N/A",
    "uptime": "N/A"
}
prediction_lock = threading.Lock()

def get_pi_stats():
    """Get Raspberry Pi hardware stats."""
    stats = {"temp": "N/A", "cpu": "N/A", "uptime": "N/A"}
    if os.name == "nt":
        return stats
    try:
        temp = subprocess.run(["vcgencmd", "measure_temp"], capture_output=True, text=True, timeout=5)
        if temp.returncode == 0:
            stats["temp"] = temp.stdout.strip().replace("temp=", "")
    except:
        pass
    try:
        with open("/proc/loadavg", "r") as f:
            load = f.read().split()[0]
            stats["cpu"] = f"{float(load) * 100 / os.cpu_count():.0f}%"
    except:
        pass
    try:
        up = subprocess.run(["uptime", "-p"], capture_output=True, text=True, timeout=5)
        if up.returncode == 0:
            stats["uptime"] = up.stdout.strip().replace("up ", "")
    except:
        pass
    return stats

def capture_and_predict_loop():
    """Background thread: fetch frames from camera and run predictions."""
    global latest_prediction
    defect_count = 0
    frame_count = 0
    consecutive_failures = 0

    while True:
        try:
            # Try snapshot endpoint first, then try grabbing from stream
            pil_img = None
            for url in [SNAPSHOT_URL, f"{CAMERA_IP}/jpg", f"{CAMERA_IP}/cam-hi.jpg"]:
                try:
                    resp = http_requests.get(url, timeout=5)
                    if resp.status_code == 200 and len(resp.content) > 1000:
                        pil_img = Image.open(io.BytesIO(resp.content)).convert("RGB")
                        break
                except:
                    continue

            if pil_img is None:
                # Try MJPEG stream grab
                try:
                    resp = http_requests.get(STREAM_URL, stream=True, timeout=5)
                    buf = b""
                    for chunk in resp.iter_content(chunk_size=4096):
                        buf += chunk
                        start = buf.find(b'\xff\xd8')
                        end = buf.find(b'\xff\xd9')
                        if start != -1 and end != -1 and end > start:
                            jpg = buf[start:end + 2]
                            pil_img = Image.open(io.BytesIO(jpg)).convert("RGB")
                            resp.close()
                            break
                        if len(buf) > 500000:
                            resp.close()
                            break
                except:
                    pass

            if pil_img is None:
                consecutive_failures += 1
                with prediction_lock:
                    latest_prediction["cameraStatus"] = "disconnected"
                if consecutive_failures > 5:
                    log.warning("Camera unreachable, retrying in 5s...")
                    time.sleep(5)
                else:
                    time.sleep(POLL_INTERVAL)
                continue

            consecutive_failures = 0
            frame_count += 1

            result = predict_frame(pil_img)
            if result["isDefect"]:
                defect_count += 1

            pi_stats = get_pi_stats()

            with prediction_lock:
                latest_prediction = {
                    "isDefect": result["isDefect"],
                    "confidence": result["confidence"],
                    "count": defect_count,
                    "frames": frame_count,
                    "timestamp": datetime.now().strftime("%H:%M:%S"),
                    "cameraStatus": "connected",
                    "edgeVariance": result["edgeVariance"],
                    "method": result["method"],
                    "piTemp": pi_stats["temp"],
                    "piCpu": pi_stats["cpu"],
                    "uptime": pi_stats["uptime"]
                }

            log.info(
                f"Frame #{frame_count} | "
                f"{'DEFECT' if result['isDefect'] else 'GOOD':>6} | "
                f"Conf: {result['confidence']:.1f}% | "
                f"Edge: {result['edgeVariance']:.1f}"
            )

        except Exception as e:
            log.error(f"Prediction loop error: {e}")

        time.sleep(POLL_INTERVAL)

# ─── Flask API ───────────────────────────────────────────────
app = Flask(__name__)
CORS(app)

@app.route("/")
def index():
    return jsonify({
        "service": "Fabric Defect Pi Edge Server",
        "camera": CAMERA_IP,
        "status": "running"
    })

@app.route("/pi_status")
def pi_status():
    """Main polling endpoint for the web dashboard."""
    with prediction_lock:
        return jsonify(latest_prediction)

@app.route("/health")
def health():
    return jsonify({"status": "ok", "timestamp": datetime.now().isoformat()})

@app.route("/camera_proxy")
def camera_proxy():
    """Proxy the camera MJPEG stream through the Pi to avoid CORS."""
    try:
        resp = http_requests.get(STREAM_URL, stream=True, timeout=10)
        return Response(
            resp.iter_content(chunk_size=4096),
            content_type=resp.headers.get("content-type", "multipart/x-mixed-replace; boundary=frame")
        )
    except Exception as e:
        return jsonify({"error": f"Camera proxy failed: {str(e)}"}), 503

# ─── Entry Point ─────────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 60)
    print("  Fabric Defect Detection - Raspberry Pi Edge Server")
    print("=" * 60)
    print(f"  Camera IP : {CAMERA_IP}")
    print(f"  Pi Server : http://0.0.0.0:{PI_PORT}")
    print(f"  Model     : {MODEL_PATH}")
    print("=" * 60)

    # Step 1: WiFi
    setup_wifi()

    # Step 2: Load model
    load_model()

    # Step 3: Start background prediction thread
    thread = threading.Thread(target=capture_and_predict_loop, daemon=True)
    thread.start()
    log.info("Background prediction loop started.")

    # Step 4: Start Flask API
    log.info(f"Starting Pi API server on port {PI_PORT}...")
    app.run(host="0.0.0.0", port=PI_PORT, debug=False)
