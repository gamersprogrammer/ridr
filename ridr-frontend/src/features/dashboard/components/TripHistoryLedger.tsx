import React, { memo } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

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
  currentPage: number;
  hasMore: boolean;
  onNextPage: () => void;
  onPrevPage: () => void;
}

export const TripHistoryLedger: React.FC<TripHistoryLedgerProps> = memo(({ 
  trips,
  currentPage = 1,
  hasMore = false,
  onNextPage = () => {},  
  onPrevPage = () => {}
}) => (
  <div className="space-y-3 text-left w-full">
    <div className="bg-card-surface border border-neutral-200 rounded-2xl overflow-hidden bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-neutral-100 border-b border-neutral-200 font-normal text-black tracking-wider select-none">
              <th className="py-4 px-6 text-left">Date</th>
              <th className="py-4 px-6 text-left">Transit route</th>
              <th className="py-4 px-6 text-left">Vehicle Run</th>
              <th className="py-4 px-6 text-center">Seat</th>
              <th className="py-4 px-6 text-right">Fare</th>
              <th className="py-4 px-6 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 font-semibold text-neutral-700">
            {trips.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-neutral-400 font-medium">
                  No travel records found.
                </td>
              </tr>
            ) : (
              trips.map((trip) => (
                <tr key={trip.id} className="hover:bg-neutral-50/50 transition-colors duration-150">
                  <td className="py-4 px-6 font-medium text-neutral-600 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-neutral-500 shrink-0" /> {trip.date}
                  </td>
                  <td className="py-4 px-6 text-neutral-600 font-medium">{trip.route}</td>
                  <td className="py-4 px-6">
                    <span className="text-neutral-600 font-bold text-[12px] tracking-wide">
                      {trip.busName}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-center font-black text-neutral-600 text-sm">{trip.seat}</td>
                  <td className="py-4 px-6 text-right font-medium text-neutral-600 text-sm">{trip.fare}</td>
                  <td className="py-4 px-6 text-center">
                    <span className={`text-[12px] font-bold px-2.5 py-0.5 ${
                      trip.status === 'Completed' 
                        ? 'text-brand-green' 
                        : 'text-brand-green'
                    }`}>
                      {trip.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls Footer */}
      <div className="bg-card-surface border-t border-neutral-100 px-6 py-3.5 flex items-center justify-between select-none">
        <span className="text-[11px] text-neutral-500 font-medium">
          Page <span className="font-bold text-neutral-800">{currentPage}</span>
        </span>
        
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPrevPage}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 transition disabled:opacity-40 disabled:hover:bg-white focus:outline-none"
            aria-label="Previous Page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onNextPage}
            disabled={!hasMore}
            className="p-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 transition disabled:opacity-40 disabled:hover:bg-white focus:outline-none"
            aria-label="Next Page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  </div>
));

TripHistoryLedger.displayName = 'TripHistoryLedger';