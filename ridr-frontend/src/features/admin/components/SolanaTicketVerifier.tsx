import React, { useState } from 'react';
import { ShieldCheck, Loader2, Ticket, AlertCircle, RefreshCw } from 'lucide-react';

interface VerificationResult {
  success: boolean;
  status: 'verified' | 'processing';
  confirmation?: string;
  signature?: string;
  detail?: string;
}

export const SolanaTicketVerifier: React.FC = () => {
  const [txSignature, setTxSignature] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

    const handleVerifyPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txSignature.trim()) return;

    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch('/api/payment/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transactionSignature: txSignature.trim(),
          expectedAmountLamports: 100000000,
        }),
      });

      // 🟢 DEFENSIVE GUARD: If the server crashed, read it as raw text instead of forcing JSON
      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = "On-chain verification protocol rejected.";
        
        try {
          // If the error message is valid JSON, extract the detail property
          const parsedError = JSON.parse(errorText);
          errorMessage = parsedError.detail || errorMessage;
        } catch {
          // If it's raw text (like "Internal Server Error"), use the string directly
          errorMessage = errorText || `Server returned status code ${response.status}`;
        }
        
        throw new Error(errorMessage);
      }

      // If response is 200 OK, it's safe to parse as JSON
      const data = await response.json();
      setResult(data);

    } catch (err: any) {
      console.error("Web3 Verification Fault:", err);
      setError(err.message || "Failed to communicate with the ledger validator node.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-premium-white border border-neutral-200 rounded-2xl p-6 shadow-xs max-w-xl text-left font-sans">
      <div className="flex items-center gap-3 mb-4 select-none">
        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shadow-2xs">
          <Ticket className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-sm text-neutral-800 tracking-tight">On-Chain Ticket Validator</h3>
          <p className="text-[11px] text-neutral-500 font-medium">Verify ridR boarding vouchers directly via Solana Devnet RPC</p>
        </div>
      </div>

      <form onSubmit={handleVerifyPayment} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            Transaction Signature (Base58 Hash)
          </label>
          <input
            type="text"
            value={txSignature}
            onChange={(e) => setTxSignature(e.target.value)}
            placeholder="Paste devnet signature hash..."
            className="w-full bg-[#f9fafb] border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-neutral-800 outline-none transition focus:border-indigo-500 focus:bg-premium-white"
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={!txSignature.trim() || isLoading}
          className="w-full flex items-center justify-center gap-2 bg-neutral-900 text-premium-white text-xs font-bold py-2.5 rounded-xl hover:bg-neutral-800 transition disabled:opacity-40 select-none"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Querying Solana Ledger Clusters...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>Verify Voucher Settlement</span>
            </>
          )}
        </button>
      </form>

      {/* 🟢 SUCCESS RENDERING MODULE (VERIFIED STATUS) */}
      {result && result.status === 'verified' && (
        <div className="mt-5 bg-emerald-50 border border-emerald-200 rounded-xl p-4 animate-in fade-in duration-150">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <div className="text-xs text-emerald-900 space-y-1">
              <span className="font-bold uppercase tracking-wider text-[10px] text-emerald-700 block">Voucher Payment Cleared</span>
              <p>The transaction signature was successfully verified on-chain. Boarding seat allocation unlocked.</p>
              <div className="pt-1.5 font-mono text-[10px] opacity-70 space-y-0.5">
                <div>Finality Status: {result.confirmation}</div>
                <div className="truncate max-w-[400px]">Sig: {result.signature}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🟡 PROCESSING RENDERING MODULE (PENDING PROPAGATION) */}
      {result && result.status === 'processing' && (
        <div className="mt-5 bg-amber-50 border border-amber-200 rounded-xl p-4 animate-in fade-in duration-150">
          <div className="flex items-start gap-2.5">
            <RefreshCw className="w-4 h-4 text-amber-600 mt-0.5 shrink-0 animate-spin" />
            <div className="text-xs text-amber-900 space-y-1">
              <span className="font-bold uppercase tracking-wider text-[10px] text-amber-700 block">Transaction Propagating</span>
              <p>{result.detail}</p>
            </div>
          </div>
        </div>
      )}

      {/* ❌ ERROR REJECTION RENDERING MODULE */}
      {error && (
        <div className="mt-5 bg-red-50 border border-red-200 rounded-xl p-4 animate-in fade-in duration-150">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
            <div className="text-xs text-red-900 space-y-0.5">
              <span className="font-bold uppercase tracking-wider text-[10px] text-red-700 block">Verification Rejected</span>
              <p>{error}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};