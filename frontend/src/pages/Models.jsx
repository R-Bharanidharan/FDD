import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, Zap, DownloadCloud, Play, CheckCircle, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

export default function Models() {
  const [toastMessage, setToastMessage] = useState('');
  const [isRetraining, setIsRetraining] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleRetrain = () => {
    setIsRetraining(true);
    showToast("Model retraining started...");
    // Simulate retraining time
    setTimeout(() => {
      setIsRetraining(false);
      showToast("Model retraining completed successfully!");
    }, 4000);
  };

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-8 bg-emerald-500 text-white px-4 py-3 rounded-xl shadow-lg z-50 flex items-center gap-2 font-medium"
          >
            <CheckCircle className="w-5 h-5" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 transition-colors">Model Control</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 transition-colors">Manage and retrain AI models</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-500 rounded-xl">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 transition-colors">Laptop CNN Model</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">Active: fabric_defect_model.h5</p>
            </div>
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-sm mb-6 transition-colors leading-relaxed">
            Custom Keras Deep Learning model trained on 25,000+ local dataset images. Supplemented by MobileNetV2 and Edge Variance heuristics.
          </p>
          <div className="flex gap-3">
            <button 
              onClick={handleRetrain}
              disabled={isRetraining}
              className={clsx(
                "flex-1 py-2.5 text-white rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-colors shadow-sm",
                isRetraining ? "bg-emerald-400 cursor-not-allowed" : "bg-emerald-500 hover:bg-emerald-600"
              )}
            >
              {isRetraining ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              {isRetraining ? "Retraining..." : "Retrain Model"}
            </button>
            <button 
              onClick={() => showToast("Downloading model weights...")}
              className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-center gap-2 text-sm font-medium transition-colors"
            >
              <DownloadCloud className="w-4 h-4" /> Export Weights
            </button>
          </div>
        </div>

        <div className="glass-card p-6 opacity-75">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-purple-50 dark:bg-purple-900/30 text-purple-500 rounded-xl">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 transition-colors">Raspberry Pi Edge Model</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">Status: Remotely Managed</p>
            </div>
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-sm mb-6 transition-colors leading-relaxed">
            TFLite quantized model optimized for Edge TPU inference. Updates must be pushed directly to the Pi's local network.
          </p>
          <button 
            onClick={() => showToast("Direct Pi Sync is currently disabled. Use SCP to transfer tflite model.")}
            className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 rounded-xl flex items-center justify-center gap-2 text-sm font-medium transition-colors hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            Sync from Server (Disabled)
          </button>
        </div>
      </div>
    </div>
  );
}
