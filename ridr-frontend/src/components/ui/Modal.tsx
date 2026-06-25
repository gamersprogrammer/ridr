import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  // Prevent background viewport scrolling when active
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      {/* Opaque solid backdrop layer (No blur artifacts) */}
      <div className="absolute inset-0 bg-neutral-900/60" onClick={onClose} />
      
      {/* Safe Modal Box Surface Shell */}
      <div className="relative w-full max-w-md bg-card-surface border border-neutral-300 rounded-3xl shadow-2xl z-10 overflow-hidden animate-in fade-in zoom-in-95 duration-200 flex flex-col">
        
        {/* Dynamic Shared Header Strip */}
        <div className="bg-card-surface p-5 text-black flex items-center justify-between">
          <h3 className="font-bold text-base tracking-tight">{title}</h3>
          <button 
            type="button"
            onClick={onClose} 
            className="p-1 rounded-full text-premium-white/80 hover:text-premium-white hover:bg-premium-white/10 transition-colors focus:outline-none"
            aria-label="Close modal partition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Children Render Canvas Area */}
        <div className="bg-premium-white">
          {children}
        </div>

      </div>
    </div>
  );
};