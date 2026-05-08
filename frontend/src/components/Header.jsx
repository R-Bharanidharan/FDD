import React, { useState, useEffect } from 'react';
import { Bell, Moon, Sun, Search, User, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [hasAlert, setHasAlert] = useState(false);
  const [showAlertMenu, setShowAlertMenu] = useState(false);
  const [alertDetails, setAlertDetails] = useState(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Global alert polling
  useEffect(() => {
    const pollAlerts = async () => {
      try {
        const response = await fetch('' + (window.location.port === '5173' ? 'http://127.0.0.1:5000' : '') + '/pi_status');
        if (response.ok) {
          const data = await response.json();
          if (data.isDefect) {
            setHasAlert(true);
            setAlertDetails(data);
          } else {
            setHasAlert(false);
          }
        }
      } catch (err) {
        // Ignore errors for silent background polling
      }
    };
    
    pollAlerts();
    const interval = setInterval(pollAlerts, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 flex items-center justify-between px-8 sticky top-0 z-50 transition-colors duration-300">
      <div className="flex items-center bg-slate-50 dark:bg-slate-800 rounded-lg px-3 py-2 w-96 border border-slate-100 dark:border-slate-700 transition-colors">
        <Search className="w-4 h-4 text-slate-400 dark:text-slate-500" />
        <input 
          type="text" 
          placeholder="Search reports, images..." 
          className="bg-transparent border-none outline-none text-sm ml-2 w-full text-slate-700 dark:text-slate-300 placeholder-slate-400 dark:placeholder-slate-500"
        />
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
        >
          {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
        
        <div className="relative">
          <button 
            onClick={() => setShowAlertMenu(!showAlertMenu)}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors relative"
          >
            {hasAlert ? (
              <motion.div animate={{ rotate: [0, -10, 10, -10, 10, 0] }} transition={{ repeat: Infinity, duration: 1.5, repeatDelay: 1 }}>
                <Bell className="w-5 h-5 text-red-500" />
              </motion.div>
            ) : (
              <Bell className="w-5 h-5" />
            )}
            
            {hasAlert && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 border-2 border-white dark:border-slate-900 rounded-full animate-pulse"></span>
            )}
          </button>

          <AnimatePresence>
            {showAlertMenu && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden z-50"
              >
                <div className="p-3 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                  <span className="font-bold text-sm text-slate-700 dark:text-slate-200">System Alerts</span>
                  {hasAlert && <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded font-bold">1 New</span>}
                </div>
                
                <div className="p-2 max-h-80 overflow-y-auto">
                  {hasAlert && alertDetails ? (
                    <div className="p-3 bg-red-50 dark:bg-red-900/10 rounded-lg flex items-start gap-3 border border-red-100 dark:border-red-800/30">
                      <div className="p-2 bg-red-100 dark:bg-red-800/50 rounded-full text-red-600 dark:text-red-400 shrink-0">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-red-700 dark:text-red-400 leading-tight mb-1">Defect Detected in Live Feed</p>
                        <p className="text-xs text-red-600/80 dark:text-red-400/80">Camera: 10.230.151.148</p>
                        <div className="mt-2 flex gap-2 text-xs font-semibold">
                          <span className="bg-white/50 dark:bg-black/20 px-2 py-0.5 rounded text-red-700 dark:text-red-300">Conf: {alertDetails.confidence}%</span>
                          <span className="bg-white/50 dark:bg-black/20 px-2 py-0.5 rounded text-red-700 dark:text-red-300">{alertDetails.timestamp}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-8 text-center text-slate-500 dark:text-slate-400">
                      <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                      <p className="text-sm">No new alerts</p>
                      <p className="text-xs opacity-60 mt-1">Live feed is running smoothly</p>
                    </div>
                  )}
                </div>
                
                <div className="p-2 border-t border-slate-100 dark:border-slate-700 text-center">
                  <button 
                    onClick={() => setShowAlertMenu(false)}
                    className="text-xs font-medium text-primary hover:text-primary-dark transition-colors w-full p-2"
                  >
                    Close Menu
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center border border-slate-300 dark:border-slate-600 overflow-hidden cursor-pointer transition-colors">
          <User className="w-5 h-5 text-slate-500 dark:text-slate-400" />
        </div>
      </div>
    </header>
  );
}
