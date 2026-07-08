import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, Loader2, Ticket, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';

interface VerificationResult {
  success: boolean;
  status: 'verified' | 'processing';
  confirmation?: string;
  signature?: string;
  convertedLocalCurrency?: number;
  detail?: string;
}

interface SolanaTicketVerifierProps {
  driverId?: string; // Prop option introduced safely 
  expectedAmountLamports?: number;
}

export const SolanaTicketVerifier: React.FC<SolanaTicketVerifierProps> = ({
  driverId = "demo_driver_id_placeholder", // Fallback parameter prevents 422 structure crashes
  expectedAmountLamports = 100000000,
}) => {
  const [txSignature, setTxSignature] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const SOLANA_SIG_REGEX = /^[1-9A-HJ-NP-Za-km-z]{87,88}$/;

  const verifyPayment = useCallback(async (signatureToVerify: string) => {
    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch('/api/payment/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionSignature: signatureToVerify.trim(),
          expectedAmountLamports: Number(expectedAmountLamports),
          driverId: String(driverId), // Sent explicitly to satisfy the Pydantic parser model
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = "On-chain verification protocol rejected.";
        try {
          const parsedError = JSON.parse(errorText);
          errorMessage = parsedError.detail || errorMessage;
        } catch {
          errorMessage = errorText || `Server error status code: ${response.status}`;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error("Web3 Verification Fault:", err);
      setError(err.message || "Failed to communicate with the ledger validator node.");
    } finally {
      setIsLoading(false);
    }
  }, [expectedAmountLamports, driverId]);

  // ==========================================================
  // ⚡ AUTOMATED BREAK-LOOP LIFECYCLE CONTROLLER
  // ==========================================================
  useEffect(() => {
    const cleanSig = txSignature.trim();

    // 🛡️ THE CRITICAL GUARD: Only dispatch if string format fits AND we aren't currently processing or completed
    if (SOLANA_SIG_REGEX.test(cleanSig)) {
      if (!isLoading && !result && !error) {
        verifyPayment(cleanSig);
      }
    } else {
      // Clean up messages instantly when user clears out characters manually
      if (cleanSig.length === 0) {
        setResult(null);
        setError(null);
      }
    }
  }, [txSignature, isLoading, result, error, verifyPayment]);

  const handleSubmitFallback = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSig = txSignature.trim();
    if (SOLANA_SIG_REGEX.test(cleanSig)) {
      verifyPayment(cleanSig);
    } else {
      setError("Please check your input signature base58 architecture rules formatting.");
    }
  };

  return (
    <div className="bg-premium-white border border-neutral-200 rounded-2xl p-6 shadow-xs max-w-xl text-left font-sans mx-auto mt-6">
      <div className="flex items-center justify-between mb-4 select-none">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shadow-2xs">
            <Ticket className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-neutral-800 tracking-tight">On-Chain Ticket Token</h3>
            <p className="text-[11px] text-neutral-500 font-medium">Auto-verifying boarding vouchers via Solana Devnet RPC</p>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wider uppercase">
          <Sparkles className="w-2.5 h-2.5 text-emerald-500 animate-pulse" />
          <span>Auto-Detect</span>
        </div>
      </div>

      <form onSubmit={handleSubmitFallback} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 flex justify-between">
            <span>Transaction Signature Hash</span>
            <span className="text-neutral-400 font-mono text-[10px]">
              {txSignature.trim().length}/88 chars
            </span>
          </label>
          <input
            type="text"
            value={txSignature}
            onChange={(e) => setTxSignature(e.target.value)}
            placeholder="Paste your completed Phantom transfer transaction signature hash..."
            className="w-full bg-[#f9fafb] border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-neutral-800 outline-none transition focus:border-indigo-500 focus:bg-premium-white disabled:opacity-60"
            disabled={isLoading || result?.status === 'verified'}
          />
        </div>

        <button
          type="submit"
          disabled={!SOLANA_SIG_REGEX.test(txSignature.trim()) || isLoading || result?.status === 'verified'}
          className="w-full flex items-center justify-center gap-2 bg-neutral-900 text-white text-xs font-bold py-2.5 rounded-xl hover:bg-neutral-800 transition disabled:opacity-40"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Checking Solana Ledger Blocks...</span>
            </>
          ) : result?.status === 'verified' ? (
            <span>Voucher Settlement Clear</span>
          ) : (
            <span>Verify Voucher Status</span>
          )}
        </button>
      </form>

      {result && result.status === 'verified' && (
        <div className="mt-5 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <div className="text-xs text-emerald-900 space-y-1 w-full">
              <span className="font-bold uppercase tracking-wider text-[10px] text-emerald-700 block">Voucher Payment Cleared</span>
              <p>On-chain settlement status confirmed. Vault transaction verified successfully.</p>
              {result.convertedLocalCurrency && (
                <div className="mt-2 bg-emerald-600/10 border border-emerald-200/30 rounded-lg px-3 py-2 font-medium flex justify-between items-center text-emerald-800">
                  <span>Driver Account Credited:</span>
                  <span className="font-bold text-sm">₦{result.convertedLocalCurrency.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-5 bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
            <div className="text-xs text-red-900">
              <span className="font-bold uppercase tracking-wider text-[10px] text-red-700 block">Verification Failed</span>
              <p>{error}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};