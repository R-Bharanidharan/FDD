import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Trash2, Image as ImageIcon, FolderInput, FolderDown, CheckCircle } from 'lucide-react';
import clsx from 'clsx';

export default function DatasetGallery() {
  const [activeTab, setActiveTab] = useState('All');
  const [images, setImages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState('');
  
  useEffect(() => {
    fetch('http://127.0.0.1:5000/gallery')
      .then(res => res.json())
      .then(data => setImages(data))
      .catch(err => console.error(err));
  }, []);

  const tabs = ['All', 'Train', 'Test', 'Defect', 'Good'];

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleAction = (action, id) => {
    // In a real app, this would call the backend API
    showToast(`Successfully performed "${action}" on image ${id.substring(0, 8)}...`);
  };

  const filteredImages = images.filter(img => {
    // Tab filter
    if (activeTab === 'Train' || activeTab === 'Test') {
      if (img.split !== activeTab) return false;
    }
    if (activeTab === 'Defect' || activeTab === 'Good') {
      if (img.label !== activeTab) return false;
    }
    // Search filter
    if (searchQuery && !img.id.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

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

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 transition-colors">Dataset Gallery</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 transition-colors">Manage your training and testing image data</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 overflow-hidden focus-within:border-emerald-500 focus-within:ring-2 ring-emerald-500/20 transition-all">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search images..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm outline-none bg-transparent text-slate-700 dark:text-slate-200"
            />
          </div>
          <button 
            onClick={() => showToast('Advanced filters opened')}
            className="p-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 overflow-x-auto pb-px">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={clsx(
              "px-4 py-2 font-medium text-sm transition-colors border-b-2 whitespace-nowrap",
              activeTab === tab 
                ? "border-emerald-500 text-emerald-600 dark:text-emerald-400" 
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 mt-6">
        {filteredImages.map((img, index) => (
          <motion.div 
            key={img.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="glass-card overflow-hidden group hover-card"
          >
            <div className="relative h-48 bg-slate-100 dark:bg-slate-800">
              <img src={img.src} alt="Dataset sample" className="w-full h-full object-cover" />
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 dark:bg-slate-900/90 rounded-lg shadow-sm backdrop-blur-sm p-1 flex flex-col gap-1 z-10">
                <button onClick={() => handleAction('Move to Good', img.id)} className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors text-xs font-medium text-left flex items-center">
                  <FolderInput className="w-3.5 h-3.5 mr-1.5 text-emerald-500" /> Good
                </button>
                <button onClick={() => handleAction('Move to Defect', img.id)} className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors text-xs font-medium text-left flex items-center">
                  <FolderInput className="w-3.5 h-3.5 mr-1.5 text-red-500" /> Defect
                </button>
                <button onClick={() => handleAction('Move to Train', img.id)} className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors text-xs font-medium text-left flex items-center">
                  <FolderDown className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> Train
                </button>
                <button onClick={() => handleAction('Move to Test', img.id)} className="p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors text-xs font-medium text-left flex items-center">
                  <FolderDown className="w-3.5 h-3.5 mr-1.5 text-purple-500" /> Test
                </button>
                <div className="w-full h-px bg-slate-200 dark:bg-slate-700 my-0.5"></div>
                <button onClick={() => handleAction('Delete', img.id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition-colors text-xs font-medium text-left flex items-center">
                  <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Delete
                </button>
              </div>
              <div className="absolute bottom-2 left-2 flex gap-2">
                <span className={clsx(
                  "px-2 py-1 text-xs font-bold rounded shadow-sm backdrop-blur-md",
                  img.label === 'Defect' ? "bg-red-500/90 text-white" : "bg-emerald-500/90 text-white"
                )}>
                  {img.label}
                </span>
                <span className="px-2 py-1 text-xs font-bold rounded bg-slate-800/90 text-white shadow-sm backdrop-blur-md uppercase">
                  {img.split}
                </span>
              </div>
            </div>
            <div className="p-3 text-xs text-slate-500 dark:text-slate-400 flex justify-between items-center bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 transition-colors">
              <span className="truncate max-w-[120px]" title={`dataset/${img.split}/${img.label.toLowerCase()}/${img.id}`}>
                {img.id}
              </span>
              <span>{img.date}</span>
            </div>
          </motion.div>
        ))}
      </div>
      
      {filteredImages.length === 0 && (
        <div className="text-center py-20 text-slate-500 dark:text-slate-400 transition-colors">
          <ImageIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>No images found matching your search and filter criteria.</p>
        </div>
      )}
    </div>
  );
}
