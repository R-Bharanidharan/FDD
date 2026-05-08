import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, CheckCircle, AlertOctagon, X, Image as ImageIcon, Loader2, Activity } from 'lucide-react';
import clsx from 'clsx';

export default function UploadClassify() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [isPredicting, setIsPredicting] = useState(false);
  const [result, setResult] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const fileInputRef = useRef(null);

  const handleFileDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) {
      handleFileSelection(droppedFile);
    }
  };

  const handleFileSelection = (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(selectedFile);
    setResult(null);
  };

  const clearSelection = () => {
    setFile(null);
    setPreview('');
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const predictImage = async () => {
    if (!file) return;
    setIsPredicting(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('http://127.0.0.1:5000/predict_upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (data && data.error === 'NON_FABRIC_DETECTED') {
          // Explicitly rejected by backend for not being a fabric
          setResult({
            isError: true,
            message: data.message
          });
          setIsPredicting(false);
          return;
        }
        throw new Error('Prediction API failed');
      }
      
      setResult({
        class: data.isDefect ? 'DEFECT FABRIC' : 'NORMAL FABRIC',
        isDefect: data.isDefect,
        confidence: data.confidence !== undefined ? parseFloat(data.confidence).toFixed(2) : '95.00',
        time: data.time !== undefined ? parseFloat(data.time).toFixed(3) : '0.150',
        date: new Date().toLocaleString(),
        isMock: false
      });
    } catch (error) {
      console.warn("Backend prediction failed, using fallback mock data:", error);
      // Simulate API call fallback
      setTimeout(() => {
        const isDefect = Math.random() > 0.5;
        setResult({
          class: isDefect ? 'DEFECT FABRIC' : 'NORMAL FABRIC',
          isDefect,
          confidence: (Math.random() * 20 + 80).toFixed(2), // 80-100%
          time: (Math.random() * 0.5 + 0.1).toFixed(3), // 0.1-0.6s
          date: new Date().toLocaleString(),
          isMock: true
        });
        setIsPredicting(false);
      }, 1000);
      return; // Return early to prevent the finally block from clearing the loading state before timeout finishes
    }
    
    setIsPredicting(false);
  };

  const addToDataset = async (type) => {
    if (!result || !file) return;
    // Determine target label folder ('defect' or 'good')
    const targetFolder = result.isDefect ? 'defect' : 'good';
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('split', type);
      formData.append('label', targetFolder);
      
      const response = await fetch('http://127.0.0.1:5000/save_dataset', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) throw new Error('Save failed');
      
      setToastMessage(`Successfully saved to /${type}/${targetFolder}/`);
      setTimeout(() => setToastMessage(''), 3000);
    } catch (error) {
      console.error(error);
      setToastMessage(`Failed to save to /${type}/${targetFolder}/`);
      setTimeout(() => setToastMessage(''), 3000);
    }
  };

  const triggerFileInput = (e) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">Upload & Classify</h1>
        <p className="text-slate-500 mt-1">Laptop-Based Image Classification Model</p>
      </div>

      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-8 bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg z-50 flex items-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          {/* Upload Area */}
          <div 
            className="glass-card p-8 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary transition-colors bg-slate-50/50 min-h-[300px]"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleFileDrop}
            onClick={triggerFileInput}
          >
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              accept="image/jpeg, image/png, image/jpg"
              onChange={(e) => handleFileSelection(e.target.files[0])}
            />
            
            {preview ? (
              <div className="relative w-full h-full min-h-[250px] flex items-center justify-center">
                <img src={preview} alt="Preview" className="max-h-[250px] rounded-lg shadow-sm object-contain" />
                <button 
                  onClick={(e) => { e.stopPropagation(); clearSelection(); }}
                  className="absolute -top-3 -right-3 bg-red-500 text-white p-1.5 rounded-full shadow-md hover:bg-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                  <UploadCloud className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-slate-700">Drag & Drop Image Here</h3>
                <p className="text-slate-500 text-sm mt-2">Supports JPG, JPEG, PNG</p>
                <button 
                  onClick={triggerFileInput}
                  className="mt-6 px-6 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors"
                >
                  Browse Files
                </button>
              </>
            )}
          </div>

          <div className="flex gap-4">
            <button 
              onClick={predictImage}
              disabled={!file || isPredicting}
              className={clsx(
                "flex-1 py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-sm",
                !file ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                : "bg-primary hover:bg-primary-dark text-white hover:shadow-md"
              )}
            >
              {isPredicting ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing...</>
              ) : (
                <><ImageIcon className="w-5 h-5" /> Predict Image</>
              )}
            </button>
            <button 
              onClick={clearSelection}
              disabled={!file || isPredicting}
              className="py-3 px-6 rounded-xl font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Results Area */}
        <div className="space-y-6">
          <div className="glass-card p-6 h-full flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" /> Prediction Result
            </h3>
            
            {result ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col h-full"
              >
                {result.isError ? (
                  <div className="p-6 rounded-xl border-l-4 mb-6 flex items-center gap-4 shadow-sm bg-orange-50 border-orange-500 text-orange-800">
                    <AlertOctagon className="w-10 h-10 text-orange-500" />
                    <div>
                      <h2 className="text-xl font-bold">IMAGE REJECTED</h2>
                      <p className="text-sm opacity-90 mt-1">{result.message}</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={clsx(
                      "p-6 rounded-xl border-l-4 mb-6 flex items-center gap-4 shadow-sm",
                      result.isDefect ? "bg-red-50 border-red-500 text-red-700" : "bg-green-50 border-green-500 text-green-700"
                    )}>
                      {result.isDefect ? <AlertOctagon className="w-10 h-10" /> : <CheckCircle className="w-10 h-10" />}
                      <div>
                        <h2 className="text-xl font-bold">
                          {result.isDefect ? '🔴 DEFECT FABRIC DETECTED' : '🟢 NORMAL FABRIC'}
                        </h2>
                        <p className="text-sm opacity-80 mt-1">Confidence: {result.confidence}%</p>
                        {result.isMock && (
                          <p className="text-xs text-orange-600 mt-1 font-medium bg-orange-100 inline-block px-2 py-0.5 rounded">⚠️ Mock Data (Backend API Offline)</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-xs text-slate-500 mb-1">Prediction Time</p>
                        <p className="font-semibold text-slate-800">{result.time}s</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-xs text-slate-500 mb-1">File Name</p>
                        <p className="font-semibold text-slate-800 truncate">{file?.name}</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg col-span-2">
                        <p className="text-xs text-slate-500 mb-1">Date & Time</p>
                        <p className="font-semibold text-slate-800">{result.date}</p>
                      </div>
                    </div>

                    <div className="mt-auto pt-6 border-t border-slate-100">
                      <p className="text-sm font-medium text-slate-700 mb-3">Add to Dataset:</p>
                      <div className="flex gap-3">
                        <button onClick={() => addToDataset('train')} className="flex-1 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium">
                          Save to Train
                        </button>
                        <button onClick={() => addToDataset('test')} className="flex-1 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium">
                          Save to Test
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 opacity-60">
                <ImageIcon className="w-16 h-16 mb-4" />
                <p>Upload and predict an image to see results here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
