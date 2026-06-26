import React from 'react';
import { User, Phone, Bus, CreditCard, Info } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button'; // 🟢 Importing your shared UI component primitive

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentComplete: () => void;
  isLoading: boolean;
  bookingDetails: {
    busName: string;
    seatId: string | null;
    price: string;
  };
  userDetails: {
    name: string;
    phone: string;
  };
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  onPaymentComplete,
  isLoading,
  bookingDetails,
  userDetails,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirm Ride & Pay">
      <div className="p-6 space-y-5 text-left">
        
        {/* Passenger Manifest Layout */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold tracking-wider text-neutral-400">Passenger Coordinates</h4>
          <div className="bg-card-surface border border-neutral-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3 text-sm font-medium text-neutral-800">
              <User className="w-5 h-5 text-neutral-400" />
              <span>{userDetails.name}</span>
            </div>
            <div className="flex items-center gap-3 text-sm font-medium text-neutral-800">
              <Phone className="w-5 h-5 text-neutral-400" />
              <span>{userDetails.phone}</span>
            </div>
          </div>
        </div>

        {/* Allocation Summary Details */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold tracking-wider text-neutral-400">Reservation Parameters</h4>
          <div className="bg-card-surface border border-neutral-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-start gap-3 text-sm font-medium text-neutral-800">
              <Bus className="w-5 h-5 text-neutral-400 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-neutral-900">{bookingDetails.busName}</p>
                <p className="text-xs text-neutral-400 font-medium mt-0.5">Assigned Vector Profile</p>
              </div>
            </div>
            <div className="h-px bg-neutral-100" />
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-500 font-medium">Allocated Position:</span>
              <span className="font-mono font-bold text-brand-green bg-card-surface border border-brand-green px-2.5 py-0.5 rounded-md">
                {bookingDetails.seatId?.toUpperCase() || 'UNASSIGNED'}
              </span>
            </div>
          </div>
        </div>

        {/* Dispatch Disclosure Warning Banner */}
        <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-amber-900 leading-relaxed">
          <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>Data Transmission Notice:</strong> Upon payment clearance processing, passenger contact details map straight to driver transit terminals automatically.
          </p>
        </div>

        {/* Bottom Ledger Options Strip */}
        <div className="flex items-center justify-between pt-2 border-t border-neutral-200">
          <div>
            <span className="block text-xs font-medium text-neutral-400">Total Fare</span>
            <span className="block text-xl font-black text-neutral-900">{bookingDetails.price}</span>
          </div>
          
          {/* 🟢 Action Controls using <Button /> wrappers instead of default HTML tags */}
          <div className="flex items-center gap-3">
            {/* <Button
              type="button"
              variant="secondary"
              disabled={isLoading}
              onClick={onClose}
              className="!bg-transparent !text-neutral-500 hover:!text-neutral-800 !py-2.5 !px-4 text-xs font-bold transition-colors focus:outline-none"
            >
              Cancel
            </Button> */}
            
            <Button
              type="button"
              variant="primary"
              disabled={isLoading || !bookingDetails.seatId}
              isLoading={isLoading} // 🟢 Handles native custom spinner state internally
              onClick={onPaymentComplete}
              className="!py-2.5 !px-5 !bg-brand-green !text-premium-white !rounded-xl text-xs font-bold tracking-wide shadow-md hover:bg-opacity-95 transition-all transform active:scale-95 flex items-center gap-1.5 focus:outline-none"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Pay Now</span>
            </Button>
          </div>
        </div>

      </div>
    </Modal>
  );
};