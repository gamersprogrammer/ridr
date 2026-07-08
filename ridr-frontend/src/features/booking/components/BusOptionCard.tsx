import React, { memo } from 'react';
import { Bus, Share2 } from 'lucide-react';

export interface BusVehicle {
  id: string;
  name: string;
  route: string; // 🟢 Declaration updated for mapping features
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
    <div
      onClick={() => {
        if (!isSoldOut) onSelect(bus.id);
      }}
      className={`
        w-full bg-white border rounded-xl overflow-hidden flex flex-col justify-between 
        text-left transition-all duration-200 select-none shadow-xs
        ${isSoldOut ? 'opacity-65 bg-neutral-50/50 cursor-not-allowed' : 'cursor-pointer'}
        ${isSelected 
          ? 'border-brand-green ring-2 ring-brand-green/30 shadow-md scale-[1.01]' 
          : 'border-neutral-200/80 hover:border-neutral-300 hover:shadow-sm'
        }
      `}
    >
      {/* 1. CARD HEADER CONTAINER */}
      <div className="p-4 flex items-center gap-3 bg-white">
        {/* 2. ROUNDED AVATAR BADGE */}
        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 ${
          isSelected ? 'bg-brand-green text-white' : 'bg-neutral-100 text-neutral-600'
        }`}>
          <Bus className="w-5 h-5 stroke-[2]" />
        </div>
        
        {/* 3 & 4. TITLE & SECONDARY TEXT COLUMN */}
        <div className="min-w-0 flex-1">
          <h4 className="font-semibold text-neutral-900 text-sm tracking-tight truncate leading-tight">
            {bus.name}
          </h4>
          <span className="text-[11px] font-medium text-neutral-500 block mt-0.5 tracking-wide uppercase font-mono">
            {bus.id.toUpperCase()} • Leaves {bus.departureTime}
          </span>
        </div>
      </div>

      {/* 5. FULL-BLEED MEDIA BLOCK */}
      <div className="w-full aspect-[16/10] bg-neutral-100 border-y border-neutral-200/60 relative overflow-hidden group">
        <iframe
          title={`Transit route tracking for ${bus.name}`}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          // 🟢 THE CRITICAL FIX: Explicitly targets the open embedded search endpoint with NO key string appended
          src={`https://maps.google.com/maps?q=${encodeURIComponent(
            bus.route ? (bus.route.split('➔')[1]?.trim() || bus.route) : "Federal University of Technology Owerri"
          )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
        />

        {/* OVERLAY PANEL */}
          {/* <div className="absolute top-3 left-3 bg-premium-white/60 shadow-2xs border border-neutral-200/80 px-3 py-1.5 rounded-xl pointer-events-none z-10">
            <span className="block text-[9px] uppercase tracking-widest font-black text-neutral-400 leading-none">
              Live Core Dispatch Tracking
            </span>
            <span className="text-[11px] font-bold text-neutral-700 mt-1 block truncate max-w-[220px]">
              {bus.route || "FUTO Internal Transit Line"}
            </span>
          </div> */}
      </div>

      {/* 6. SUPPORTING TEXT BLOCK */}
      <div className="p-4 text-xs font-base leading-relaxed bg-card-surface">
        {isSoldOut ? (
          <p className="text-red-500 font-base">This scheduled operational shuttle run has departed full.</p>
        ) : (
          <p className="text-neutral-400">
            Currently tracking route with <span className={isUrgent ? "text-red-600 font-bold" : "text-brand-green font-bold"}>{bus.availableSeats}/{bus.totalSeats} open slots</span> available.
          </p>
        )}
      </div>

      {/* 7 & 8. BOTTOM ACTIONS & METRICS ROW */}
      <div className="px-4 py-2.5 bg-neutral-50/50 flex items-center justify-between gap-4 select-none">
        {/* Left Side: Pricing Badge Indicator */}
        <div className="flex items-center">
          <span className="text-xs font-bold font-mono text-neutral-800 px-2.5 py-1 bg-white border border-neutral-200 rounded-md shadow-3xs">
            {bus.price}
          </span>
        </div>

        {/* Right Side: Status Actions Indicators */}
        <div className="flex items-center gap-2 text-neutral-400">
          <button 
            type="button"
            onClick={(e) => {
              e.stopPropagation(); // Prevents selection firing when clicking share
              navigator.clipboard.writeText(`${window.location.origin}/verify-ticket/${bus.id}`);
            }}
            className="p-1.5 hover:bg-neutral-200/60 rounded-lg text-neutral-500 hover:text-brand-green transition-colors outline-none"
            title="Share route data info link"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
});

BusOptionCard.displayName = 'BusOptionCard';