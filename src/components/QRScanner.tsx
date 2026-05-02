import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, Camera, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface QRScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
}

export default function QRScanner({ onScan, onClose }: QRScannerProps) {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => {
        scanner.clear();
        onScan(decodedText);
      },
      (err) => {
        // Soft error, usually means "QR code not found in frame"
      }
    );

    return () => {
      scanner.clear().catch(console.error);
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-md rounded-[40px] overflow-hidden shadow-2xl relative"
      >
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-slate-900 leading-none mb-1">Scan QR Code</h3>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Medical ID Scanner</p>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8">
          <div id="reader" className="overflow-hidden rounded-3xl border-2 border-slate-100 bg-slate-50"></div>
          
          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-2xl border-2 border-blue-100">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white flex-shrink-0">
                <Camera size={20} />
              </div>
              <p className="text-xs font-bold text-blue-900 leading-relaxed">
                Point your camera at the patient's MedVault QR code to instantly access their records.
              </p>
            </div>

            <button 
              onClick={() => window.location.reload()}
              className="w-full flex items-center justify-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest hover:text-slate-900 transition-all"
            >
              <RefreshCw size={14} />
              Reset Camera
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
