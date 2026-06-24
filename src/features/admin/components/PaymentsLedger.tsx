import React, { memo } from 'react';
import { User, Phone, CheckCircle2, HelpCircle } from 'lucide-react';

interface ManifestItem {
  id: string;
  name: string;
  phone: string;
  bus: string;
  seat: string;
  status: string;
  amount: string;
}

interface PaymentLedgerProps {
  ledger: ManifestItem[];
  onToggleStatus: (id: string) => void;
}

export const PaymentLedger: React.FC<PaymentLedgerProps> = memo(({ ledger, onToggleStatus }) => {
  return (
    <div className="space-y-3 text-left">
      <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
        Live Manifest Log & Validation Ledger
      </h3>
      
      <div className="bg-card-surface border border-neutral-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-400 uppercase tracking-wider select-none">
                <th className="py-4 px-6 text-left">Passenger Identity Map</th>
                <th className="py-4 px-6 text-left">Target Vehicle Profile</th>
                <th className="py-4 px-6 text-center">Seat Slot</th>
                <th className="py-4 px-6 text-right">Fare Deduction</th>
                <th className="py-4 px-6 text-center">Accounting Flag</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-neutral-100 font-semibold text-neutral-700">
              {ledger.map((row) => {
                const isPaid = row.status === 'Paid';
                
                return (
                  <tr key={row.id} className="hover:bg-premium-white/50 transition-colors duration-150">
                    {/* Passenger Profile Metadata Column */}
                    <td className="py-4 px-6">
                      <div className="flex flex-col min-w-[150px]">
                        <span className="font-bold text-neutral-900 flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
                          {row.name}
                        </span>
                        <span className="text-[10px] text-neutral-400 font-mono mt-0.5 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-neutral-400 shrink-0" />
                          {row.phone}
                        </span>
                      </div>
                    </td>
                    
                    {/* Assigned Vehicle Deployment Tag */}
                    <td className="py-4 px-6">
                      <span className="bg-neutral-100 text-neutral-800 py-1 px-2.5 rounded-md font-bold text-[10px] inline-block max-w-[180px] truncate">
                        {row.bus}
                      </span>
                    </td>
                    
                    {/* Allocated Grid Coordinate Slot */}
                    <td className="py-4 px-6 text-center font-mono font-black text-brand-green text-sm">
                      {row.seat.toUpperCase()}
                    </td>
                    
                    {/* Transaction Amount Value */}
                    <td className="py-4 px-6 text-right font-black text-neutral-900 text-sm">
                      {row.amount}
                    </td>
                    
                    {/* Actionable Interactive State Flag Toggle */}
                    <td className="py-4 px-6 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(row.id)}
                        className={`text-[10px] font-black px-3 py-1.5 rounded-lg border transition-all select-none outline-none flex items-center gap-1.5 mx-auto focus:ring-2 focus:ring-offset-2 ${
                          isPaid 
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 focus:ring-emerald-500' 
                            : 'bg-amber-50 text-amber-800 border-amber-200 animate-pulse focus:ring-amber-500'
                        }`}
                        aria-label={`Toggle verification flag status for transaction reference ${row.id}`}
                      >
                        {isPaid ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                        ) : (
                          <HelpCircle className="w-3 h-3 text-amber-600 shrink-0" />
                        )}
                        <span>{row.status}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}

              {ledger.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-neutral-400 font-medium">
                    No active passenger manifestations logged in current batch pipelines.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});

PaymentLedger.displayName = 'PaymentLedger';