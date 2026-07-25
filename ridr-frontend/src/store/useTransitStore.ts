import { create } from 'zustand';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase'; 
import { apiFetch } from '../lib/api';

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
  userWallet: string | number;
  setUserWallet: (updater: (prev: any) => any) => void;
  completedRuns: string;
  activeTicket: any | null;
  tripHistory: any[];

  // 🏎️ Driver / Admin Specific States
  activeBuses: any[];
  manifestLedger: any[];
  
  // Global Ratings State
  driverRatings: Record<string, number>;

  // Global Dispatches
  initAuthListener: () => void;
  fetchDashboardContext: () => Promise<void>;
  checkSessionTimeout: () => boolean;
  logout: () => Promise<void>;

  // 🟢 Passenger Actions
  executeRideBooking: (bookingPayload: any) => Promise<boolean>;

  // 🟢 Driver Actions
  deployNewBus: (busPayload: any) => Promise<boolean>;
  togglePaymentStatus: (bookingId: string) => Promise<boolean>;
  
  // Global Live Ratings Subscription Trigger
  listenToGlobalRatings: () => () => void;
  completeBusRun: (busId: string) => Promise<boolean>;
  completePassengerTicket: (bookingId: string) => Promise<boolean>;  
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
  setUserWallet: (updater: any) =>
    set((state) => ({
      userWallet: typeof updater === 'function' ? updater(state.userWallet) : updater,
    })),
  completedRuns: '0',
  activeTicket: null,
  tripHistory: [],

  // Driver Defaults
  activeBuses: [],
  manifestLedger: [],
  
  driverRatings: {},

  // 🟢 FIXED: Clean, deterministic auth listener
initAuthListener: () => {
    onAuthStateChanged(auth, async (user) => {
      const { authReady } = get();

      // 🟢 Case A: Initial App Boot / Hard Page Refresh
      if (!authReady) {
        if (user && get().checkSessionTimeout()) {
          try {
            await get().fetchDashboardContext();
          } catch (err: any) {
            set({ error: err.message });
          }
        } else {
          // Unauthenticated or expired session on app boot
          set({
            profile: null,
            isAuthenticated: false,
            isProfileIncomplete: false,
            targetDashboard: '/userdashboard',
            activeBuses: [],
            manifestLedger: [],
            activeTicket: null,
          });
        }
        set({ authReady: true });
        return;
      }

      // 🟢 Case B: User manually signed out client-side after app boot
      if (!user) {
        set({ 
          profile: null, 
          isAuthenticated: false, 
          isProfileIncomplete: false, 
          targetDashboard: '/userdashboard', 
          activeBuses: [], 
          manifestLedger: [],
          activeTicket: null,
          userWallet: '₦0'
        });
      }

      // 🟢 Case C: If user signed in AND authReady is already true, do nothing here.
      // LoginForm handles cookie exchange and fetchDashboardContext cleanly without racing.
    });
  },

  // 🟢 FIXED: Pure boolean check without side-effecting set() prematurely
  checkSessionTimeout: () => {
    const thirtyMinutes = 30 * 60 * 1000;
    const now = Date.now();
    const lastActive = localStorage.getItem('ridr_last_activity');

    if (lastActive && now - parseInt(lastActive, 10) > thirtyMinutes) {
      get().logout();
      alert("Session expired due to 30 minutes of inactivity.");
      return false;
    }

    localStorage.setItem('ridr_last_activity', String(now));
    return true;
  },

  logout: async () => {
    localStorage.removeItem('ridr_last_activity');
    try {
      await apiFetch('/api/auth/session/logout', { method: 'POST' });
    } catch (err) {
      console.error("Logout session error:", err);
    } finally {
      await auth.signOut();
      set({ 
        profile: null, 
        isAuthenticated: false, 
        isProfileIncomplete: false, 
        targetDashboard: '/userdashboard', 
        activeBuses: [], 
        manifestLedger: [] 
      });
    }
  },

  // Centralized Server Data Fetching Hydrator
  fetchDashboardContext: async () => {
    set({ isLoading: true, error: null });
    try {
      // Step 1: Resolve User Identity Context via HttpOnly Cookie
      const profileRes = await apiFetch('/api/users/me');

      if (!profileRes.ok) throw new Error("Identity resolution system failure.");
      const profileData = await profileRes.json();

      if (profileData.profileIncomplete) {
        set({
          profile: null, 
          isAuthenticated: true,
          isProfileIncomplete: true,
          targetDashboard: profileData.navigationContext?.targetDashboard || '/userdashboard',
          isLoading: false
        });
        return;
      }

      const userRole = profileData.user?.role;
      const targetDashboard = profileData.navigationContext?.targetDashboard || '/userdashboard';

      // 🏎️ ROLE BRANCH A: User is a Driver
      if (userRole === 'driver') {
        const [busesRes, manifestRes] = await Promise.all([
          apiFetch('/api/rides/buses'),
          apiFetch('/api/rides/manifest')
        ]);

        const busesData = busesRes.ok ? await busesRes.json() : { buses: [] };
        const manifestData = manifestRes.ok ? await manifestRes.json() : { manifest: [] };

        set({
          profile: profileData.user,
          isAuthenticated: true,
          isProfileIncomplete: false,
          targetDashboard,
          activeBuses: busesData.buses || [],
          manifestLedger: manifestData.manifest || [],
          isLoading: false
        });
      } 
      // 🎫 ROLE BRANCH B: User is a Passenger
      else {
        const historyRes = await apiFetch('/api/rides/history');
        
        const historyData = historyRes.ok ? await historyRes.json() : { trips: [] };
        const trips: any[] = historyData.trips || [];

        // 🟢 FIX: Find the latest ticket that is EITHER active OR awaiting review
        const activeTicket = [...trips].reverse().find((t: any) => {
          const isActive = ['Active', 'Scheduled', 'Paid', 'Pending'].includes(t.status);
          const isAwaitingReview = t.status === 'Completed' && !t.reviewed;

          return isActive || isAwaitingReview;
        }) || null;

        set({
          profile: profileData.user,
          isAuthenticated: true,
          isProfileIncomplete: false,
          targetDashboard,
          userWallet: `₦${profileData.user?.balance ?? 0}`,
          tripHistory: trips,
          completedRuns: String(trips.filter((t: any) => t.status === 'Completed').length),
          activeTicket: activeTicket, // 🟢 Holds active ticket OR unreviewed completed ticket
          isLoading: false
        });
      }
    } catch (err: any) {
      set({ 
        error: err.message, 
        isLoading: false, 
        profile: null, 
        isAuthenticated: false 
      });
    }
  },

  // Passenger Booking Dispatch
  executeRideBooking: async (bookingPayload) => {
    localStorage.setItem('ridr_last_activity', String(Date.now()));
    try {
      const response = await apiFetch('/api/rides/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingPayload)
      });
      if (!response.ok) return false;
      await get().fetchDashboardContext();
      return true;
    } catch {
      return false;
    }
  },

  // 🟢 Driver Dispatch: Deploy Fleet Shuttle
  deployNewBus: async (busPayload) => {
    localStorage.setItem('ridr_last_activity', String(Date.now()));
    try {
      const response = await apiFetch('/api/rides/buses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(busPayload)
      });
      if (!response.ok) return false;
      
      await get().fetchDashboardContext();
      return true;
    } catch {
      return false;
    }
  },

  // 🟢 Driver Dispatch: Toggle Ticket Payment Manifest Flag
  togglePaymentStatus: async (bookingId) => {
    try {
      const response = await apiFetch(`/api/rides/manifest/${bookingId}/toggle`, {
        method: 'PATCH'
      });
      if (!response.ok) return false;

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

  completeBusRun: async (busId) => {
    try {
      const response = await apiFetch(`/api/rides/buses/${busId}/complete`, {
        method: 'POST'
      });
      if (!response.ok) return false;
      
      await get().fetchDashboardContext();
      return true;
    } catch {
      return false;
    }
  },

  // 🎫 Complete an individual passenger booking run
  completePassengerTicket: async (bookingId) => {
    try {
      const response = await apiFetch(`/api/rides/manifest/${bookingId}/complete`, {
        method: 'POST'
      });
      if (!response.ok) return false;

      await get().fetchDashboardContext();
      return true;
    } catch {
      return false;
    }
  },

  // 🟢 REAL-TIME GLOBAL RATINGS SNAPSHOT LISTENER
  listenToGlobalRatings: () => {
    const reviewsRef = collection(db, "reviews");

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

      const finalAverages: Record<string, number> = {};
      Object.keys(runningTotals).forEach((driverId) => {
        const { sum, count } = runningTotals[driverId];
        finalAverages[driverId] = Number((sum / count).toFixed(1));
      });

      set({ driverRatings: finalAverages });
    }, (error) => {
      console.error("Global reviews real-time channel sync barrier:", error);
    });
  }
}));
