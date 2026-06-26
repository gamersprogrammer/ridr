import React, { memo } from 'react';
import { Navigation, QrCode } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface ActiveTicket {
  ticketId: string;
  busName: string;
  route: string;
  seat: string;
  time: string;
  driverPhone: string;
}

interface ActiveTicketTokenProps {
  ticket: ActiveTicket | null;
}

export const ActiveTicketToken: React.FC<ActiveTicketTokenProps> = memo(({ ticket }) => {
  return (
    <div className="space-y-3 text-left w-full">
      {/* <h3 className="text-xs font-bold  tracking-wider text-neutral-400">Current Boarding Authorization Token</h3> */}
      {ticket ? (
        <div className="bg-card-surface border border-neutral-200 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-8 p-6 space-y-6 flex flex-col justify-between">
            <div>
             <Badge variant="neutral">{ticket.ticketId}</Badge>
              {/* <span className="text-[10px] font-mono font-bold tracking-widest text-brand-green bg-brand-green/5 border border-brand-green/20 px-2 py-0.5 rounded"> */}
                
              {/* </span> */}
              <h3 className="text-lg font-medium text-black mt-2">{ticket.busName}</h3>
              <p className="text-xs text-neutral-600 font-base mt-0.5 flex items-center gap-1">
                <Navigation className="w-3 h-3 text-neutral-500 shrink-0" /> {ticket.route}
              </p>
            </div>
            <div className="pt-4 border-t border-neutral-100 flex gap-6 text-xs font-semibold text-neutral-600">
              <div>
                <span className="text-neutral-400 block text-[9px]  font-base tracking-wider">Estimated Departure</span>
                <span>{ticket.time}</span>
              </div>
              <div>
                <span className="text-neutral-400 block text-[9px] font-base tracking-wider">Captain Hotline</span>
                <span>{ticket.driverPhone}</span>
              </div>
            </div>
          </div>
          <div className="md:col-span-4 bg-neutral-50/50 border-t md:border-t-0 md:border-l border-neutral-200 p-6 flex flex-col items-center justify-center space-y-3 shrink-0">
            <div className="bg-card-surface p-3.5 border border-neutral-100 rounded-xl">
              <QrCode className="w-20 h-20 text-neutral-800 stroke-[1.5]" />
            </div>
            <p className="text-[10px] text-neutral-500 font-medium tracking-widest">Scan at Terminal Gate</p>
          </div>
        </div>
      ) : (
        <div className="bg-card-surface border border-neutral-200 border-dashed rounded-2xl p-10 text-center text-sm text-neutral-400">
          No active boarding tokens found. Reserve a seat tracking slot to initialize vectors.
        </div>
      )}
    </div>
  );
});

ActiveTicketToken.displayName = 'ActiveTicketToken';