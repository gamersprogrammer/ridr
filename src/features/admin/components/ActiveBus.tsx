import React, { memo } from 'react';
import { Bus, Clock, Coins } from 'lucide-react';

interface RegisteredBus {
  id: string;
  name: string;
  departureTime: string;
  availableSeats: number;
  totalSeats: number;
  price: string;
}

interface ActiveFleetRegistryProps {
  buses: RegisteredBus[];
}

export const ActiveBus: React.FC<ActiveFleetRegistryProps> = memo(({ buses }) => {
  return (
    <div className="space-y-3 text-left">
      <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
        Deployed Fleet Registry ({buses.length})
      </h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {buses.map((bus) => {
          const isFull = bus.availableSeats === 0;
          
          return (
            <div 
              key={bus.id} 
              className="bg-card-surface border border-neutral-200 rounded-2xl p-4 flex items-start gap-4 shadow-xs hover:shadow-md transition-all duration-200"
            >
              {/* Dynamic Vehicle Avatar Frame */}
              <div className={`p-3 rounded-xl shrink-0 ${
                isFull ? 'bg-neutral-100 text-neutral-400' : 'bg-brand-green/10 text-brand-green'
              }`}>
                <Bus className="w-5 h-5" />
              </div>

              {/* Vehicle Operational Specs */}
              <div className="space-y-1 min-w-0 flex-1">
                <h4 className="font-bold text-sm text-neutral-900 truncate">
                  {bus.name}
                </h4>
                
                <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-neutral-400" /> {bus.departureTime}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-0.5 text-neutral-800">
                    {bus.price}
                  </span>
                </div>

                {/* Live Capacity Bar Threshold Indicator */}
                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md mt-1 border ${
                  isFull 
                    ? 'bg-neutral-50 text-neutral-400 border-neutral-200' 
                    : 'bg-premium-white text-neutral-600 border-neutral-200'
                }`}>
                  {isFull ? 'All Seats Allocated' : `${bus.availableSeats} / ${bus.totalSeats} seats open`}
                </span>
              </div>
            </div>
          );
        })}

        {buses.length === 0 && (
          <div className="sm:col-span-2 bg-card-surface border border-neutral-200 border-dashed rounded-2xl p-8 text-center text-sm text-neutral-400">
            No active shuttle vehicles deployed on route matrices currently.
          </div>
        )}
      </div>
    </div>
  );
});

ActiveBus.displayName = 'ActiveBus';