import React, { useState } from 'react';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { 
  BusOptionCard, 
  SeatGrid, 
  BookingSummary, 
  BusVehicle, 
  CampusSeat 
} from '@/features/booking';

// 1. Mock Data optimized for FUTO Campus transit options
const MOCK_BUSES: BusVehicle[] = [
  {
    id: 'bus-01',
    name: 'Campus Coach 01 (SEET Route)',
    eta: '2 mins',
    departureTime: '13:30',
    availableSeats: 3,
    totalSeats: 8,
    price: '₦200',
  },
  {
    id: 'bus-02',
    name: 'Campus Coach 02 (Ihiagwa Gate)',
    eta: '7 mins',
    departureTime: '13:40',
    availableSeats: 6,
    totalSeats: 8,
    price: '₦200',
  },
  {
    id: 'bus-03',
    name: 'Staff Shuttle (Pilot Run)',
    eta: '12 mins',
    departureTime: '13:45',
    availableSeats: 1,
    totalSeats: 8,
    price: '₦300',
  },
];

const MOCK_SEATS: CampusSeat[] = [
  { id: 'bs1', status: 'occupied' },
  { id: 'bs2', status: 'occupied' },
  { id: 'bs3', status: 'available' },
  { id: 'bs4', status: 'available' },
  { id: 'bs5', status: 'occupied' },
  { id: 'bs6', status: 'available' },
  { id: 'bs7', status: 'occupied' },
  { id: 'bs8', status: 'available' },
];

export const DashboardPage: React.FC = () => {
  // 2. Centralized Layout State Coordination
  const [selectedBusId, setSelectedBusId] = useState<string | null>(MOCK_BUSES[0].id);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Find the selected bus object details
  const selectedBus = MOCK_BUSES.find((b) => b.id === selectedBusId);

  // Clear assigned positions if the user flips vehicle options
  const handleBusSelect = (id: string) => {
    setSelectedBusId(id);
    setSelectedSeatId(null);
  };

  const handleConfirmBooking = () => {
    if (!selectedSeatId || !selectedBus) return;
    setIsSubmitting(true);

    // Simulate payment clearance & ticket pass configuration emission
    setTimeout(() => {
      setIsSubmitting(false);
      alert(`Booking Successful! Assigned Position: ${selectedSeatId.toUpperCase()} on ${selectedBus.name}`);
      setSelectedSeatId(null);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-premium-white text-neutral-800 antialiased flex flex-col justify-between pb-48">
      {/* Central Navigation */}
      <Header />

      {/* Main Structural Grid */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-10">
        <div className="text-left mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">Reserve Your Seat</h1>
          <p className="text-sm text-neutral-500 mt-1">Select an active shuttle route to view available seat matrices.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SIDE: Active Shuttle Fleet Container */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 text-left mb-2">
              Available Vehicles
            </h3>
            {MOCK_BUSES.map((bus) => (
              <BusOptionCard
                key={bus.id}
                bus={bus}
                isSelected={selectedBusId === bus.id}
                onSelect={handleBusSelect}
              />
            ))}
          </div>

          {/* RIGHT SIDE: 8-Passenger Physical Map Grid */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 text-left mb-2">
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

      {/* FIXED ACTION COMPONENT: Slid into place cleanly */}
      {selectedBus && (
        <BookingSummary
          selectedBusName={selectedBus.name}
          selectedSeatId={selectedSeatId}
          price={selectedBus.price}
          userRole="Student" // Dynamically swap based on auth profile data pipelines later
          onConfirm={handleConfirmBooking}
          isLoading={isSubmitting}
        />
      )}

      <Footer />
    </div>
  );
};