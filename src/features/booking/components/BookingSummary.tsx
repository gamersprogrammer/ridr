import React from 'react';
import { CreditCard, ShieldCheck } from 'lucide-react';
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
  return (
    <div className="w-full bg-card-surface shadow-lg border-t border-neutral-200/80 rounded-t-[2rem] p-6 shadow-[0_-10px_30px_rgba(0,0,0,0.04)] fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto">
      {/* Structural drag handler pill indicator */}
      <div className="w-12 h-1 bg-neutral-300 rounded-full mx-auto mb-5" />

      <div className="flex items-center justify-between mb-4">
        <div className="text-left">
          <h3 className="font-bold text-md text-neutral-900">{selectedBusName || 'Select a Shuttle'}</h3>
          <p className="text-xs text-neutral-400 font-medium mt-0.5 ">
            {selectedSeatId ? `Assigned Position: ${selectedSeatId.toUpperCase()}` : 'Please select an open seat slot'}
          </p>
        </div>
        <span className="text-[11px] font-normal uppercase tracking-wider text-blue-500 rounded-lg">
          {userRole}
        </span>
      </div>

      {/* Payment Gateway Verification Node */}
      <div className="flex items-center justify-between p-4 bg-futo-card border border-neutral-200 rounded-xl mb-5">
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
  );
};