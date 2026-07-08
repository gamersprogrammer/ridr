import { create } from 'zustand';
import { onAuthStateChanged } from 'firebase/auth';
// 🟢 Injected: Imported 'db' along with collection/onSnapshot drivers for Firestore tracking
import { collection, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase'; 

interface UserProfile {
  fullName: string;
  role: string;
  email: string;
  balance?: number;
}

interface TransitState {
  // Shared States
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  authReady: boolean; 
  isAuthenticated: boolean;
  isProfileIncomplete: boolean; 
  targetDashboard: string;

  // 🎫 Passenger Specific States
  userWallet: string;
  completedRuns: string;
  activeTicket: any | null;
  tripHistory: any[];

  // 🏎️ Driver / Admin Specific States
  activeBuses: any[];
  manifestLedger: any[];
  
  // 🟢 NEW: Global Ratings State parameters
  driverRatings: Record<string, number>;

  // Global Dispatches
  initAuthListener: () => void;
  fetchDashboardContext: (idToken: string) => Promise<void>;
  checkSessionTimeout: () => void;

  // 🟢 Passenger Actions
  executeRideBooking: (idToken: string, bookingPayload: any) => Promise<boolean>;

  // 🟢 Driver Actions Added to Store Context
  deployNewBus: (idToken: string, busPayload: any) => Promise<boolean>;
  togglePaymentStatus: (idToken: string, bookingId: string) => Promise<boolean>;
  
  // 🟢 NEW: Global Live Ratings Subscription Trigger
  listenToGlobalRatings: () => () => void;
  completeBusRun: (idToken: string, busId: string) => Promise<boolean>;
  completePassengerTicket: (idToken: string, bookingId: string) => Promise<boolean>;  
}

export const useTransitStore = create<TransitState>((set, get) => ({
  profile: null,
  isLoading: false,
  error: null,
  authReady: false,
  isAuthenticated: false,
  isProfileIncomplete: false, 
  targetDashboard: '/userdashboard',

  // Passenger Defaults
  userWallet: '₦0',
  completedRuns: '0',
  activeTicket: null,
  tripHistory: [],

  // Driver Defaults
  activeBuses: [],
  manifestLedger: [],
  
  // 🟢 NEW: Initialized empty evaluation mapping dictionary
  driverRatings: {},

  // Initialize System Security Listener
  initAuthListener: () => {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        get().checkSessionTimeout();
        
        if (get().isAuthenticated) {
          try {
            const idToken = await user.getIdToken();
            await get().fetchDashboardContext(idToken);
          } catch (err: any) {
            set({ error: err.message });
          } finally {
            set({ authReady: true });
          }
          return;
        }
      }
      set({ 
        profile: null, isAuthenticated: false, isProfileIncomplete: false, 
        targetDashboard: '/userdashboard', activeBuses: [], manifestLedger: [], authReady: true 
      });
    });
  },

  // Session Activity Guard
  checkSessionTimeout: () => {
    const thirtyMinutes = 30 * 60 * 1000;
    const now = Date.now();
    const lastActive = localStorage.getItem('ridr_last_activity');

    if (lastActive && now - parseInt(lastActive, 10) > thirtyMinutes) {
      localStorage.removeItem('ridr_last_activity');
      auth.signOut();
      set({ isAuthenticated: false, isProfileIncomplete: false, targetDashboard: '/userdashboard' });
      alert("Session expired due to 30 minutes of inactivity.");
    } else {
      localStorage.setItem('ridr_last_activity', String(now));
      set({ isAuthenticated: true });
    }
  },

  // Centralized Server Data Fetching Hydrator
  fetchDashboardContext: async (idToken) => {
    set({ isLoading: true, error: null });
    try {
      // Step 1: Resolve User Identity Context (Critical Path)
      const profileRes = await fetch('/api/users/me', { 
        headers: { 'Authorization': `Bearer ${idToken}` } 
      });

      if (!profileRes.ok) throw new Error("Identity resolution system failure.");
      const profileData = await profileRes.json();

      if (profileData.profileIncomplete) {
        set({
          profile: null, isProfileIncomplete: true,
          targetDashboard: profileData.navigationContext?.targetDashboard || '/userdashboard',
          isLoading: false
        });
        return;
      }

      const userRole = profileData.user?.role;
      const targetDashboard = profileData.navigationContext?.targetDashboard || '/userdashboard';

      // 🏎️ ROLE BRANCH A: User is a Driver - Fetch Active Fleet & Passenger Booking Manifest
      if (userRole === 'driver') {
        const [busesRes, manifestRes] = await Promise.all([
          fetch('/api/rides/buses', { headers: { 'Authorization': `Bearer ${idToken}` } }),
          fetch('/api/rides/manifest', { headers: { 'Authorization': `Bearer ${idToken}` } })
        ]);

        const busesData = busesRes.ok ? await busesRes.json() : { buses: [] };
        const manifestData = manifestRes.ok ? await manifestRes.json() : { manifest: [] };

        set({
          profile: profileData.user,
          isProfileIncomplete: false,
          targetDashboard,
          activeBuses: busesData.buses || [],
          manifestLedger: manifestData.manifest || [],
          isLoading: false
        });
      } 
      // 🎫 ROLE BRANCH B: User is a Passenger - Fetch Standard Trip Metrics
      else {
        const historyRes = await fetch('/api/rides/history', { 
          headers: { 'Authorization': `Bearer ${idToken}` } 
        });
        
        const historyData = historyRes.ok ? await historyRes.json() : { trips: [] };
        const trips = historyData.trips || [];

        set({
          profile: profileData.user,
          isProfileIncomplete: false,
          targetDashboard,
          userWallet: `₦${profileData.user?.balance ?? 0}`,
          tripHistory: trips,
          completedRuns: String(trips.filter((t: any) => t.status === 'Completed').length),
          activeTicket: trips[trips.length - 1] || null,
          isLoading: false
        });
      }

    } catch (err: any) {
      set({ error: err.message, isLoading: false, profile: null });
    }
  },

  // Passenger Booking Dispatch
  executeRideBooking: async (idToken, bookingPayload) => {
    localStorage.setItem('ridr_last_activity', String(Date.now()));
    try {
      const response = await fetch('/api/rides/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${idToken}` },
        body: JSON.stringify(bookingPayload)
      });
      if (!response.ok) return false;
      await get().fetchDashboardContext(idToken);
      return true;
    } catch {
      return false;
    }
  },

  // 🟢 Driver Dispatch: Deploy Fleet Shuttle
  deployNewBus: async (idToken, busPayload) => {
    localStorage.setItem('ridr_last_activity', String(Date.now()));
    try {
      const response = await fetch('/api/rides/buses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`
        },
        body: JSON.stringify(busPayload)
      });
      if (!response.ok) return false;
      
      // Silently refresh store metrics to show the new bus instantly
      await get().fetchDashboardContext(idToken);
      return true;
    } catch {
      return false;
    }
  },

  // 🟢 Driver Dispatch: Toggle Ticket Payment Manifest Flag
  togglePaymentStatus: async (idToken, bookingId) => {
    try {
      const response = await fetch(`/api/rides/manifest/${bookingId}/toggle`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${idToken}` }
      });
      if (!response.ok) return false;

      // Unpack updated status and map directly into active store arrays to avoid a heavy full-page re-fetch
      const data = await response.json();
      const currentManifest = get().manifestLedger;
      
      set({
        manifestLedger: currentManifest.map(item => 
          item.id === bookingId ? { ...item, status: data.nextStatus } : item
        )
      });
      return true;
    } catch {
      return false;
    }
  },
  completeBusRun: async (idToken, busId) => {
  try {
    const response = await fetch(`/api/rides/buses/${busId}/complete`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${idToken}` }
    });
    if (!response.ok) return false;
    
    // Instantly hydrate dashboard datasets to clear the completed bus
    await get().fetchDashboardContext(idToken);
    return true;
  } catch {
    return false;
  }
},

// 🎫 Action 2: Complete an individual passenger booking run (From UserDashboard)
completePassengerTicket: async (idToken, bookingId) => {
  try {
    const response = await fetch(`/api/rides/manifest/${bookingId}/complete`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${idToken}` }
    });
    if (!response.ok) return false;

    // Instantly hydrate passenger metrics so state switches to rating loop view
    await get().fetchDashboardContext(idToken);
    return true;
  } catch {
    return false;
  }
},

  // 🟢 NEW: REAL-TIME GLOBAL RATINGS SNAPSHOT LISTENER
  listenToGlobalRatings: () => {
    const reviewsRef = collection(db, "reviews");

    // Establishes a singular real-time bridge link channel for computing averages
    return onSnapshot(reviewsRef, (snapshot) => {
      const runningTotals: Record<string, { sum: number; count: number }> = {};

      snapshot.forEach((doc) => {
        const data = doc.data();
        const driverId = data.driver_id;
        const rating = data.rating;
        
        if (!driverId || typeof rating !== 'number') return;

        if (!runningTotals[driverId]) {
          runningTotals[driverId] = { sum: 0, count: 0 };
        }
        runningTotals[driverId].sum += rating;
        runningTotals[driverId].count += 1;
      });

      // Calculate final rolling averages mapped to individual unique keys
      const finalAverages: Record<string, number> = {};
      Object.keys(runningTotals).forEach((driverId) => {
        const { sum, count } = runningTotals[driverId];
        finalAverages[driverId] = Number((sum / count).toFixed(1));
      });

      // Atomic store mutation loop
      set({ driverRatings: finalAverages });
    }, (error) => {
      console.error("Global reviews real-time channel sync barrier:", error);
    });
  }
}));