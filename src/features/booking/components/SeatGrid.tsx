import React from 'react';

export type SeatStatus = 'available' | 'occupied' | 'selected';

export interface CampusSeat {
  id: string; // bs1, bs2 ... bs8
  status: SeatStatus;
}

interface SeatGridProps {
  seats: CampusSeat[];
  selectedSeatId: string | null;
  onSeatSelect: (id: string) => void;
}

export const SeatGrid: React.FC<SeatGridProps> = ({ seats, selectedSeatId, onSeatSelect }) => {
  return (
    <div className="w-full bg-futo-card border border-neutral-200 rounded-3xl p-6 text-center shadow-sm">
      <div className="mb-5">
        <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 bg-neutral-100 px-3 py-1 rounded-full">
          Front / Windscreen Side
        </span>
      </div>

      {/* 2-Column Physical Grid representing an 8-passenger shuttle configuration */}
      <div className="grid grid-cols-2 gap-4 max-w-[220px] mx-auto">
        {seats.slice(0, 8).map((seat) => {
          const isSelected = selectedSeatId === seat.id;
          const isOccupied = seat.status === 'occupied';

          return (
            <button
              key={seat.id}
              type="button"
              disabled={isOccupied}
              onClick={() => onSeatSelect(seat.id)}
              className={`
                aspect-square rounded-2xl flex flex-col items-center justify-center font-mono font-bold text-sm border transition-all duration-150 focus:outline-none
                ${isOccupied ? 'bg-neutral-100 border-neutral-200 text-neutral-300 cursor-not-allowed' : ''}
                ${!isOccupied && !isSelected ? 'bg-premium-white border-neutral-300 text-neutral-700 hover:border-futo-green' : ''}
                ${isSelected ? 'bg-futo-green border-futo-green text-premium-white shadow-md shadow-futo-green/10' : ''}
              `}
            >
              <span>{seat.id.toUpperCase()}</span>
            </button>
          );
        })}
      </div>

      {/* Standard Google-Style Legend Blocks */}
      <div className="flex items-center justify-center gap-5 mt-6 pt-5 border-t border-neutral-100 text-xs text-neutral-500 font-medium">
        <div className="flex items-center gap-1.5">
          <div className="w-3.5 h-3.5 bg-premium-white border border-neutral-300 rounded-md" /> 
          <span>Open</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3.5 h-3.5 bg-futo-green rounded-md" /> 
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3.5 h-3.5 bg-neutral-100 border border-neutral-200 rounded-md" /> 
          <span>Full</span>
        </div>
      </div>
    </div>
  );
};