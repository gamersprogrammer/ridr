import React, { useState } from 'react';
import { User, Phone, Bus, CreditCard, Wallet, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useTransitStore } from '@/store/useTransitStore'; // Adjust import path to your store

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  // 🟢 Updated to receive the selected method
  onPaymentComplete: (method: 'wallet' | 'paystack') => void;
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
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'paystack'>('wallet');

  // Grab user wallet balance from Zustand store
  const userWallet = useTransitStore((state) => state.userWallet);

  // Parse numeric values to verify wallet sufficiency
  const numericPrice = parseInt(bookingDetails.price.replace(/[^0-9]/g, '')) || 0;
  const numericWallet = parseInt(String(userWallet).replace(/[^0-9]/g, '')) || 0;
  const isWalletInsufficient = numericWallet < numericPrice;

  const handlePay = () => {
    onPaymentComplete(paymentMethod);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirm Your Booking">
      <div className="p-6 space-y-5 text-left bg-light-background">
        
        {/* Passenger Details */}
        <div className="space-y-2">
          <h4 className="text-xs font-medium tracking-wide text-neutral-500">Passenger Details</h4>
          <div className="bg-card-surface border border-neutral-200/80 rounded-2xl p-4 space-y-3 shadow-soft">
            <div className="flex items-center gap-3 text-sm font-normal text-black">
              <User className="w-4 h-4 text-neutral-500" />
              <span>{userDetails.name}</span>
            </div>
            <div className="flex items-center gap-3 text-sm font-normal text-black">
              <Phone className="w-4 h-4 text-neutral-500" />
              <span>{userDetails.phone}</span>
            </div>
          </div>
        </div>

        {/* Reservation Parameters */}
        <div className="space-y-2">
          <h4 className="text-xs font-medium tracking-wide text-neutral-500">Reservation Parameters</h4>
          <div className="bg-card-surface border border-neutral-200/80 rounded-2xl p-4 space-y-3 shadow-soft">
            <div className="flex items-start gap-3 text-sm font-medium text-neutral-800">
              <Bus className="w-5 h-5 text-neutral-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-neutral-900">{bookingDetails.busName}</p>
                <p className="text-xs text-neutral-500 font-medium mt-0.5">Assigned Transit Vessel</p>
              </div>
            </div>
            <div className="h-px bg-neutral-100" />
            <div className="flex items-center justify-between text-sm">
              <span className="text-black font-normal">Allocated Position:</span>
              <span className="font-mono font-bold text-brand-green bg-card-surface border border-brand-green px-2.5 py-0.5 rounded-md">
                {bookingDetails.seatId?.toUpperCase() || 'UNASSIGNED'}
              </span>
            </div>
          </div>
        </div>

        {/* 🟢 Payment Method Selector */}
        <div className="space-y-2">
          <h4 className="text-xs font-medium tracking-wide text-neutral-500">Select Payment Method</h4>
          <div className="grid grid-cols-2 gap-3">
            
            {/* 1. Wallet Option */}
            <button
              type="button"
              onClick={() => setPaymentMethod('wallet')}
              className={`p-3.5 rounded-2xl border transition-all text-left flex flex-col justify-between space-y-2 relative ${
                paymentMethod === 'wallet'
                  ? 'border-brand-green shadow-soft'
                  : 'border-neutral-200 bg-white hover:border-neutral-300'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <Wallet className={`w-4 h-4 ${paymentMethod === 'wallet' ? 'text-brand-green' : 'text-neutral-500'}`} />
                {paymentMethod === 'wallet' && <CheckCircle2 className="w-4 h-4 text-brand-green" />}
              </div>
              <div>
                <span className="block text-xs font-medium text-black">In-App Wallet</span>
                <span className={`block text-[11px] font-medium mt-0.5 ${isWalletInsufficient ? 'text-rose-600 font-semibold' : 'text-neutral-500'}`}>
                  Bal: {userWallet}
                </span>
              </div>
            </button>

            {/* 2. Paystack Option */}
            <button
              type="button"
              onClick={() => setPaymentMethod('paystack')}
              className={`p-3.5 rounded-2xl border transition-all text-left flex flex-col justify-between space-y-2 relative ${
                paymentMethod === 'paystack'
                  ? 'border-[#0ba4db] bg-sky-50/40 shadow-xs'
                  : 'border-neutral-200 bg-white hover:border-neutral-300'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <CreditCard className={`w-4 h-4 ${paymentMethod === 'paystack' ? 'text-[#0ba4db]' : 'text-neutral-500'}`} />
                {paymentMethod === 'paystack' && <CheckCircle2 className="w-4 h-4 text-[#0ba4db]" />}
              </div>
              <div>
                <span className="block text-xs font-medium text-black">Paystack Gateway</span>
                <span className="block text-[11px] text-neutral-500 font-medium mt-0.5">Card / Transfer</span>
              </div>
            </button>

          </div>

          {/* Insufficient Balance Warning */}
          {paymentMethod === 'wallet' && isWalletInsufficient && (
            <div className="flex items-center gap-2 p-2.5 bg-rose-50 border border-rose-200/80 rounded-xl text-rose-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Insufficient wallet balance. Top up or select Paystack.</span>
            </div>
          )}
        </div>

        {/* Bottom Ledger Options Strip */}
        <div className="flex items-center justify-between pt-3 border-t border-neutral-200">
          <div>
            <span className="block text-xs font-medium text-neutral-500">Total Fare</span>
            <span className="block text-xl font-bold text-black">{bookingDetails.price}</span>
          </div>
          
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="primary"
              disabled={isLoading || !bookingDetails.seatId || (paymentMethod === 'wallet' && isWalletInsufficient)}
              isLoading={isLoading}
              onClick={handlePay}
              className={`!py-2.5 !px-5 !text-premium-white !rounded-xl text-xs font-bold tracking-wide shadow-md transition-all transform active:scale-95 flex items-center gap-1.5 focus:outline-none disabled:opacity-50 ${
                paymentMethod === 'paystack'
                  ? '!bg-[#0ba4db] hover:!bg-[#0883af]'
                  : '!bg-brand-green hover:!bg-opacity-95'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{paymentMethod === 'wallet' ? 'Pay with Wallet' : 'Pay via Paystack'}</span>
            </Button>
          </div>
        </div>

      </div>
    </Modal>
  );
};