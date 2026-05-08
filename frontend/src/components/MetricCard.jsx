import React from 'react';
import { motion } from 'framer-motion';

export default function MetricCard({ title, value, icon: Icon, trend, colorClass }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 hover-card group"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium transition-colors">{title}</h3>
        <div className={`p-2.5 rounded-xl ${colorClass} transition-transform group-hover:scale-110`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="flex items-end gap-3">
        <div className="text-2xl font-bold text-slate-800 dark:text-slate-100 transition-colors">{value}</div>
        {trend && (
          <div className={`text-sm font-medium px-2 py-0.5 rounded-full ${
            trend.isPositive 
              ? 'text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/30' 
              : 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/30'
          }`}>
            {trend.isPositive ? '↑' : '↓'} {trend.value}%
          </div>
        )}
      </div>
    </motion.div>
  );
}
