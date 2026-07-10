import React, { useState, useRef, useEffect } from 'react';
import { ShieldCheck, RefreshCw } from 'lucide-react';
import { Modal } from '@/components/ui/Modal'; // 🟢 Importing your shared custom base layout shell
import { useToastStore } from '@/store/useToastStore';
import { Button } from '@/components/ui/Button';

interface OtpVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
  onVerificationSuccess: () => void;
}

export const OtpVerificationModal: React.FC<OtpVerificationModalProps> = ({
  isOpen,
  onClose,
  userEmail,
  onVerificationSuccess,
}) => {
  const showToast = useToastStore.getState().showToast;
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(''));
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(60);
  const inputRefs = useRef<HTMLInputElement[]>([]);

  // ⏱️ Countdown Timer for Resend Throttle Protection
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0 && isOpen) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown, isOpen]);

  // ⌨️ Auto-Focus Progression Matrix 
// ⌨️ Fixed Auto-Focus Progression Matrix
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const targetValue = e.target.value;
    // Sanitize down strictly to numerical values
    const sanitizedValue = targetValue.replace(/[^0-9]/g, ''); 
    
    const newOtp = [...otp];
    // Grab only the last digit entered to handle type-over overwrites gracefully
    const currentDigit = sanitizedValue.substring(sanitizedValue.length - 1);
    
    newOtp[index] = currentDigit;
    setOtp(newOtp);

    // 🟢 Shift focus forward IF a character was actually added
    if (currentDigit && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      e.preventDefault(); // Intercept default event bubblers to prevent layout skips
      
      const newOtp = [...otp];
      
      // If the current box has content, wipe it but stay focused
      if (otp[index] !== '') {
        newOtp[index] = '';
        setOtp(newOtp);
      } else if (index > 0 && inputRefs.current[index - 1]) {
        // If the current box is already empty, wipe the PREVIOUS box and shift back
        newOtp[index - 1] = '';
        setOtp(newOtp);
        inputRefs.current[index - 1].focus();
      }
    }
  };

  // 🚀 Dispatch code token to your FastAPI endpoints
  const handleVerifyOtp = async () => {
    const fullOtpString = otp.join('');
    if (fullOtpString.length < 6) {
      showToast("Please enter the complete 6-digit verification code.", "error");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/notifications/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userEmail,
          otp: fullOtpString,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Validation mismatch.');
      }

      showToast("Institutional access cleared successfully!", "success");
      onVerificationSuccess(); 
      onClose();
    } catch (err: any) {
      showToast(err.message || "OTP verification failed.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (countdown > 0) return;
    
    try {
      const response = await fetch('/api/auth/notifications/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail }),
      });

      if (!response.ok) throw new Error('Resend failed.');

      showToast("A fresh verification code has been queued to your inbox.", "success");
      setCountdown(60); 
      setOtp(new Array(6).fill('')); 
      inputRefs.current[0]?.focus();
    } catch (err) {
      showToast("Failed to request a new validation token.", "error");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Security Verification Required">
      {/* 🟢 Children Render Canvas Area: Injected directly into your bg-premium-white box container */}
      <div className="p-6 flex flex-col gap-5 text-left bg-white">
        
        {/* Descriptive Header Label */}
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 bg-brand-green/10 rounded-full flex items-center justify-center text-brand-green shrink-0">
            <ShieldCheck className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <p className="text-xs text-neutral-500 font-normal leading-normal">
              Please enter the 6-digit dynamic configuration passkey issued to your registered institutional account address:
            </p>
            <span className="font-semibold text-neutral-800 font-mono text-xs bg-neutral-100 border border-neutral-200/60 px-2 py-0.5 rounded mt-1.5 inline-block">
              {userEmail}
            </span>
          </div>
        </div>

        {/* Six-Digit Split Form Grid */}
        <div className="grid grid-cols-6 gap-2 my-1">
          {otp.map((digit, idx) => (
            <input
              key={idx}
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={digit}
              ref={(el) => { if (el) inputRefs.current[idx] = el; }}
              onChange={(e) => handleChange(e, idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className="w-full aspect-square text-center text-lg font-black font-mono text-neutral-800 bg-neutral-50 border border-neutral-200 focus:border-brand-green focus:ring-2 focus:ring-brand-green/20 outline-none rounded-xl transition shadow-3xs"
            />
          ))}
        </div>

        {/* Trigger Controls & Status Rows */}
        <div className="flex flex-col gap-3">
          <Button
            type="button"
            disabled={isLoading}
            onClick={handleVerifyOtp}
            className="w-full bg-brand-green text-white font-bold text-xs py-3.5 rounded-xl shadow-sm transition hover:bg-opacity-95 disabled:opacity-50 flex items-center justify-center outline-none"
          >
            {isLoading ? "Validating security token..." : "Confirm Activation Code"}
          </Button>

          <div className="flex items-center justify-between text-xs text-neutral-500 mt-1">
            <span>Didn't get the email?</span>
            <Button
              type="button"
              disabled={countdown > 0}
              onClick={handleResendOtp}
              className={`flex items-center gap-1 font-bold transition outline-none ${
                countdown > 0 
                  ? 'text-neutral-400 cursor-not-allowed' 
                  : 'text-brand-green hover:underline'
              }`}
            >
              <RefreshCw className={`w-3 h-3 ${countdown > 0 ? '' : 'animate-spin'}`} />
              {countdown > 0 ? `Resend in ${countdown}s` : "Request New Code"}
            </Button>
          </div>
        </div>
        
      </div>
    </Modal>
  );
};