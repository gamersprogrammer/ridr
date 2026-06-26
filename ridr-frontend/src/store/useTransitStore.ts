import { create } from 'zustand';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase'; // Adjust path depth if needed

interface UserProfile {
  fullName: string;
  role: string;
  email: string;
  balance?: number;
}

interface TransitState {
  profile: UserProfile | null;
  userWallet: string;
  completedRuns: string;
  activeTicket: any | null;
  tripHistory: any[];
  isLoading: boolean;
  error: string | null;
  
  // 🟢 Core Security Status & Backend Navigation Flags
  authReady: boolean; 
  isAuthenticated: boolean;
  isProfileIncomplete: boolean; 
  targetDashboard: string; // 🟢 Added to interface for complete TypeScript compilation

  // Dispatches
  initAuthListener: () => void;
  fetchDashboardContext: (idToken: string) => Promise<void>;
  executeRideBooking: (idToken: string, bookingPayload: any) => Promise<boolean>;
  checkSessionTimeout: () => void;
}

export const useTransitStore = create<TransitState>((set, get) => ({
  profile: null,
  userWallet: '₦0',
  completedRuns: '0',
  activeTicket: null,
  tripHistory: [],
  isLoading: false,
  error: null,
  
  authReady: false,
  isAuthenticated: false,
  isProfileIncomplete: false, 
  targetDashboard: '/userdashboard', // 🟢 Initialized with a safe default baseline string

  // 🟢 A. Initialize the System Listener
  initAuthListener: () => {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        get().checkSessionTimeout();
        
        if (get().isAuthenticated) {
          try {
            const idToken = await user.getIdToken();
            // Data synchronization handles both complete and partial onboarding context states cleanly
            await get().fetchDashboardContext(idToken);
          } catch (err: any) {
            set({ error: err.message });
          } finally {
            // Guarantee authReady turns true so the loading screens can transition
            set({ authReady: true });
          }
          return;
        }
      }
      
      // Fallback if no user is found or session expired
      set({ profile: null, isAuthenticated: false, isProfileIncomplete: false, targetDashboard: '/userdashboard', authReady: true });
    });
  },

  // 🟢 B. Handle the 30-Minute Inactivity Window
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

  // 🟢 C. Context Data Sync Fetcher (Fixed Variable Scoping & Token Leaks)
  fetchDashboardContext: async (idToken) => {
    set({ isLoading: true, error: null });
    try {
      // 1. Fetch profile first - this is our single critical dependency
      const profileRes = await fetch('/api/users/me', { 
        headers: { 'Authorization': `Bearer ${idToken}` } 
      });

      if (!profileRes.ok) {
        throw new Error(`Profile sync rejected with status code: ${profileRes.status}`);
      }

      const profileData = await profileRes.json();

      // Handle incomplete profiles immediately without touching secondary data flows
      if (profileData.profileIncomplete) {
        set({
          profile: null,
          isProfileIncomplete: true,
          targetDashboard: profileData.navigationContext?.targetDashboard || '/userdashboard',
          isLoading: false
        });
        return;
      }

      // 2. Safely fetch history in isolation so passenger/empty accounts won't crash the boot cycle
      let trips = [];
      try {
        const historyRes = await fetch('/api/rides/history', { 
          headers: { 'Authorization': `Bearer ${idToken}` } 
        });
        
        if (historyRes.ok) {
          const historyData = await historyRes.json();
          trips = historyData.trips || [];
        } else {
          // Log a warning on non-driver accounts instead of throwing a fatal system crash
          console.warn(`Non-fatal ride history resolution bypass (Status: ${historyRes.status})`);
        }
      } catch (historyErr) {
        console.error("Gracefully absorbed secondary data fetch exception:", historyErr);
      }

      // 3. Finalize store hydration smoothly
      set({
        profile: profileData.user,
        isProfileIncomplete: !profileData.navigationContext?.isOnboardingComplete,
        userWallet: `₦${profileData.user?.balance ?? 0}`,
        tripHistory: trips,
        completedRuns: String(trips.filter((t: any) => t.status === 'Completed').length),
        activeTicket: trips[trips.length - 1] || null,
        targetDashboard: profileData.navigationContext?.targetDashboard || '/userdashboard',
        isLoading: false,
        error: null // Reset lingering error states on successful loads
      });

    } catch (err: any) {
      console.error("Fatal system workspace authentication failure:", err);
      set({ 
        error: err.message || "Failed to synchronize profile session context.", 
        isLoading: false, 
        profile: null 
      });
    }
  },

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
  }
}));