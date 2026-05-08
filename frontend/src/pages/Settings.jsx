import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings as SettingsIcon, Save, CheckCircle } from 'lucide-react';

export default function Settings() {
  const [toastMessage, setToastMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call to save settings
    setTimeout(() => {
      setIsSaving(false);
      showToast("Configuration saved successfully");
    }, 800);
  };

  return (
    <div className="space-y-6 max-w-4xl">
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
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 transition-colors">Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 transition-colors">System configuration and preferences</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="px-5 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 flex items-center gap-2 text-sm font-medium transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <Save className="w-4 h-4" /> 
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <div className="glass-card p-8 space-y-8">
        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-5 transition-colors flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-emerald-500" />
            Hardware Connections
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 transition-colors">Raspberry Pi IP Address</label>
              <input 
                type="text" 
                defaultValue="http://192.168.137.13" 
                className="w-full sm:w-96 px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 ring-emerald-500/20 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 transition-all shadow-sm" 
              />
            </div>
          </div>
        </div>

        <div className="w-full h-px bg-slate-100 dark:bg-slate-700/50"></div>

        <div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-5 transition-colors flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-purple-500" />
            Model Parameters
          </h2>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 transition-colors">CNN Confidence Threshold (%)</label>
              <div className="flex items-center gap-3">
                <input 
                  type="number" 
                  defaultValue="40" 
                  className="w-32 px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 ring-emerald-500/20 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 transition-all shadow-sm" 
                />
                <span className="text-sm text-slate-500 dark:text-slate-400">Lower values = higher sensitivity</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 transition-colors">Edge Variance Threshold</label>
              <div className="flex items-center gap-3">
                <input 
                  type="number" 
                  defaultValue="25" 
                  className="w-32 px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 ring-emerald-500/20 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 transition-all shadow-sm" 
                />
                <span className="text-sm text-slate-500 dark:text-slate-400">Detects structural anomalies (stains/holes)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
