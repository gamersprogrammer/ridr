import React, { useState, useEffect, useMemo } from 'react';
import { 
  collection, query, where, onSnapshot 
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase'; // Ensure db is exported from your firebase module

import { 
  BusOptionCard, 
  SeatGrid, 
  BookingSummary, 
  PaymentModal,
  BusVehicle, 
  CampusSeat 
} from '@/features/booking';
import { useToastStore } from '@/store/useToastStore';
import { Loader2 } from 'lucide-react';
import { VerificationAlertBanner } from '@/components/ui/VerificationAlertBanner';
import { apiFetch } from '@/lib/api';

interface BookARideProps {
  onBookingComplete?: () => void; 
  userProfile?: {
    createdAt: string;
    emailVerified: boolean;
    fullName?: string;
    email?: string;
  } | null;
}
export const BookARide: React.FC<BookARideProps> = ({ onBookingComplete, userProfile = null }) => {
  const showToast = useToastStore.getState().showToast;

  // 🟢 1. Dynamic Live State Engines
  const [buses, setBuses] = useState<BusVehicle[]>([]);
  const [activeBookings, setActiveBookings] = useState<any[]>([]);
  const [isLoadingBuses, setIsLoadingBuses] = useState(true);

  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [passengerDetails] = useState({
    name: auth.currentUser?.displayName || 'FUTO Passenger',
    phone: auth.currentUser?.phoneNumber || '08031112222',
  });

  
  useEffect(() => {    
    const busesQuery = query(
      collection(db, "buses"),
      where("status", "==", "Active")
    );
    
    const unsubscribe = onSnapshot(busesQuery, (snapshot) => {
      const liveBuses: BusVehicle[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.name || 'Campus Shuttle',
          route: data.route || 'Campus Terminal ➔ SEET Head Complex',
          eta: data.departureTime ? `Departs ${data.departureTime}` : 'Delayed',
          departureTime: data.departureTime || '--:--',
          availableSeats: Number(data.availableSeats ?? 8),
          totalSeats: Number(data.totalSeats ?? 8),
          price: data.price || '₦1200'
        };
      });
      setBuses(liveBuses);
      setIsLoadingBuses(false);
    }, (err) => {
      console.error("Fleet streaming exception:", err);
      setIsLoadingBuses(false);
    });

    return () => unsubscribe();
  }, []);

  // Find the selected vehicle profile object snapshot
  const selectedBus = useMemo(() => buses.find((b) => b.id === selectedBusId), [selectedBusId, buses]);

  // 🟢 3. Pipeline Listener B: Stream Booked Seats for the Selected Bus Context
  useEffect(() => {
    if (!selectedBus?.name) {
      setActiveBookings([]);
      return;
    }

    // Real-time listener checks global bookings collection for matching active bus reservations
    const bookingsQuery = query(
      collection(db, "bookings"),
      where("busName", "==", selectedBus.name)
    );

    const unsubscribe = onSnapshot(bookingsQuery, (snapshot) => {
      const bookings = snapshot.docs.map(doc => doc.data());
      setActiveBookings(bookings);
    }, (err) => {
      console.error("Manifest streaming exception:", err);
    });

    return () => unsubscribe();
  }, [selectedBus?.name]);

  // 🟢 4. Derived State: Dynamically Compute Seating Availability Matrices
  const dynamicSeats = useMemo((): CampusSeat[] => {
    const baseGridIds = ['bs1', 'bs2', 'bs3', 'bs4', 'bs5', 'bs6', 'bs7', 'bs8'];
    
    const occupiedSeatIds = new Set(
      activeBookings.map(b => String(b.seat).toLowerCase().trim())
    );

    // 1. Explicitly type the driver seat to prevent string widening
    const driverSeat: CampusSeat = { 
      id: 'driver', 
      status: 'occupied' 
    };
    
    // 2. Explicitly type the array mapping to enforce the type guard rules
    const passengerSeats: CampusSeat[] = baseGridIds.map(id => ({
      id,
      status: occupiedSeatIds.has(id) ? 'occupied' : 'available'
    }));

    // 3. Combine them safely now that the compilation contracts are locked
    return [driverSeat, ...passengerSeats];
  }, [activeBookings]);
  const handleBusSelect = (id: string) => {
    setSelectedBusId(id);
    setSelectedSeatId(null); 
  };

  const handleOpenCheckoutOverview = () => {
    if (selectedSeatId && selectedBus) {
      setIsPaymentModalOpen(true);
    }
  };

  // Dispatch Authorized Seat Allocation Request to your FastAPI endpoint
const handleExecutePayment = async () => {
    if (!selectedSeatId || !selectedBus) return;
    setIsSubmitting(true);

    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error("Session instance dropped. Please log back in.");

      // 🟢 Uses apiFetch: automatically transmits HttpOnly session cookies & attaches X-CSRF-Token
      const response = await apiFetch('/api/rides/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          busName: selectedBus.name,
          seatId: selectedSeatId,
          fare: selectedBus.price,
          route: selectedBus.name.includes('SEET') 
            ? 'Ihiagwa Gate Terminal ➔ SEET Head Complex' 
            : 'Bank Road Terminal ➔ SOSC Complex'
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Transaction matrix rejected by server.");
      }
      
      const data = await response.json();
      showToast(`Booking Confirmed! Ticket serial number: ${data.booking.ticketId}`, "success");
      
      setIsPaymentModalOpen(false);
      setSelectedSeatId(null);

      if (onBookingComplete) onBookingComplete();

    } catch (error: any) {
      console.error("Booking loop crash handler:", error);
      showToast(error.message || "Failed to finalize seat allocation slot.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingBuses) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-2 text-neutral-400 font-bold text-xs uppercase tracking-wider">
        <Loader2 className="w-6 h-6 animate-spin text-[#146321]" />
        <span>Getting available vehicles...</span>
      </div>
    );
  }

  return (
    <div className="bg-light-background text-neutral-800 antialiased flex flex-col justify-between pb-12 w-full">
      <main className="flex-1 max-w-7xl mx-auto w-full py-5 px-4">
        <VerificationAlertBanner profile={userProfile} />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Active Fleet View list Column */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-xs font-medium tracking-wider text-neutral-500 text-left mb-2">Available Vehicles</h3>
            {buses.length === 0 ? (
              <div className="p-12 border border-dashed border-neutral-200 rounded-3xl text-center text-xs font-medium text-neutral-400 bg-white">
                No active operational vehicle options logged on terminal lines currently.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {buses.map((bus) => (
                  <BusOptionCard 
                    key={bus.id} 
                    bus={bus} 
                    isSelected={selectedBusId === bus.id} 
                    onSelect={handleBusSelect} 
                  />
                ))}
              </div>
            )}
          </div>

          {/* Interactive Seating Matrix Column */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-xs font-medium tracking-wider text-neutral-500 text-left mb-2">Shuttle Seating Chart</h3>
            {selectedBusId ? (
              <SeatGrid
                seats={dynamicSeats}
                selectedSeatId={selectedSeatId}
                onSeatSelect={(id) => setSelectedSeatId(id)}
              />
            ) : (
              <div className="bg-card-surface border border-neutral-200 border-dashed rounded-3xl p-12 text-center text-xs font-medium text-neutral-400 bg-white select-none">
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