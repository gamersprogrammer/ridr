import React, { memo } from 'react';
import { Navigation } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { QRCodeSVG } from 'qrcode.react';

interface ActiveTicket {
  id?: string;
  ticketId?: string;
  busName: string;
  route: string;
  seat: string;
  time?: string;
  departureTime?: string;
  driverPhone: string;
}

interface ActiveTicketTokenProps {
  ticket: ActiveTicket | null;
}

export const ActiveTicketToken: React.FC<ActiveTicketTokenProps> = memo(({ ticket }) => {
  // 🟢 THE FIX: Safely guard the template string with optional chaining (?.) so it won't crash if ticket is null
  const deploymentDomain = typeof window !== 'undefined' ? window.location.origin : ''; 
  const targetId = ticket?.id || ticket?.ticketId || 'unknown';
  const verificationUrl = `${deploymentDomain}/verify-ticket/${targetId}`;
  
  return (
    <div className="space-y-3 text-left w-full">
      {ticket ? (
        <div className="bg-card-surface border border-neutral-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 bg-white shadow-soft">
          <div className="md:col-span-8 p-6 space-y-6 flex flex-col justify-between">
            <div>
              <Badge variant="neutral">
                {ticket.ticketId || ticket.id || "FUTO-BOARDING-TOKEN"}
              </Badge>
              
              <h3 className="text-lg font-medium text-black mt-2">{ticket.busName}</h3>
              
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <p className="text-xs text-neutral-600 font-base flex items-center gap-1">
                  <Navigation className="w-3 h-3 text-neutral-500 shrink-0" /> {ticket.route}
                </p>
                <span className="text-[10px] font-black font-mono px-2 py-0.5 bg-neutral-100 border rounded-md text-neutral-700">
                  Seat {ticket.seat || "??"}
                </span>
              </div>
            </div>
            
            <div className="pt-4 border-t border-neutral-100 flex gap-6 text-xs font-semibold text-neutral-600">
              <div>
                <span className="text-neutral-400 block text-[9px] font-base tracking-wider">Estimated Departure</span>
                <span>{ticket.time || ticket.departureTime || "--:--"}</span>
              </div>
              <div>
                <span className="text-neutral-400 block text-[9px] font-base tracking-wider">Captain Hotline</span>
                <span>{ticket.driverPhone || "+234 803 111 2222"}</span>
              </div>
            </div>
          </div>
          
          <div className="md:col-span-4 bg-neutral-50/50 border-t md:border-t-0 md:border-l border-neutral-200 p-6 flex flex-col items-center justify-center space-y-3 shrink-0">
            <div className="bg-card-surface p-3.5 border border-neutral-100 rounded-xl bg-white shadow-2xs">
              <QRCodeSVG 
                value={verificationUrl}
                size={120}
                level="H" 
                includeMargin={false}
              />
            </div>
            <p className="text-[10px] text-neutral-500 font-medium tracking-widest uppercase">Scan at Terminal Gate</p>
          </div>
        </div>
      ) : (
        <div className="bg-card-surface border border-neutral-200 border-dashed rounded-2xl p-10 text-center text-sm text-neutral-400 bg-white">
          No active boarding tokens found. Reserve a seat tracking slot to initialize vectors.
        </div>
      )}
    </div>
  );
});

ActiveTicketToken.displayName = 'ActiveTicketToken';