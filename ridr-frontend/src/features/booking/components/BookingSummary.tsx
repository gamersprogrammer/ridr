import React, { useState, useEffect } from 'react';
import { CreditCard, ShieldCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface BookingSummaryProps {
  selectedBusName: string;
  selectedSeatId: string | null;
  price: string;
  userRole: 'Student' | 'Lecturer' | 'Staff';
  onConfirm: () => void;
  isLoading: boolean;
}

export const BookingSummary: React.FC<BookingSummaryProps> = ({
  selectedBusName,
  selectedSeatId,
  price,
  userRole,
  onConfirm,
  isLoading,
}) => {
  const [isClosed, setIsClosed] = useState(false);

  // 🟢 Automatically reopen the drawer whenever a seat or bus selection changes
  useEffect(() => {
    if (selectedSeatId || selectedBusName) {
      setIsClosed(false);
    }
  }, [selectedSeatId, selectedBusName]);

  // If closed by the user, render nothing until a new selection reopens it
  if (isClosed) return null;

  return (
    <>
      {/* 🟢 OUTSIDE DARK OVERLAY BACKDROP */}
      <div 
        onClick={() => setIsClosed(true)}
        className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 animate-in fade-in duration-200"
        aria-hidden="true"
      />

      {/* 🟢 FLOATING MODAL DRAWER */}
      <div className="w-full bg-card-surface border-t border-neutral-200/80 rounded-t-[2rem] p-6 shadow-2xl fixed bottom-0 left-0 right-0 z-50 max-w-md mx-auto animate-in slide-in-from-bottom duration-200 bg-white">
        {/* Header controls: drag pill + dismiss button */}
        <div className="relative mb-5 flex items-center justify-center">
          <div className="w-12 h-1 bg-neutral-300 rounded-full" />
          <button
            type="button"
            onClick={() => setIsClosed(true)}
            className="absolute right-0 p-1 rounded-full text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100 transition focus:outline-none"
            aria-label="Close booking summary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between mb-4">
          <div className="text-left">
            <h3 className="font-bold text-md text-neutral-900">{selectedBusName || 'Select a Shuttle'}</h3>
            <p className="text-xs text-neutral-400 font-medium mt-0.5">
              {selectedSeatId ? `Assigned Position: ${selectedSeatId.toUpperCase()}` : 'Please select an open seat slot'}
            </p>
          </div>
          <span className="text-[11px] font-normal tracking-wider text-blue-500 rounded-lg">
            {userRole}
          </span>
        </div>

        {/* Payment Gateway Verification Node */}
        <div className="flex items-center justify-between p-4 bg-neutral-50 border border-neutral-200 rounded-xl mb-5">
          <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-700">
            <CreditCard className="w-4 h-4 text-brand-green" />
            <span>Payment</span>
          </div>
          <span className="font-bold text-neutral-900 text-base">{price}</span>
        </div>

        {/* Trigger Button component wrapper override */}
        <Button
          type="button"
          disabled={!selectedSeatId}
          isLoading={isLoading}
          onClick={onConfirm}
          className="!bg-brand-green !text-premium-white !w-full"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Pay Now</span>
        </Button>
      </div>
    </>
  );
};