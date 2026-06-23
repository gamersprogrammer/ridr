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
    <div className="w-full bg-premium-white border-t border-neutral-200/80 rounded-t-[2rem] p-6 shadow-[0_-10px_30px_rgba(0,0,0,0.04)] fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto">
      {/* Structural drag handler pill indicator */}
      <div className="w-12 h-1 bg-neutral-300 rounded-full mx-auto mb-5" />

      <div className="flex items-center justify-between mb-4">
        <div className="text-left">
          <h3 className="font-bold text-lg text-neutral-900">{selectedBusName || 'Select a Shuttle'}</h3>
          <p className="text-xs text-neutral-400 font-medium mt-0.5">
            {selectedSeatId ? `Assigned Position: ${selectedSeatId.toUpperCase()}` : 'Please select an open seat slot'}
          </p>
        </div>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 bg-neutral-200 text-neutral-700 rounded-lg">
            {userRole} Priority
          </span>
        </div>
      </div>

      {/* Payment Gateway Verification Node */}
      <div className="flex items-center justify-between p-4 bg-futo-card border border-neutral-200 rounded-xl mb-5">
        <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-700">
          <CreditCard className="w-4 h-4 text-futo-green" />
          <span>FUTO Digital Transit ID</span>
        </div>
        <span className="font-bold text-neutral-900 text-base">{price}</span>
      </div>

      {/* Trigger Button component wrapper override */}
      <Button
        type="button"
        disabled={!selectedSeatId}
        isLoading={isLoading}
        onClick={onConfirm}
        className="!bg-futo-green !text-premium-white !w-full"
      >
        <ShieldCheck className="w-4 h-4" />
        <span>Secure Boarding Pass</span>
      </Button>
    </div>
  );
};