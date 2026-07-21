import React, { useState } from 'react';
import { CreditCard, CheckCircle2, ShieldCheck, Loader2, Lock } from 'lucide-react';
import { Modal } from '../components/ui/Modal'; // Adjust import path as needed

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

  const numericAmount = Number(amount) || 0;

  const handleSimulatePayment = () => {
    setIsProcessing(true);

    // Simulate Paystack 1.5-second API latency handshake
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);

      // Trigger success callback after showing green checkmark
      setTimeout(() => {
        setIsSuccess(false);
        onSuccess(numericAmount);
      }, 1200);
    }, 1500);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Paystack Checkout Sandbox">
      <div className="text-left antialiased">
        {/* Mock Paystack Dark Navy Brand Strip */}
        <div className="bg-[#092C4C] text-white p-5 border-b border-neutral-800">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono tracking-widest text-emerald-400 font-bold uppercase">
              PAYSTACK SANDBOX TEST
            </span>
          </div>
          <p className="text-xs text-neutral-300">Paying ridR Transit Operations</p>
          <h2 className="text-2xl font-black text-white mt-0.5">₦{numericAmount.toLocaleString()}</h2>
        </div>

        {/* Modal Canvas Body */}
        <div className="p-6 space-y-5 bg-white">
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
              <Loader2 className="w-8 h-8 text-[#092C4C] animate-spin mx-auto" />
              <h4 className="font-bold text-xs text-neutral-800 uppercase tracking-wider">Authorizing Transaction</h4>
              <p className="text-[11px] text-neutral-400">Communicating with mock bank gateway...</p>
            </div>
          ) : (
            <>
              {/* Fake Card Details Box */}
              <div className="bg-neutral-50 border border-neutral-200/80 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-400 font-medium">Test Payment Method</span>
                  <span className="font-mono font-bold text-neutral-800">•••• 4242</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-neutral-700 bg-white p-2.5 rounded-xl border border-neutral-200">
                  <CreditCard className="w-4 h-4 text-neutral-400" />
                  <span>4242 •••• •••• 4242</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-400 font-medium">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>Secured by Paystack 256-bit Encryption</span>
              </div>

              <button
                type="button"
                onClick={handleSimulatePayment}
                className="w-full bg-[#0ba4db] hover:bg-[#0883af] text-white font-bold text-xs py-3.5 rounded-xl transition shadow-xs flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Pay ₦{numericAmount.toLocaleString()}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};