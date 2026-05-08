import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Cpu, Camera, Monitor, Wifi, Radio, Zap, Shield, 
  ArrowRight, Brain, Eye, Activity, Globe, Server
} from 'lucide-react';

export default function DashboardHome() {
  const [piOnline, setPiOnline] = useState(false);
  const [camOnline, setCamOnline] = useState(false);

  useEffect(() => {
    fetch('http://127.0.0.1:5000/pi_health')
      .then(res => res.json())
      .then(data => setPiOnline(data.status === 'ok'))
      .catch(() => setPiOnline(false));
    
    // Quick camera check
    fetch('http://127.0.0.1:5000/camera_snapshot')
      .then(res => { if (res.ok) setCamOnline(true); })
      .catch(() => setCamOnline(false));
  }, []);

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.5 }
  });

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* Hero Section */}
      <motion.div {...fadeUp(0)} className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-8 md:p-12 text-white shadow-2xl shadow-emerald-200 dark:shadow-emerald-900/30">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-emerald-200 text-sm font-semibold uppercase tracking-widest mb-4">
            <Brain className="w-4 h-4" />
            AI-Powered Quality Control
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold leading-tight mb-4">
            Fabric Defect Detection System
          </h1>
          <p className="text-lg text-emerald-100 max-w-2xl leading-relaxed">
            An intelligent real-time fabric quality inspection system powered by Deep Learning and Edge Computing. 
            This system uses a CNN model running on a Raspberry Pi to analyze live camera feeds and detect defects 
            in fabric with high accuracy — enabling automated quality control on the production floor.
          </p>
        </div>
      </motion.div>

      {/* System Architecture - Flow Diagram */}
      <motion.div {...fadeUp(0.15)}>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-5 flex items-center gap-2 transition-colors">
          <Globe className="w-5 h-5 text-emerald-500" /> System Architecture
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
          {/* Camera Node */}
          <div className="glass-card p-5 text-center relative">
            <div className="w-14 h-14 mx-auto bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-3 transition-colors">
              <Camera className="w-7 h-7 text-blue-500" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm transition-colors">IP Camera</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono transition-colors">10.230.151.148</p>
            <div className={`mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold ${camOnline ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
              <span className={`w-2 h-2 rounded-full ${camOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
              {camOnline ? 'Online' : 'Offline'}
            </div>
          </div>

          {/* Arrow */}
          <div className="hidden md:flex items-center justify-center text-slate-300 dark:text-slate-600">
            <ArrowRight className="w-6 h-6" />
          </div>

          {/* Raspberry Pi Node */}
          <div className="glass-card p-5 text-center border-2 border-purple-200 dark:border-purple-800">
            <div className="w-14 h-14 mx-auto bg-purple-50 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center mb-3 transition-colors">
              <Cpu className="w-7 h-7 text-purple-500" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm transition-colors">Raspberry Pi</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono transition-colors">192.168.137.13</p>
            <p className="text-[10px] text-purple-500 font-semibold mt-1">TFLite Edge Inference</p>
            <div className={`mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold ${piOnline ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
              <span className={`w-2 h-2 rounded-full ${piOnline ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
              {piOnline ? 'Online' : 'Offline'}
            </div>
          </div>

          {/* Arrow */}
          <div className="hidden md:flex items-center justify-center text-slate-300 dark:text-slate-600">
            <ArrowRight className="w-6 h-6" />
          </div>

          {/* Dashboard Node */}
          <div className="glass-card p-5 text-center">
            <div className="w-14 h-14 mx-auto bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center mb-3 transition-colors">
              <Monitor className="w-7 h-7 text-emerald-500" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm transition-colors">Web Dashboard</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono transition-colors">localhost:5173</p>
            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Active
            </div>
          </div>
        </div>
      </motion.div>

      {/* Technology & Features */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div {...fadeUp(0.25)} className="glass-card p-6">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2 transition-colors">
            <Zap className="w-5 h-5 text-amber-500" /> Technologies Used
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Deep Learning Model', desc: 'Custom CNN (Keras/TensorFlow) trained on 25,000+ fabric images', color: 'bg-blue-500' },
              { label: 'Edge Computing', desc: 'TensorFlow Lite on Raspberry Pi for real-time inference', color: 'bg-purple-500' },
              { label: 'Computer Vision', desc: 'Edge variance analysis + MobileNetV2 content verification', color: 'bg-teal-500' },
              { label: 'Live Camera Feed', desc: 'ESP32/IP Camera MJPEG stream at http://10.230.151.148', color: 'bg-cyan-500' },
              { label: 'Web Dashboard', desc: 'React + Vite + TailwindCSS with real-time WebSocket polling', color: 'bg-emerald-500' },
              { label: 'Backend API', desc: 'Flask REST API with CORS proxy for camera & Pi integration', color: 'bg-orange-500' },
            ].map((tech, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <div className={`w-2 h-2 rounded-full mt-2 ${tech.color} flex-shrink-0`}></div>
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm transition-colors">{tech.label}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 transition-colors">{tech.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div {...fadeUp(0.3)} className="glass-card p-6">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2 transition-colors">
            <Shield className="w-5 h-5 text-emerald-500" /> Key Features
          </h3>
          <div className="space-y-3">
            {[
              { icon: Eye, label: 'Real-Time Defect Detection', desc: 'Live camera feed analyzed frame-by-frame on Raspberry Pi' },
              { icon: Brain, label: 'Dual Analysis Pipeline', desc: 'CNN prediction combined with structural edge variance heuristics' },
              { icon: Camera, label: 'IP Camera Integration', desc: 'Direct MJPEG stream from ESP32/IP camera with CORS proxy' },
              { icon: Activity, label: 'Live Dashboard', desc: 'Split-pane view: camera feed on left, Pi predictions on right' },
              { icon: Server, label: 'Image Upload & Classify', desc: 'Upload fabric images for on-demand classification by laptop model' },
              { icon: Radio, label: 'Edge Deployment', desc: 'Quantized TFLite model optimized for Raspberry Pi inference speed' },
            ].map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <div className="p-1.5 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg flex-shrink-0 transition-colors">
                    <Icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm transition-colors">{feat.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 transition-colors">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Project Info Footer */}
      <motion.div {...fadeUp(0.35)} className="glass-card p-6 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-800/50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div>
            <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">25,000+</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 transition-colors">Training Images</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-purple-600 dark:text-purple-400">98.4%</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 transition-colors">Model Accuracy</p>
          </div>
          <div>
            <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">&lt;1s</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 transition-colors">Inference Time (Pi)</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
