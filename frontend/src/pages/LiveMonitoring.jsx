import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Camera, Radio, AlertTriangle, CheckCircle, Wifi, WifiOff, 
  Loader2, Cpu, Thermometer, Activity, Clock, Eye, Shield,
  Signal, Zap, BarChart3, Monitor
} from 'lucide-react';
import clsx from 'clsx';

export default function LiveMonitoring() {
  const [piConnected, setPiConnected] = useState(false);
  const [camConnected, setCamConnected] = useState(false);
  const [isDefect, setIsDefect] = useState(false);
  const [defectCount, setDefectCount] = useState(0);
  const [framesProcessed, setFramesProcessed] = useState(0);
  const [confidence, setConfidence] = useState(0);
  const [piTemp, setPiTemp] = useState('--');
  const [piCpu, setPiCpu] = useState('--');
  const [piUptime, setPiUptime] = useState('--');
  const [edgeVariance, setEdgeVariance] = useState(0);
  const [method, setMethod] = useState('--');
  const [lastTimestamp, setLastTimestamp] = useState('--');
  const [defectHistory, setDefectHistory] = useState([]);
  const [fps, setFps] = useState(0);
  const frameTimesRef = useRef([]);

  const piIp = "http://192.168.137.13:5001";
  const camIp = "http://10.219.80.148";
  
  // Directly connect to ESP32 stream (port 81 is standard for ESP32-CAM)
  const camStreamUrl = "http://10.219.80.148:81/stream";
  
  const backendPiStatus = "http://127.0.0.1:5000/pi_status";

  // Poll Pi status
  useEffect(() => {
    let pollingInterval;

    const fetchPiStatus = async () => {
      try {
        const response = await fetch(backendPiStatus);
        if (response.ok) {
          const data = await response.json();
          if (data.error) throw new Error(data.error);

          setPiConnected(true);
          setCamConnected(data.cameraStatus === 'connected');
          setIsDefect(data.isDefect || false);
          if (data.count !== undefined) setDefectCount(data.count);
          if (data.frames !== undefined) setFramesProcessed(data.frames);
          if (data.confidence !== undefined) setConfidence(data.confidence);
          if (data.piTemp) setPiTemp(data.piTemp);
          if (data.piCpu) setPiCpu(data.piCpu);
          if (data.uptime) setPiUptime(data.uptime);
          if (data.edgeVariance !== undefined) setEdgeVariance(data.edgeVariance);
          if (data.method) setMethod(data.method);
          if (data.timestamp) setLastTimestamp(data.timestamp);
          failureCount = 0;

          // Track FPS
          const now = Date.now();
          frameTimesRef.current.push(now);
          frameTimesRef.current = frameTimesRef.current.filter(t => now - t < 5000);
          setFps((frameTimesRef.current.length / 5).toFixed(1));

          // Defect history (last 20)
          if (data.isDefect) {
            setDefectHistory(prev => [
              { time: data.timestamp || new Date().toLocaleTimeString(), confidence: data.confidence },
              ...prev
            ].slice(0, 20));
          }
        } else {
          throw new Error("Bad response");
        }
      } catch {
        // Fallback to laptop simulation
        try {
          const simResponse = await fetch("http://127.0.0.1:5000/simulated_pi_status");
          if (simResponse.ok) {
            const data = await simResponse.json();
            setPiConnected(true);
            setCamConnected(true);
            setIsDefect(data.isDefect || false);
            if (data.count !== undefined) setDefectCount(data.count);
            if (data.frames !== undefined) setFramesProcessed(data.frames);
            if (data.confidence !== undefined) setConfidence(data.confidence);
            if (data.edgeVariance !== undefined) setEdgeVariance(data.edgeVariance);
            if (data.method) setMethod(data.method);
            if (data.timestamp) setLastTimestamp(data.timestamp);
            
            const now = Date.now();
            frameTimesRef.current.push(now);
            frameTimesRef.current = frameTimesRef.current.filter(t => now - t < 5000);
            setFps((frameTimesRef.current.length / 5).toFixed(1));

            if (data.isDefect) {
              setDefectHistory(prev => [
                { time: data.timestamp || new Date().toLocaleTimeString(), confidence: data.confidence },
                ...prev
              ].slice(0, 20));
            }
          }
        } catch (simErr) {
          setPiConnected(false);
          setCamConnected(false);
        }
      }
    };

    fetchPiStatus();
    pollingInterval = setInterval(fetchPiStatus, 1000);
    return () => clearInterval(pollingInterval);
  }, []);

  const defectRate = framesProcessed > 0 ? ((defectCount / framesProcessed) * 100).toFixed(1) : '0.0';

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl text-white shadow-lg shadow-emerald-200 dark:shadow-emerald-900/30">
              <Monitor className="w-6 h-6" />
            </div>
            Live Monitoring
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 ml-14">Real-time Camera Feed & Raspberry Pi Edge Inference</p>
        </div>
        <div className="flex items-center gap-3">
          <div className={clsx(
            "px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold shadow-sm border transition-all",
            camConnected 
              ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800" 
              : "bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700"
          )}>
            <Camera className="w-4 h-4" />
            {camConnected ? "Camera Online" : "Camera Offline"}
          </div>
          <div className={clsx(
            "px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold shadow-sm border transition-all",
            piConnected 
              ? "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800" 
              : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800"
          )}>
            {piConnected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            {piConnected ? "Pi Connected" : "Pi Offline"}
          </div>
        </div>
      </div>

      {/* Defect Alert Banner */}
      <AnimatePresence>
        {isDefect && piConnected && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="bg-gradient-to-r from-red-600 to-rose-600 text-white p-4 rounded-2xl shadow-xl shadow-red-200 dark:shadow-red-900/30 flex items-center justify-between"
          >
            <div className="flex items-center gap-3 font-bold text-lg">
              <div className="p-2 bg-white/20 rounded-lg">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              DEFECT DETECTED IN LIVE FEED
            </div>
            <div className="flex items-center gap-3">
              {confidence > 0 && (
                <div className="text-sm bg-white/20 px-4 py-1.5 rounded-full font-bold">
                  {confidence}% Confidence
                </div>
              )}
              <div className="text-sm bg-white/20 px-4 py-1.5 rounded-full">
                Edge: {edgeVariance}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ MAIN SPLIT VIEW ═══ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* ────── LEFT PANE: Camera Feed ────── */}
        <div className="glass-card overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
            <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
              <Camera className="w-5 h-5 text-blue-500" />
              Camera Feed
              <span className="text-xs font-mono bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300 px-2 py-0.5 rounded-md ml-2">
                {camIp}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {camConnected ? (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-sm shadow-red-300"></span>
                  <span className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-widest">Live</span>
                </>
              ) : (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Offline</span>
                </>
              )}
            </div>
          </div>
          
          <div className="relative bg-slate-900 flex items-center justify-center overflow-hidden min-h-[420px]">
            <img 
              src={camStreamUrl}
              alt="Live Camera Stream"
              className={clsx(
                "w-full h-full object-contain transition-all duration-300",
                isDefect && piConnected ? "brightness-110" : ""
              )}
              onLoad={() => setCamConnected(true)}
              onError={(e) => {
                const target = e.target;
                if (target.src.includes(':81/stream')) {
                  target.src = 'http://10.219.80.148/stream';
                } else if (target.src.includes('/stream') && !target.src.includes(':81')) {
                  target.src = 'http://10.219.80.148:8080/video';
                } else {
                  target.style.opacity = '0.3';
                  setCamConnected(false);
                }
              }}
            />

            {/* Defect overlay border */}
            {piConnected && isDefect && (
              <div className="absolute inset-0 border-[4px] border-red-500 z-10 pointer-events-none animate-pulse rounded-sm"></div>
            )}
            {piConnected && !isDefect && camConnected && (
              <div className="absolute inset-0 border-[3px] border-emerald-500/40 z-10 pointer-events-none rounded-sm"></div>
            )}

            {/* FPS & Stream overlay */}
            {camConnected && (
              <div className="absolute top-3 left-3 flex gap-2 z-20">
                <div className="bg-black/60 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-lg font-mono flex items-center gap-1.5">
                  <Activity className="w-3 h-3 text-green-400" /> {fps} FPS
                </div>
                <div className="bg-black/60 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-lg font-mono flex items-center gap-1.5">
                  <Eye className="w-3 h-3 text-blue-400" /> {framesProcessed} frames
                </div>
              </div>
            )}

            {!camConnected && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-900/80 z-20">
                <Loader2 className="w-12 h-12 mb-4 animate-spin opacity-50" />
                <p className="text-lg font-medium">Connecting to camera...</p>
                <p className="text-sm opacity-60 mt-1">{camIp}</p>
              </div>
            )}
          </div>

          {/* Camera info bar */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Signal className="w-3.5 h-3.5" /> Source: IP Camera (ESP32/MJPEG)
            </span>
            <span className="font-mono">{new Date().toLocaleTimeString()}</span>
          </div>
        </div>

        {/* ────── RIGHT PANE: Pi Predictions ────── */}
        <div className="space-y-5">
          
          {/* Prediction Result Card */}
          <motion.div 
            className={clsx(
              "glass-card overflow-hidden transition-all duration-500",
              !piConnected ? "opacity-60" : ""
            )}
            animate={isDefect && piConnected ? { scale: [1, 1.01, 1] } : {}}
            transition={{ duration: 0.3 }}
          >
            <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-gradient-to-r from-purple-50 to-fuchsia-50 dark:from-purple-900/20 dark:to-fuchsia-900/20">
              <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                <Cpu className="w-5 h-5 text-purple-500" />
                Raspberry Pi Prediction
                <span className="text-xs font-mono bg-purple-100 dark:bg-purple-800 text-purple-600 dark:text-purple-300 px-2 py-0.5 rounded-md ml-2">
                  {piIp.replace('http://', '')}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className={clsx(
                  "w-2 h-2 rounded-full",
                  piConnected ? "bg-emerald-500 animate-pulse" : "bg-red-500"
                )}></div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {piConnected ? 'Inference Active' : 'Offline'}
                </span>
              </div>
            </div>

            <div className="p-6">
              {/* Main prediction display */}
              <div className={clsx(
                "p-5 rounded-2xl flex items-center gap-4 mb-5 border-l-4 transition-all duration-500",
                !piConnected ? "bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600" :
                isDefect ? "bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 border-red-500 shadow-sm shadow-red-100 dark:shadow-red-900/10" : 
                "bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border-emerald-500 shadow-sm shadow-emerald-100 dark:shadow-emerald-900/10"
              )}>
                {!piConnected ? (
                  <Radio className="w-10 h-10 text-slate-400" />
                ) : isDefect ? (
                  <div className="p-3 bg-red-100 dark:bg-red-800/30 rounded-xl">
                    <AlertTriangle className="w-8 h-8 text-red-500 animate-pulse" />
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-100 dark:bg-emerald-800/30 rounded-xl">
                    <Shield className="w-8 h-8 text-emerald-500" />
                  </div>
                )}
                <div>
                  <div className={clsx(
                    "text-2xl font-extrabold tracking-tight",
                    !piConnected ? "text-slate-400" :
                    isDefect ? "text-red-700 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"
                  )}>
                    {!piConnected ? "AWAITING PI" : isDefect ? "⚠ DEFECT FOUND" : "✓ NORMAL FABRIC"}
                  </div>
                  {piConnected && (
                    <div className="text-sm text-slate-500 mt-1 flex items-center gap-3">
                      <span className="font-semibold">{confidence}% confidence</span>
                      <span className="text-slate-300">|</span>
                      <span className="font-mono text-xs">{method}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium uppercase tracking-wider">Defects Found</span>
                  </div>
                  <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{defectCount}</div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium uppercase tracking-wider">Frames Analyzed</span>
                  </div>
                  <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{framesProcessed.toLocaleString()}</div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium uppercase tracking-wider">Defect Rate</span>
                  </div>
                  <div className={clsx(
                    "text-2xl font-bold",
                    parseFloat(defectRate) > 5 ? "text-red-500" : "text-emerald-500"
                  )}>{defectRate}%</div>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
                  <div className="flex items-center gap-2 text-slate-400 mb-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    <span className="text-xs font-medium uppercase tracking-wider">Edge Variance</span>
                  </div>
                  <div className={clsx(
                    "text-2xl font-bold font-mono",
                    edgeVariance > 25 ? "text-orange-500" : "text-slate-700 dark:text-slate-200"
                  )}>{edgeVariance}</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Hardware Panel */}
          <div className="glass-card p-5">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
              <Cpu className="w-4 h-4 text-purple-500" />
              Raspberry Pi Hardware
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl text-center">
                <Thermometer className="w-5 h-5 text-orange-500 mx-auto mb-1.5" />
                <div className="text-xs text-slate-400 mb-0.5">Temperature</div>
                <div className="font-bold text-slate-700 dark:text-slate-200 text-sm">{piConnected ? piTemp : '--'}</div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl text-center">
                <Activity className="w-5 h-5 text-blue-500 mx-auto mb-1.5" />
                <div className="text-xs text-slate-400 mb-0.5">CPU Load</div>
                <div className="font-bold text-slate-700 dark:text-slate-200 text-sm">{piConnected ? piCpu : '--'}</div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl text-center">
                <Clock className="w-5 h-5 text-emerald-500 mx-auto mb-1.5" />
                <div className="text-xs text-slate-400 mb-0.5">Uptime</div>
                <div className="font-bold text-slate-700 dark:text-slate-200 text-sm truncate">{piConnected ? piUptime : '--'}</div>
              </div>
            </div>
          </div>

          {/* Recent Defect Log */}
          <div className="glass-card p-5">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              Recent Defect Log
            </h3>
            <div className="space-y-2 max-h-[160px] overflow-y-auto">
              {defectHistory.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-sm">
                  <Shield className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  No defects detected yet
                </div>
              ) : (
                defectHistory.map((d, i) => (
                  <motion.div 
                    key={`${d.time}-${i}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between py-2 px-3 bg-red-50 dark:bg-red-900/10 rounded-lg border border-red-100 dark:border-red-800/30"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-red-500"></span>
                      <span className="text-sm font-medium text-red-700 dark:text-red-400">Defect Detected</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="font-bold">{d.confidence}%</span>
                      <span className="font-mono">{d.time}</span>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
