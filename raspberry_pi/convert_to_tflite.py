"""
Convert the Keras H5 model to TFLite for Raspberry Pi deployment.
Run this on your LAPTOP (not the Pi) then copy the .tflite file to the Pi.

Usage:
  python convert_to_tflite.py
"""
import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
import tensorflow as tf

H5_PATH = os.path.join(os.path.dirname(__file__), "..", "backend", "fabric_defect_model.h5")
OUT_PATH = os.path.join(os.path.dirname(__file__), "fabric_defect_model.tflite")

print(f"Loading model from: {H5_PATH}")
model = tf.keras.models.load_model(H5_PATH)

print("Converting to TFLite...")
converter = tf.lite.TFLiteConverter.from_keras_model(model)
converter.optimizations = [tf.lite.Optimize.DEFAULT]  # Quantize for Pi speed
tflite_model = converter.convert()

with open(OUT_PATH, "wb") as f:
    f.write(tflite_model)

size_mb = os.path.getsize(OUT_PATH) / (1024 * 1024)
print(f"Saved TFLite model: {OUT_PATH} ({size_mb:.1f} MB)")
print("Copy this file to your Raspberry Pi's raspberry_pi/ folder.")
