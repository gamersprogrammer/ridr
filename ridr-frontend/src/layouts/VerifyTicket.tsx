import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, ShieldCheck, Loader2, ArrowLeft } from 'lucide-react';
import { auth } from '@/lib/firebase';

export const VerifyTicket: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [ticketData, setTicketData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTicketContext = async () => {
      try {
        const token = await auth.currentUser?.getIdToken();
        if (!token) throw new Error("Please log in as a Driver to verify passes.");

        const res = await fetch(`/api/rides/verify-ticket/${ticketId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!res.ok) throw new Error("Invalid or expired travel authorization token.");
        const data = await res.json();
        setTicketData(data.ticket);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (ticketId) fetchTicketContext();
  }, [ticketId]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-50 gap-2 font-mono text-xs">
      <Loader2 className="w-6 h-6 animate-spin text-[#146321]" />
      <span>RESOLVING TICKET MANIFEST ATOMS...</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-50 p-4 flex flex-col items-center justify-center text-left">
      <div className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm space-y-6">
        
        {/* Header Branding Row */}
        <div className="flex items-center gap-2 text-neutral-400 text-xs font-bold border-b pb-3">
          <ShieldCheck className="w-4 h-4 text-[#146321]" />
          <span>GATE GATEWAY CLEARANCE AUDIT</span>
        </div>

        {error ? (
          <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl text-center space-y-2 text-rose-800">
            <AlertTriangle className="w-5 h-5 mx-auto text-rose-600" />
            <h4 className="font-bold text-sm">Clearance Denied</h4>
            <p className="text-[11px] font-medium leading-relaxed">{error}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Status Visual Medallion */}
            <div className={`p-4 rounded-xl border text-center ${
              ticketData.status === 'Paid' || ticketData.status === 'Active'
                ? 'bg-emerald-50/60 border-emerald-100 text-emerald-900'
                : 'bg-amber-50 border-amber-100 text-amber-900'
            }`}>
              <span className="text-[10px] uppercase font-black block tracking-widest opacity-60">Payment Verification Status</span>
              <span className="text-lg font-black uppercase flex items-center justify-center gap-1.5 mt-1">
                <CheckCircle2 className="w-5 h-5 text-[#146321]" />
                {ticketData.status === 'Paid' ? 'Verified / Paid' : ticketData.status}
              </span>
            </div>

            {/* Breakdown Parameters Block Matrix */}
            <div className="space-y-2 bg-neutral-50/50 p-4 border rounded-xl font-sans text-xs">
              <div className="flex justify-between border-b pb-2"><span className="text-neutral-400 font-medium">Passenger Token</span><span className="font-mono font-bold text-black">{ticketData.ticketId || ticketData.id}</span></div>
              <div className="flex justify-between border-b py-2"><span className="text-neutral-400 font-medium">Assigned Shuttle</span><span className="font-bold text-neutral-900">{ticketData.busName}</span></div>
              <div className="flex justify-between border-b py-2"><span className="text-neutral-400 font-medium">Allocated Position</span><span className="font-mono font-bold text-neutral-900">SEAT - {ticketData.seat}</span></div>
              <div className="flex justify-between pt-2"><span className="text-neutral-400 font-medium">Transaction Fare</span><span className="font-mono font-black text-[#146321]">{ticketData.fare}</span></div>
            </div>

            {/* In-App Action Control Button */}
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="w-full bg-[#146321] text-white font-bold text-xs py-3 rounded-xl transition shadow-xs hover:bg-opacity-95 flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Driver Console</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};