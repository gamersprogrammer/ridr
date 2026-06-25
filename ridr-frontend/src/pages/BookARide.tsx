import React, { useState } from 'react';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { 
  BusOptionCard, 
  SeatGrid, 
  BookingSummary, 
  PaymentModal,
  BusVehicle, 
  CampusSeat 
} from '@/features/booking';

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

export const BookARide: React.FC = () => {
  // 🟢 FIXED: Set initial state to null so the workflow requires a user action first
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [passengerDetails] = useState({
    name: 'Ezeonyeasi Valentine',
    phone: '+234 803 123 4567',
  });

  // Safely find the active bus reference from state mapping criteria
  const selectedBus = MOCK_BUSES.find((b) => b.id === selectedBusId);

  const handleBusSelect = (id: string) => {
    setSelectedBusId(id);
    setSelectedSeatId(null); // Automatically clear any seat reservations when vehicles switch
  };

  const handleOpenCheckoutOverview = () => {
    if (selectedSeatId && selectedBus) {
      setIsPaymentModalOpen(true);
    }
  };

  const handleExecutePayment = () => {
    if (!selectedSeatId || !selectedBus) return;
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsPaymentModalOpen(false);
      alert(`Booking Successful! Pass assigned to position ${selectedSeatId} on ${selectedBus.name}.`);
      setSelectedSeatId(null);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-premium-white text-neutral-800 antialiased flex flex-col justify-between pb-48">
      
      {/* Main Grid Viewport */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SECTION: Active Fleet Cards Container */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xs font-bold tracking-wider text-neutral-400 text-left mb-2">
              Available Vehicles
            </h3>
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

          {/* RIGHT SECTION: 8-Passenger Matrix Grid Viewport */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-xs font-bold tracking-wider text-neutral-400 text-left mb-2">
              Shuttle Seating Chart
            </h3>
            {selectedBusId ? (
              <SeatGrid
                seats={MOCK_SEATS}
                selectedSeatId={selectedSeatId}
                onSeatSelect={(id) => setSelectedSeatId(id)}
              />
            ) : (
              /* 🟢 Beautiful Empty State Fallback */
              <div className="bg-card-surface border border-neutral-200 border-dashed rounded-3xl p-12 text-center text-xs font-medium text-neutral-400 select-none animate-in fade-in duration-200">
                Please select an active shuttle variant from the left panel to initialize the passenger seating grid.
              </div>
            )}
          </div>

        </div>
      </main>

      {/* 🟢 DYNAMIC FIXED ACTION BAR: Displays only when a bus has been selected */}
      {selectedBus && (
        <div className="animate-in slide-in-from-bottom duration-300 ease-out">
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

      {/* TRANSACTION MODAL DIALOG OVERLAY */}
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

      <Footer />
    </div>
  );
};