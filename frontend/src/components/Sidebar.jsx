import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, Radio, Images, Settings, Cpu, Zap } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { name: 'Dashboard Home', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Upload & Classify', path: '/upload', icon: UploadCloud },
  { name: 'Live Monitoring', path: '/live', icon: Radio },
  { name: 'Dataset Gallery', path: '/gallery', icon: Images },
  { name: 'Model Control', path: '/models', icon: Cpu },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col h-full shadow-[2px_0_15px_rgba(0,0,0,0.03)] z-10 relative transition-colors duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-emerald-200 dark:shadow-emerald-900/30">
          AI
        </div>
        <div>
          <h1 className="font-bold text-slate-800 dark:text-slate-100 leading-tight transition-colors">Fabric Defect</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 transition-colors">Detection System</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => clsx(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 text-emerald-700 dark:text-emerald-400 shadow-sm" 
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              {({ isActive }) => (
                <>
                  <Icon className={clsx("w-5 h-5 transition-colors", isActive ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-slate-500")} />
                  {item.name}
                  {item.path === '/live' && (
                    <span className="ml-auto w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 transition-colors">
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-800/50 rounded-xl p-4 transition-colors">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-3 tracking-wider transition-colors">System Status</p>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 transition-colors">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Backend Online
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 transition-colors">
              <Zap className="w-3.5 h-3.5 text-purple-500" />
              <span className="text-xs">Pi: 192.168.137.13</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
