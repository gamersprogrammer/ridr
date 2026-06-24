import React from 'react';
import { Users, Clock, ArrowRight } from 'lucide-react';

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

export const BusOptionCard: React.FC<BusOptionCardProps> = ({ bus, isSelected, onSelect }) => {
  const isUrgent = bus.availableSeats <= 2;

  return (
    <div
      onClick={() => onSelect(bus.id)}
      className={`w-4/5 max-md:w-full p-5 bg-premium- border shadow rounded-2xl transition-all cursor-pointer flex flex-col justify-between group ${
        isSelected 
          ? 'border-neutral-300 shadow-md shadow-brand-green/10' 
          : 'border-none hover:border-neutral-300'
      }`}
    >
      <div className="flex items-center justify-between flex-row gap-4">
        <div className="flex items-center flex-grow gap-2">
          {/* Bus Dynamic Avatar Wrapper */}
          <div className={`p-3.5 max-md:p-2 rounded-xl transition-colors ${
            isSelected ? 'bg-brand-green text-premium-white' : 'bg-neutral-100 text-neutral-600 group-hover:bg-neutral-200'
          }`}>
            <svg className="w-5 h-5 max-md:w-3 max-md:h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>

          <div className="text-left">
            <h4 className="font-semibold text-black text-base max-md:text-sm">{bus.name}</h4>
          </div>
        </div>


        <div>
          <p className={`text-normal text-sm ${
            isSelected ? 'text-black' : 'text-black/50'
          }`}>{bus.id}</p>
        </div>
      </div>
      <div>
        <p className="p-8 bg-neutral-100 text-center m-4 rounded">Route via Google</p>
      </div>

      <div>
        <div className="flex items-center max-md:flex-wrap gap-2.5 mt-1 text-xs text-neutral-500">
            <span className="flex items-center gap-1 font-normal text-brand-green">
              <Clock className="w-3.5 h-3.5" /> {bus.eta} ETA
            </span>
            <span>Leaves {bus.departureTime}</span>
            <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold ${
              isUrgent ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
            }`}>
              <Users className="w-3 h-3" /> {bus.availableSeats}/{bus.totalSeats} seats left
            </span>
          </div>
      </div>

      <div className="text-right flex flex-col items-end gap-1.5">
        {/* <span className="block font-bold text-lg text-neutral-900">{bus.price}</span> */}

      </div>
    </div>
  );
};