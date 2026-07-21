import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, ShieldCheck, Loader2, ArrowLeft, QrCode } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { QrTicketScanner } from './QrTicketScanner'; // The modal scanner component
import { apiFetch } from '@/lib/api';

export const VerifyTicket: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [ticketData, setTicketData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

const fetchTicketContext = async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error("Please log in as an authorized Driver to verify passes.");

      // 🟢 Uses apiFetch: relies on HttpOnly session cookie
      const res = await apiFetch(`/api/rides/verify-ticket/${id}`);

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.detail || "Invalid or expired travel authorization token.");
      }

      const data = await res.json();
      setTicketData(data.ticket);
    } catch (err: any) {
      setError(err.message || "Gate scanner validation failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ticketId) {
      fetchTicketContext(ticketId);
    } else {
      setLoading(false);
    }
  }, [ticketId]);

  return (
    <div className="min-h-screen bg-neutral-50 p-4 flex flex-col items-center justify-center text-left antialiased">
      <div className="w-full max-w-md bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs space-y-6">
        
        {/* Header Branding Row */}
        <div className="flex items-center justify-between border-b pb-3.5">
          <div className="flex items-center gap-2 text-neutral-500 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-[#146321]" />
            <span>GATEWAY CLEARANCE AUDIT</span>
          </div>
          <button
            type="button"
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200/80 text-neutral-800 text-[11px] font-bold rounded-xl transition focus:outline-none"
          >
            <QrCode className="w-3.5 h-3.5 text-[#146321]" />
            <span>Open Camera</span>
          </button>
        </div>

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-neutral-400 font-mono text-[11px] tracking-wider">
            <Loader2 className="w-6 h-6 animate-spin text-[#146321]" />
            <span>RESOLVING TICKET MANIFEST ATOMS...</span>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-100 p-5 rounded-2xl text-center space-y-3">
            <div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center mx-auto">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-rose-900">Clearance Denied</h4>
              <p className="text-xs text-rose-700 mt-1 leading-relaxed">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setIsScannerOpen(true)}
              className="w-full py-2.5 bg-rose-600 text-white rounded-xl font-bold text-xs hover:bg-rose-700 transition"
            >
              Scan New Pass
            </button>
          </div>
        ) : ticketData ? (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Status Visual Medallion */}
            <div className={`p-4 rounded-2xl border text-center ${
              ticketData.status === 'Paid' || ticketData.status === 'Active' || ticketData.status === 'Completed'
                ? 'bg-emerald-50/80 border-emerald-100 text-emerald-900'
                : 'bg-amber-50 border-amber-100 text-amber-900'
            }`}>
              <span className="text-[10px] uppercase font-bold block tracking-widest opacity-60">Verification Status</span>
              <span className="text-base font-black uppercase flex items-center justify-center gap-1.5 mt-1">
                <CheckCircle2 className="w-5 h-5 text-[#146321]" />
                {ticketData.status === 'Paid' ? 'Verified / Paid' : ticketData.status}
              </span>
            </div>

            {/* Breakdown Parameters Block Matrix */}
            <div className="space-y-2.5 bg-neutral-50/80 p-4 border border-neutral-100 rounded-2xl font-sans text-xs">
              <div className="flex justify-between border-b border-neutral-200/60 pb-2">
                <span className="text-neutral-400 font-medium">Passenger Token</span>
                <span className="font-mono font-bold text-neutral-800">{ticketData.ticketId || ticketData.id}</span>
              </div>
              <div className="flex justify-between border-b border-neutral-200/60 py-2">
                <span className="text-neutral-400 font-medium">Assigned Shuttle</span>
                <span className="font-bold text-neutral-900">{ticketData.busName || 'Campus Shuttle'}</span>
              </div>
              <div className="flex justify-between border-b border-neutral-200/60 py-2">
                <span className="text-neutral-400 font-medium">Allocated Position</span>
                <span className="font-mono font-black text-neutral-900 bg-white px-2 py-0.5 rounded border border-neutral-200">
                  SEAT {ticketData.seat?.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-neutral-400 font-medium">Transaction Fare</span>
                <span className="font-black text-[#146321] text-sm">{ticketData.fare || '₦1200'}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="w-full bg-neutral-100 text-neutral-700 font-bold text-xs py-3 rounded-xl hover:bg-neutral-200 transition flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Console</span>
              </button>
              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="w-full bg-[#146321] text-white font-bold text-xs py-3 rounded-xl transition shadow-xs hover:bg-[#0f4d1a] flex items-center justify-center gap-1.5"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Next Scan</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="py-8 text-center space-y-3">
            <p className="text-xs text-neutral-400 font-medium">No ticket signature loaded.</p>
            <button
              type="button"
              onClick={() => setIsScannerOpen(true)}
              className="px-4 py-2 bg-[#146321] text-white font-bold text-xs rounded-xl"
            >
              Launch QR Scanner
            </button>
          </div>
        )}
      </div>

      {/* 🟢 In-App Camera Scanner Modal */}
      <QrTicketScanner 
        isOpen={isScannerOpen} 
        onClose={() => setIsScannerOpen(false)} 
      />
    </div>
  );
};