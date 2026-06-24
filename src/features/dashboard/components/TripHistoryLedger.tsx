import React, { memo } from 'react';
import { Calendar } from 'lucide-react';

export interface HistoricTrip {
  id: string;
  date: string;
  route: string;
  busName: string;
  seat: string;
  fare: string;
  status: 'Completed' | 'Canceled';
}

interface TripHistoryLedgerProps {
  trips: HistoricTrip[];
}

export const TripHistoryLedger: React.FC<TripHistoryLedgerProps> = memo(({ trips }) => (
  <div className="space-y-3 text-left w-full">
    <h3 className="text-xs font-bold  tracking-wider text-neutral-400">Recent Travel Records</h3>
    <div className="bg-card-surface border border-neutral-200 rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-400  tracking-wider select-none">
              <th className="py-4 px-6 text-left">Timeline / Date</th>
              <th className="py-4 px-6 text-left">Transit Corridor Path</th>
              <th className="py-4 px-6 text-left">Vehicle Run</th>
              <th className="py-4 px-6 text-center">Seat</th>
              <th className="py-4 px-6 text-right">Fare</th>
              <th className="py-4 px-6 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 font-semibold text-neutral-700">
            {trips.map((trip) => (
              <tr key={trip.id} className="hover:bg-premium-white/50 transition-colors duration-150">
                <td className="py-4 px-6 font-mono text-neutral-500 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-neutral-400" /> {trip.date}
                </td>
                <td className="py-4 px-6 text-neutral-900 font-bold">{trip.route}</td>
                <td className="py-4 px-6">
                  <span className="bg-neutral-100 text-neutral-700 py-0.5 px-2 rounded-md font-bold text-[10px]">
                    {trip.busName}
                  </span>
                </td>
                <td className="py-4 px-6 text-center font-mono font-black text-brand-green">{trip.seat}</td>
                <td className="py-4 px-6 text-right font-black text-neutral-900">{trip.fare}</td>
                <td className="py-4 px-6 text-center">
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md border ${
                    trip.status === 'Completed' 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}>
                    {trip.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
));

TripHistoryLedger.displayName = 'TripHistoryLedger';