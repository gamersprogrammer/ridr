import React, { useState } from 'react';
import { Wallet } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface WalletTopUpProps {
  onApplyVoucher: (pin: string) => Promise<void> | void;
}

export const WalletTopUp: React.FC<WalletTopUpProps> = ({ onApplyVoucher }) => {
  const [pin, setPin] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) return;
    setIsSubmitting(true);
    await onApplyVoucher(pin);
    setPin('');
    setIsSubmitting(false);
  };

  return (
    <div className="bg-card-surface border border-neutral-200 rounded-2xl p-5 text-left space-y-4 shadow-xs">
      <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
        <Wallet className="w-4 h-4 text-brand-green" />
        <h3 className="font-bold text-sm text-neutral-900 tracking-tight">Express Wallet Top-Up</h3>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <p className="text-xs text-neutral-500 leading-relaxed font-medium">
          Recharge your digital campus pass instantly using an allocated voucher verification code.
        </p>
        <Input 
          label="Recharge Voucher PIN" 
          placeholder="Enter 16-digit voucher pin..." 
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          className="!py-2.5" 
        />
        <Button 
          type="submit"
          isLoading={isSubmitting}
          className="!w-full !bg-brand-green !text-premium-white !rounded-xl text-xs font-bold py-3"
        >
          Apply Recharge Balance
        </Button>
      </form>
    </div>
  );
};