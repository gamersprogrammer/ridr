import React from 'react';
import { MapPin, Navigation } from 'lucide-react';

interface RouteSelectorProps {
  pickup: string;
  destination: string;
  onSelectPickup: () => void;
  onSelectDestination: () => void;
}

export const RouteSelector: React.FC<RouteSelectorProps> = ({
  pickup,
  destination,
  onSelectPickup,
  onSelectDestination,
}) => {
  return (
    <div className="w-full max-w-md bg-[#fafafa] rounded-2xl p-4 shadow-xl border border-neutral-100 mx-auto">
      <div className="flex items-center gap-4 relative">
        
        {/* Vertical timeline connector line (Bolt/inDrive style) */}
        <div className="flex flex-col items-center absolute left-3 top-6 bottom-6 w-0.5 bg-neutral-200">
          <div className="w-2 h-2 rounded-full bg-[#146321] absolute -top-1" />
          <div className="w-2 h-2 rounded-full bg-neutral-400 absolute -bottom-1" />
        </div>

        <div className="flex flex-col w-full gap-3 pl-8">
          {/* Pickup Location Selector */}
          <button
            type="button"
            onClick={onSelectPickup}
            className="flex items-center justify-between w-full p-3 bg-white border border-neutral-200 rounded-xl text-left hover:border-neutral-300 transition duration-150"
          >
            <div className="flex items-center gap-3">
              <Navigation className="w-4 h-4 text-[#146321]" />
              <span className="text-sm font-medium text-neutral-700 truncate">
                {pickup || 'Current Location (e.g., FUTO Bank Road)'}
              </span>
            </div>
          </button>

          {/* Destination Location Selector */}
          <button
            type="button"
            onClick={onSelectDestination}
            className="flex items-center justify-between w-full p-3 bg-white border border-neutral-200 rounded-xl text-left hover:border-neutral-300 transition duration-150"
          >
            <div className="flex items-center gap-3">
              <MapPin className="w-4 h-4 text-neutral-400" />
              <span className="text-sm font-medium text-neutral-400 truncate">
                {destination || 'Where to? (e.g., SEET Head, SOSC)'}
              </span>
            </div>
          </button>
        </div>

      </div>
    </div>
  );
};