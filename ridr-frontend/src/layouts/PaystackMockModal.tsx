import React, { useState } from 'react';
import { CheckCircle2, Loader2, ShieldCheck, Lock } from 'lucide-react';
import { Modal } from '../components/ui/Modal'; // Adjust path if needed
import { useTransitStore } from '@/store/useTransitStore';

interface PaystackMockModalProps {
  isOpen: boolean;
  amount: string;
  onClose: () => void;
  onSuccess: (amount: number) => void;
}

export const PaystackMockModal: React.FC<PaystackMockModalProps> = ({
  isOpen,
  amount,
  onClose,
  onSuccess,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showFullDetails, setShowFullDetails] = useState(false);

  const profile = useTransitStore((state) => state.profile);
  const numericAmount = Number(amount) || 0;

  // Format today's date (e.g. 25-07-2026)
  const todayDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).replace(/\//g, '-');

  const handleSimulatePayment = () => {
    setIsProcessing(true);

    // Simulate gateway handshakes
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);

      setTimeout(() => {
        setIsSuccess(false);
        onSuccess(numericAmount);
      }, 1200);
    }, 1500);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Payment">
      <div className="p-6 space-y-6 bg-white text-left antialiased rounded-2xl">
        {/* Header Title Section (matching test image) */}
        <div>
          <h2 className="text-xl font-medium text-black tracking-tight">
            Confirm your payment
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Quickly and secure, free transactions.
          </p>
        </div>

        {/* Dynamic State Engine */}
        {isSuccess ? (
          <div className="py-8 text-center space-y-2 animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto border border-emerald-100">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-base text-neutral-900">Payment Successful</h3>
            <p className="text-xs text-neutral-500">Updating your wallet balance...</p>
          </div>
        ) : isProcessing ? (
          <div className="py-10 text-center space-y-3">
            <Loader2 className="w-8 h-8 text-brand-green animate-spin mx-auto" />
            <h4 className="font-bold text-xs text-neutral-800 uppercase tracking-wider">
              Authorizing Transaction
            </h4>
            <p className="text-[11px] text-neutral-400">Communicating with gateway...</p>
          </div>
        ) : (
          <>
            {/* Details Card (matching test image layout) */}
            <div className="bg-neutral-50/80 border border-neutral-100 rounded-2xl p-4 space-y-2.5 text-xs">
              <div className="flex justify-between items-center text-neutral-500">
                <span>Date</span>
                <span className="font-semibold text-neutral-800">{todayDate}</span>
              </div>

              <div className="flex justify-between items-center text-neutral-500">
                <span>Payment method</span>
                <span className="font-semibold text-neutral-800">Visa</span>
              </div>

              <div className="flex justify-between items-center text-neutral-500">
                <span>Card number</span>
                <span className="font-mono font-semibold text-neutral-800">•••• •••• •••• 8888</span>
              </div>

              <div className="flex justify-between items-center text-neutral-500">
                <span>Cardholder name</span>
                <span className="font-semibold text-neutral-800 truncate max-w-[180px]">
                  {profile?.fullName || 'Student Rider'}
                </span>
              </div>

              <div className="flex justify-between items-center text-neutral-500">
                <span>Email</span>
                <span className="font-semibold text-neutral-800 truncate max-w-[180px]">
                  {profile?.email || 'rider@futo.edu.ng'}
                </span>
              </div>

              {/* Extra Expandable Details */}
              {showFullDetails && (
                <div className="pt-2 border-t border-neutral-200/60 space-y-2 text-neutral-500 animate-in fade-in duration-150">
                  <div className="flex justify-between items-center">
                    <span>Merchant</span>
                    <span className="font-semibold text-neutral-800">ridR Transit Operations</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Gateway Fee</span>
                    <span className="font-semibold text-emerald-600">₦0.00 (Free)</span>
                  </div>
                </div>
              )}

              {/* Total Row Divider */}
              <div className="pt-3 border-t border-neutral-200/80 flex justify-between items-center">
                <span className="font-semibold text-neutral-700">Total amount</span>
                <span className="text-base font-bold text-neutral-900 font-mono">
                  ₦{numericAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Toggle "Show details" Link */}
            <div className="text-center pt-0.5">
              <button
                type="button"
                onClick={() => setShowFullDetails(!showFullDetails)}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-800 underline underline-offset-4 transition"
              >
                {showFullDetails ? 'Hide details' : 'Show details'}
              </button>
            </div>

            {/* Side-by-Side Action Button Row (matching test image) */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full bg-white hover:bg-neutral-50 text-neutral-700 font-semibold text-xs py-3 px-4 border border-neutral-200 rounded-xl transition focus:outline-none"
              >
                Cancel Payment
              </button>

              <button
                type="button"
                onClick={handleSimulatePayment}
                className="w-full bg-brand-green hover:bg-[#0f4d1a] active:scale-[0.98] text-white font-bold text-xs py-3 px-4 rounded-xl transition shadow-xs flex items-center justify-center gap-1.5 focus:outline-none"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Confirm Payment</span>
              </button>
            </div>

            {/* Security Badge */}
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-neutral-400 font-medium pt-1">
              <Lock className="w-3 h-3 text-emerald-600" />
              <span>Secured with 256-bit SSL encryption</span>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};