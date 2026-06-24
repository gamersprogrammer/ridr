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

// 1. Mock Data optimized for FUTO Campus transit options
const MOCK_BUSES: BusVehicle[] = [
  {
    id: 'bus-01',
    name: 'Campus Coach 01',
    eta: '2 mins',
    departureTime: '13:30',
    availableSeats: 3,
    totalSeats: 8,
    price: '₦1200',
  },
  {
    id: 'bus-02',
    name: 'Campus Coach 02',
    eta: '7 mins',
    departureTime: '13:40',
    availableSeats: 6,
    totalSeats: 8,
    price: '₦1200',
  },
  {
    id: 'bus-03',
    name: 'Staff Shuttle',
    eta: '12 mins',
    departureTime: '13:45',
    availableSeats: 1,
    totalSeats: 8,
    price: '₦1300',
  },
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
  // 2. Centralized Layout State Coordination
  const [selectedBusId, setSelectedBusId] = useState<string | null>(MOCK_BUSES[0].id);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 3. Mock Passenger Context (Pulled from authenticated user session tokens in production)
  const [passengerDetails] = useState({
    name: 'Ezeonyeasi Valentine',
    phone: '+234 803 123 4567',
  });

  // Derived state to find the currently active bus object parameters
  const selectedBus = MOCK_BUSES.find((b) => b.id === selectedBusId);

  // Reset seat allocation when switching vehicles to prevent bad assignments
  const handleBusSelect = (id: string) => {
    setSelectedBusId(id);
    setSelectedSeatId(null);
  };

  // Intercept the checkout action to pop open the secure verification layer
  const handleOpenCheckoutOverview = () => {
    if (selectedSeatId && selectedBus) {
      setIsPaymentModalOpen(true);
    }
  };

  // Final confirmation execution loop for payment validation
  const handleExecutePayment = () => {
    if (!selectedSeatId || !selectedBus) return;
    setIsSubmitting(true);

    // Simulate database update and dispatch notification pipeline latency
    setTimeout(() => {
      setIsSubmitting(false);
      setIsPaymentModalOpen(false);
      
      alert(`Booking Successful! Pass assigned to position ${selectedSeatId} on ${selectedBus.name}. Passenger data synchronized with driver console dispatch system.`);
      
      // Flush active selection slots smoothly
      setSelectedSeatId(null);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-premium-white text-neutral-800 antialiased flex flex-col justify-between pb-48">
      {/* Reusable Global Navigation Header */}
      <Header />

      {/* Main Grid Viewport */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10">
        <div className="text-left mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">Reserve Your Seat</h1>
          <p className="text-sm text-neutral-500 mt-1">Select an active shuttle route to view available seat matrices.</p>
        </div>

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
              <div className="bg-card-surface border border-neutral-200 rounded-3xl p-8 text-center text-sm text-neutral-400">
                Please select a shuttle variant from the left pane to initialize seat selection grid.
              </div>
            )}
          </div>

        </div>
      </main>

      {/* FIXED ACTION SHEETS CONTAINER */}
      {selectedBus && (
        <BookingSummary
          selectedBusName={selectedBus.name}
          selectedSeatId={selectedSeatId}
          price={selectedBus.price}
          userRole="Student"
          onConfirm={handleOpenCheckoutOverview}
          isLoading={false} // Immediate feedback; structural loader moves inside the final payment screen
        />
      )}

      {/* COMPOSED ACCOUNT VERIFICATION & TRANSACTION MODAL DIALOG OVERLAY */}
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

      {/* Shared Minimalist Layout Footer */}
      <Footer />
    </div>
  );
};