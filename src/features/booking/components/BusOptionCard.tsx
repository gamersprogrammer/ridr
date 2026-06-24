import React, { memo } from 'react';
import { Users, Clock } from 'lucide-react';

export interface BusVehicle {
  id: string;
  name: string;
  eta: string;
  departureTime: string;
  availableSeats: number;
  totalSeats: number;
  price: string;
}

interface BusOptionCardProps {
  bus: BusVehicle;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export const BusOptionCard: React.FC<BusOptionCardProps> = memo(({ bus, isSelected, onSelect }) => {
  const isUrgent = bus.availableSeats <= 2;
  const isSoldOut = bus.availableSeats === 0;

  return (
    <button
      type="button"
      disabled={isSoldOut}
      onClick={() => onSelect(bus.id)}
      className={`
        w-full h-full p-5 bg-premium-white border rounded-2xl flex flex-col justify-between 
        text-left transition-all duration-200 outline-none group select-none gap-4
        
        ${isSoldOut ? 'opacity-50 bg-neutral-50 cursor-not-allowed border-neutral-200' : 'cursor-pointer'}
        ${isSelected 
          ? 'border-brand-green ring-brand-green ring-offset-2 ring-offset-premium-white shadow-md shadow-brand-green/5' 
          : 'border-neutral-200 hover:border-neutral-300 hover:shadow-xs'
        }
        
        focus-visible:ring-2 focus-visible:ring-brand-green focus-visible:ring-offset-2
      `}
    >
      {/* Header Info */}
      <div className="flex items-center justify-between w-full gap-4">
        <div className="flex items-center flex-grow gap-3 min-w-0">
          <div className={`p-3 rounded-xl transition-colors shrink-0 ${
            isSelected ? 'bg-brand-green text-premium-white' : 'bg-neutral-100 text-neutral-600 group-hover:bg-neutral-200'
          }`}>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>
          <h4 className="font-bold text-neutral-900 text-sm tracking-tight truncate">{bus.name}</h4>
        </div>
        <span className="text-xs font-mono font-semibold text-neutral-400 shrink-0">{bus.id.toUpperCase()}</span>
      </div>

      {/* Map Route Placeholder */}
      <div className="w-full py-6 bg-neutral-50 border border-neutral-200/60 rounded-xl text-center text-neutral-500 font-semibold text-xs">
        Route via Live Dispatch API
      </div>

      {/* Bottom Metadata Panel */}
      <div className="w-full pt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium border-t border-neutral-100">
        <span className="flex items-center gap-1 font-bold text-brand-green shrink-0">
          <Clock className="w-3.5 h-3.5 stroke-[2.5]" /> {isSoldOut ? 'Departed' : `${bus.eta} ETA`}
        </span>
        <span className="text-neutral-500">Leaves {bus.departureTime}</span>
        
        <span className={`inline-flex items-center gap-1 text-[10px] px-2.5 py-0.5 rounded-full font-bold border ml-auto shrink-0 ${
          isUrgent && !isSoldOut ? 'bg-amber-50 text-amber-800 border-amber-200 animate-pulse' : 'bg-emerald-50 text-emerald-800 border-emerald-200'
        }`}>
          <Users className="w-3 h-3" /> {isSoldOut ? 'Full' : `${bus.availableSeats}/${bus.totalSeats} open`}
        </span>
      </div>
    </button>
  );
});

BusOptionCard.displayName = 'BusOptionCard';