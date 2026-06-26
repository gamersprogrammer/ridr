import React, { useState } from 'react';
import { Footer } from '@/components/common/Footer';
import { 
  BusOptionCard, 
  SeatGrid, 
  BookingSummary, 
  PaymentModal,
  BusVehicle, 
  CampusSeat 
} from '@/features/booking';

// 🟢 Auth Driver Imports
import { auth } from '../lib/firebase';

const MOCK_BUSES: BusVehicle[] = [
  { id: 'bus-01', name: 'Campus Coach 01', eta: '2 mins', departureTime: '13:30', availableSeats: 3, totalSeats: 8, price: '₦1200' },
  { id: 'bus-02', name: 'Campus Coach 02', eta: '7 mins', departureTime: '13:40', availableSeats: 6, totalSeats: 8, price: '₦1200' },
  { id: 'bus-03', name: 'Staff Shuttle', eta: '12 mins', departureTime: '13:45', availableSeats: 1, totalSeats: 8, price: '₦1300' },
];

const MOCK_SEATS: CampusSeat[] = [
  { id: 'driver', status: 'occupied' },
  { id: 'bs1', status: 'occupied' },
  { id: 'bs2', status: 'occupied' },
  { id: 'bs3', status: 'available' },
  { id: 'bs4', status: 'available' },
  { id: 'bs5', status: 'occupied' },
  { id: 'bs6', status: 'available' },
  { id: 'bs7', status: 'occupied' },
  { id: 'bs8', status: 'available' },
];

interface BookARideProps {
  onBookingComplete?: () => void; // 🟢 Prop to trigger hot-reloading tables in UserDashboard
}

export const BookARide: React.FC<BookARideProps> = ({ onBookingComplete }) => {
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [passengerDetails] = useState({
    name: auth.currentUser?.displayName || 'Ezeonyeasi Valentine',
    phone: '+234 803 123 4567',
  });

  const selectedBus = MOCK_BUSES.find((b) => b.id === selectedBusId);

  const handleBusSelect = (id: string) => {
    setSelectedBusId(id);
    setSelectedSeatId(null); 
  };

  const handleOpenCheckoutOverview = () => {
    if (selectedSeatId && selectedBus) {
      setIsPaymentModalOpen(true);
    }
  };

  // 🟢 2. Real Full-Stack Live Request Loop Injection
  const handleExecutePayment = async () => {
    if (!selectedSeatId || !selectedBus) return;
    setIsSubmitting(true);

    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error("Authentication state dropped. Please log back in.");
      
      const idToken = await currentUser.getIdToken();

      const response = await fetch('/api/rides/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`
        },
        body: JSON.stringify({
          busName: selectedBus.name,
          seatId: selectedSeatId,
          fare: selectedBus.price,
          route: selectedBus.id === 'bus-03' ? 'FUTO Plaza ➔ Engineering Lab' : 'Ihiagwa Gate Terminal ➔ SEET Head Complex'
        })
      });

      if (!response.ok) throw new Error("Seat allocation rejected by dispatch server rules.");
      
      const data = await response.json();
      
      alert(`Booking Successful! Serial Ticket: ${data.booking.ticketId} issued to position ${selectedSeatId}.`);
      
      // Cleanup open state overlays
      setIsPaymentModalOpen(false);
      setSelectedSeatId(null);

      // Fire synchronization re-hydration trigger if attached
      if (onBookingComplete) onBookingComplete();

    } catch (error: any) {
      console.error("Booking loop failed:", error);
      alert(error.message || "Transit terminal rejected transaction verification.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-premium-white text-neutral-800 antialiased flex flex-col justify-between pb-12">
      <main className="flex-1 max-w-7xl mx-auto w-full py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xs font-medium tracking-wider text-neutral-500 text-left mb-2">Available Vehicles</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {MOCK_BUSES.map((bus) => (
                  <BusOptionCard 
                    key={bus.id} 
                    bus={bus} 
                    isSelected={selectedBusId === bus.id} 
                    onSelect={handleBusSelect} 
                  />
                ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-xs font-medium tracking-wider text-neutral-500 text-left mb-2">Shuttle Seating Chart</h3>
            {selectedBusId ? (
              <SeatGrid
                seats={MOCK_SEATS}
                selectedSeatId={selectedSeatId}
                onSeatSelect={(id) => setSelectedSeatId(id)}
              />
            ) : (
              <div className="bg-card-surface border border-neutral-200 border-dashed rounded-3xl p-12 text-center text-xs font-medium text-neutral-400 select-none animate-in fade-in duration-200">
                Please select an active shuttle variant from the left panel to initialize the passenger seating grid.
              </div>
            )}
          </div>

        </div>
      </main>

      {selectedBus && (
        <div className="animate-in slide-in-from-bottom duration-300 ease-out mt-6">
          <BookingSummary
            selectedBusName={selectedBus.name}
            selectedSeatId={selectedSeatId}
            price={selectedBus.price}
            userRole="Student"
            onConfirm={handleOpenCheckoutOverview}
            isLoading={false}
          />
        </div>
      )}

      {selectedBus && (
        <PaymentModal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          onPaymentComplete={handleExecutePayment}
          isLoading={isSubmitting}
          userDetails={passengerDetails}
          bookingDetails={{
            busName: selectedBus.name,
            seatId: selectedSeatId,
            price: selectedBus.price,
          }}
        />
      )}
    </div>
  );
};