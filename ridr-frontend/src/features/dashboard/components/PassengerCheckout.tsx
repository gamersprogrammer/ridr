import React, { useState } from 'react';
import { Connection, PublicKey, Transaction, SystemProgram } from '@solana/web3.js';
import { Wallet, Loader2, CheckCircle2, AlertCircle, ArrowUpRight } from 'lucide-react';

interface PassengerCheckoutProps {
  driverId: string;
  fareSol: number;
  vaultWalletAddress: string;
  onPaymentSuccess?: (nairaCredited: number) => void;
}

export const PassengerCheckout: React.FC<PassengerCheckoutProps> = ({
  driverId,
  fareSol,
  vaultWalletAddress,
  onPaymentSuccess,
}) => {
  const [paymentState, setPaymentState] = useState<'idle' | 'signing' | 'verifying' | 'success'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [creditedAmount, setCreditedAmount] = useState<number | null>(null);

  const executeCheckoutPipeline = async () => {
    setPaymentState('signing');
    setErrorMessage(null);

    try {
      // 1. Detect Injected Window Provider
      const provider = (window as any).solana;
      if (!provider?.isPhantom) {
        throw new Error("Phantom extension not detected. Please install your provider wallet.");
      }

      // 2. Establish Network Connection & Handshakes
      await provider.connect();
      const passengerPubKey = provider.publicKey;
      
      const connection = new Connection("https://api.devnet.solana.com", "confirmed");
      const vaultPubKey = new PublicKey(vaultWalletAddress);
      const lamports = Math.round(fareSol * 1_000_000_000);

      // 3. Assemble Cryptographic Core Transaction Instruction
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: passengerPubKey,
          toPubkey: vaultPubKey,
          lamports: lamports,
        })
      );

      transaction.feePayer = passengerPubKey;
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;

      // 4. Request Signature & Broadcast via Passenger Phantom Module
      const { signature } = await provider.signAndSendTransaction(transaction);
      
      // 5. Instantly Handoff to FastAPI Backend Verification Node
      setPaymentState('verifying');
      const response = await fetch('/api/payment/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionSignature: signature,
          expectedAmountLamports: lamports,
          driverId: driverId
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "On-chain transaction verification protocol rejected.");
      }

      const result = await response.json();
      setCreditedAmount(result.convertedLocalCurrency);
      setPaymentState('success');

      if (onPaymentSuccess) {
        onPaymentSuccess(result.convertedLocalCurrency);
      }

    } catch (err: any) {
      console.error("DApp Transaction Error Layer:", err);
      setErrorMessage(err.message || "Ledger settlement pipeline runtime failure.");
      setPaymentState('idle');
    }
  };

  return (
    <div className="bg-premium-white border border-neutral-200 rounded-2xl p-6 shadow-xs max-w-md w-full text-left font-sans">
      <div className="flex items-center gap-3 mb-5 select-none">
        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
          <Wallet className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-sm text-neutral-800 tracking-tight">On-Chain Boarding Pass</h3>
          <p className="text-[11px] text-neutral-500 font-medium">ridR Dynamic Campus Smart Settlement</p>
        </div>
      </div>

      {paymentState !== 'success' ? (
        <div className="space-y-4">
          <div className="bg-[#f9fafb] border border-neutral-200 rounded-xl p-4 flex justify-between items-center">
            <div>
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">Trip Estimation Price</span>
              <span className="text-2xl font-black text-neutral-800 tracking-tight">{fareSol} SOL</span>
            </div>
            <ArrowUpRight className="w-5 h-5 text-neutral-400" />
          </div>

          <button
            onClick={executeCheckoutPipeline}
            disabled={paymentState !== 'idle'}
            className="w-full flex items-center justify-center gap-2 bg-neutral-900 text-premium-white text-xs font-bold py-3 rounded-xl hover:bg-neutral-800 transition disabled:opacity-50 select-none shadow-2xs"
          >
            {paymentState === 'signing' && (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Sign Voucher in Phantom...</span>
              </>
            )}
            {paymentState === 'verifying' && (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Backend Processing Ledger Settlement...</span>
              </>
            )}
            {paymentState === 'idle' && <span>Authorize Booking Ticket</span>}
          </button>
        </div>
      ) : (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center space-y-3 animate-in fade-in zoom-in-95 duration-150">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
          <div className="space-y-1">
            <h4 className="font-bold text-xs text-emerald-900 uppercase tracking-wider">Settlement Secure</h4>
            <p className="text-xs text-emerald-800">Your boarding pass seat allocation has been unlocked dynamically.</p>
          </div>
          {creditedAmount && (
            <p className="text-sm font-black text-emerald-900 border-t border-emerald-200/50 pt-2 font-mono">
              ₦{creditedAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} Sent to Driver
            </p>
          )}
        </div>
      )}

      {errorMessage && (
        <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2 text-xs text-red-900 animate-in fade-in duration-100">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <p>{errorMessage}</p>
        </div>
      )}
    </div>
  );
};