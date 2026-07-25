import React, { useState } from 'react';
import { Wallet, Building2, Copy, Check, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface BankOption {
  id: string;
  name: string;
  code: string;
  popular?: boolean;
}

// Popular Nigerian banks & fintech options relevant for campus/student top-ups
const POPULAR_BANKS: BankOption[] = [
  { id: 'opay', name: 'OPay', code: '999992', popular: true },
  { id: 'moniepoint', name: 'Moniepoint MFB', code: '50515', popular: true },
  { id: 'palmpay', name: 'PalmPay', code: '999991', popular: true },
  { id: 'kuda', name: 'Kuda Bank', code: '50211', popular: true },
  { id: 'gtbank', name: 'Guaranty Trust Bank (GTB)', code: '058' },
  { id: 'zenith', name: 'Zenith Bank', code: '057' },
  { id: 'access', name: 'Access Bank', code: '044' },
  { id: 'uba', name: 'United Bank for Africa (UBA)', code: '033' },
];

interface WalletTopUpProps {
  virtualAccountNumber?: string;
  virtualAccountBank?: string;
  accountName?: string;
  onRefreshBalance?: () => void;
}

export const WalletTopUp: React.FC<WalletTopUpProps> = ({
  virtualAccountNumber = "9012345678",
  virtualAccountBank = "Moniepoint MFB",
  accountName = "ridR Wallet - Student Pass",
  onRefreshBalance,
}) => {
  const [selectedBank, setSelectedBank] = useState<string>('opay');
  const [copied, setCopied] = useState(false);

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(virtualAccountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-card-surface border border-neutral-200 rounded-2xl p-5 text-left space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
        <div className="flex items-center gap-2">
          <Wallet className="w-4 h-4 text-neutral-500" />
          <h3 className="font-medium text-sm text-black tracking-tight">Direct Bank Transfer Top-Up</h3>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-neutral-500 px-2 py-0.5 rounded-full">
          <ShieldCheck className="w-3 h-3 text-neutral-500 " /> Instant
        </span>
      </div>

      <p className="text-xs text-neutral-500 leading-relaxed font-normal">
        Transfer directly from your banking app to your dedicated campus wallet account below. Funds reflect instantly.
      </p>

      {/* Dedicated Bank Account Details Box */}
      <div className="bg-neutral-50 border border-neutral-200/80 rounded-xl p-3.5 space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-[10px] font-medium tracking-wide text-neutral-500 block">
              Bank Name
            </span>
            <p className="text-xs font-bold text-neutral-800">{virtualAccountBank}</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-medium tracking-wide text-neutral-500 block">
              Account Name
            </span>
            <p className="text-xs font-bold text-neutral-800 truncate max-w-[150px]">{accountName}</p>
          </div>
        </div>

        <div className="pt-2 border-t border-neutral-200/60 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-medium   tracking-wide text-neutral-500 block">
              Account Number
            </span>
            <p className="text-lg font-mono font-bold tracking-wider text-neutral-900">
              {virtualAccountNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyAccount}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-medium transition active:scale-95"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy
              </>
            )}
          </button>
        </div>
      </div>

      {/* Select Bank Shortcuts */}
      <div className="space-y-2 pt-1">
        <label className="text-xs font-medium text-black block">
          Select Your Bank
        </label>
        <div className="grid grid-cols-2 gap-2">
          {POPULAR_BANKS.map((bank) => (
            <button
              key={bank.id}
              type="button"
              onClick={() => setSelectedBank(bank.id)}
              className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                selectedBank === bank.id
                  ? 'border-brand-green bg-brand-green/10 text-black'
                  : 'border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-600'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Building2 className={`w-3.5 h-3.5 shrink-0 ${selectedBank === bank.id ? 'text-brand-green' : 'text-neutral-400'}`} />
                <span className="text-xs font-medium truncate">{bank.name}</span>
              </div>
              {bank.popular && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 bg-neutral-100 text-neutral-500 rounded shrink-0">
                  Fast
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Confirm Action Button */}
      {onRefreshBalance && (
        <Button
          type="button"
          onClick={onRefreshBalance}
          className="!w-full !bg-brand-green !text-premium-white !rounded-xl text-xs font-bold py-3 flex items-center justify-center gap-1.5"
        >
          I've Completed the Transfer <ArrowRight className="w-3.5 h-3.5" />
        </Button>
      )}
    </div>
  );
};