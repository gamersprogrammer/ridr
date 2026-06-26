import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToastStore, ToastType } from '../../store/useToastStore';

// Configuration matrix mapping variants to Lucide icons and Tailwind styles
const toastVariants: Record<ToastType, { icon: React.ComponentType<any>; styles: string; iconStyle: string }> = {
  success: {
    icon: CheckCircle2,
    styles: 'border-neutral-200 bg-brand-green/90 text-premium-white backdrop-blur-md',
    iconStyle: 'text-premium-white'
  },
  error: {
    icon: AlertCircle,
    styles: 'border-neutral-200 bg-red-500/90 text-premium-white backdrop-blur-md',
    iconStyle: 'text-premium-white'
  },
  info: {
    icon: Info,
    styles: 'border-neutral-200 bg-card-surface/90 text-neutral-600 backdrop-blur-md shadow-lg',
    iconStyle: 'text-neutral-500'
  }
};

export const Toast: React.FC = () => {
  const { message, type, isOpen, hideToast } = useToastStore();

  if (!isOpen || !message) return null;

  const currentVariant = toastVariants[type];
  const Icon = currentVariant.icon;

  return (
    <div className="fixed top-5 right-5 z-[100] max-w-sm w-full pointer-events-auto animate-in slide-in-from-top-4 fade-in duration-300 ease-out">
      <div className={`flex items-start gap-3 border p-4 rounded-2xl shadow-xs text-left ${currentVariant.styles}`}>
        
        {/* Dynamic Context Status Icon */}
        <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${currentVariant.iconStyle}`} />
        
        {/* Core Narrative String Output */}
        <div className="flex-1 text-xs font-semibold leading-relaxed tracking-tight">
          {message}
        </div>
        
        {/* Direct Manual Close Interaction Toggle */}
        <button
          type="button"
          onClick={hideToast}
          className="text-neutral-400 hover:text-neutral-600 transition-colors p-0.5 rounded-lg outline-none"
          aria-label="Dismiss message notification notification"
        >
          <X className="w-3.5 h-3.5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};