import React, { useEffect, useState } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { auth } from './lib/firebase'; // Verify path matches your setup

// Page Views Matrix
import { UserDashboard } from '@/pages/Dashboard';
import { LoginPage } from '@/pages/Login';
import { SignupPage } from '@/pages/Signup';
import { LandingPage } from '@/pages/LandingPage';
import { BookARide } from '@/pages/BookARide';
import { CentralDashboard } from '@/pages/CentralDashboard';
import { Toast } from '@/components/ui/Toast';

// Components & Global Store Elements
import { ProfileCreationModal } from '@/features/auth/components/ProfileCreationModal';
import { useTransitStore } from './store/useTransitStore';
import { OtpVerificationModal } from './layouts/OtpVerificationModal';

// 🟢 Protects internal dashboard workspaces based on backend layout directives
const ProtectedRoute = ({ children, isDriverPage = false }: { children: React.ReactElement; isDriverPage?: boolean }) => {
  const { isAuthenticated, isProfileIncomplete, targetDashboard, isLoading, error, profile } = useTransitStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isProfileIncomplete) {
    return children; 
  }

  // Handle active background processing states
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col items-center justify-center gap-3 select-none">
        <Loader2 className="w-8 h-8 text-[#146321] animate-spin stroke-[2.5]" />
        <span className="text-xs text-neutral-500 font-medium tracking-wider">
          Loading...
        </span>
      </div>
    );
  }

  // 🛡️ Error Fallback State Guard: Breaks the infinite loading spinner trap if network fails
  if (error && !profile) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col items-center justify-center p-4 text-center">
        <div className="bg-red-50 border border-red-100 p-6 rounded-2xl max-w-md shadow-xs">
          <p className="text-sm font-bold text-red-800">Workspace Sync Blocked</p>
          <p className="text-xs text-red-600 mt-1.5 font-medium">{error}</p>
          <button 
            onClick={() => { import('firebase/auth').then(m => m.signOut(auth)); window.location.reload(); }}
            className="mt-4 inline-block bg-white border border-red-200 text-xs text-neutral-700 font-bold px-4 py-2 rounded-xl shadow-xs hover:bg-neutral-50"
          >
            Sign Out & Retry Connection
          </button>
        </div>
      </div>
    );
  }

  // If loading finished and there is no profile or error, fall back cleanly to login
  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  if (isDriverPage && targetDashboard !== '/centraldashboard') {
    return <Navigate to={targetDashboard} replace />;
  }

  if (!isDriverPage && targetDashboard === '/centraldashboard') {
    return <Navigate to="/centraldashboard" replace />;
  }

  return children;
};

// 🟢 FIXED: PublicRoute updated with the same explicit error state boundaries
const PublicRoute = ({ children }: { children: React.ReactElement }) => {
  const { isAuthenticated, isProfileIncomplete, targetDashboard, isLoading, error, profile } = useTransitStore();

  if (isAuthenticated) {
    if (isProfileIncomplete) {
      return <Navigate to="/userdashboard" replace />;
    }
    
    if (isLoading) {
      return (
        <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#146321]" />
        </div>
      );
    }

    // Bypass redirect rules if an initialization error occurred
    if (error && !profile) {
      return children;
    }

    return <Navigate to={targetDashboard} replace />;
  }

  return children;
};
const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  {
    path: '/book-a-ride',
    element: <ProtectedRoute><BookARide /></ProtectedRoute>,
  },
  {
    path: '/userdashboard',
    // Flagged explicitly as a passenger component frame
    element: <ProtectedRoute isDriverPage={false}><UserDashboard /></ProtectedRoute>,
  },
  {
    path: '/centraldashboard',
    // Flagged explicitly as a driver component frame
    element: <ProtectedRoute isDriverPage={true}><CentralDashboard /></ProtectedRoute>,
  },
  {
    path: '/login',
    element: <PublicRoute><LoginPage /></PublicRoute>,
  },
  {
    path: '/signup',
    element: <PublicRoute><SignupPage /></PublicRoute>,
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

export const App: React.FC = () => {
  const { authReady, isAuthenticated, isProfileIncomplete, initAuthListener, fetchDashboardContext } = useTransitStore();
  const [firebaseToken, setFirebaseToken] = useState<string>('');
  
  // 🟢 2. State to control the visibility of the OTP process step
  const [isOtpOpen, setIsOtpOpen] = useState<boolean>(false);

  // Fire the auth handshake listener exactly once when the entire browser tab boots up
  useEffect(() => {
    initAuthListener();
  }, [initAuthListener]);

  // Resolve secure Firebase token context reactively when onboarding flags drop true
  useEffect(() => {
    if (isAuthenticated && isProfileIncomplete && auth.currentUser) {
      auth.currentUser.getIdToken().then((token) => setFirebaseToken(token));
    }
  }, [isAuthenticated, isProfileIncomplete]);

  // 🟢 3. Re-wired: Triggered immediately when profile submission hits a 200 OK success block
  const handleProfileFinalized = async () => {
    if (auth.currentUser) {
      const token = await auth.currentUser.getIdToken();
      // Fetch the dashboard context so your database state hydrates behind the scenes
      await fetchDashboardContext(token);
      
      // Open the OTP Modal overlay immediately instead of reloading the viewport page
      setIsOtpOpen(true);
    }
  };

  // 🟢 4. Triggered once the passenger enters the valid 6-digit code matching their inbox
  const handleOtpVerifiedSuccess = () => {
    // Everything is cleared! Safely force a complete cache refresh to route them to the dashboard 
    window.location.reload();
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col items-center justify-center gap-3 select-none">
        <Loader2 className="w-8 h-8 text-[#146321] animate-spin stroke-[2.5]" />
        <span className="text-xs text-neutral-500 font-medium tracking-wider">
          Loading...
        </span>
      </div>
    );
  }

  return (
    <>
      <RouterProvider router={router} />
      <Toast />

      {/* Profile Modal Layer */}
      <ProfileCreationModal
        isOpen={isAuthenticated && isProfileIncomplete && !isOtpOpen} // 🟢 Modified: Closes automatically when OTP step activates
        idToken={firebaseToken}
        fullName={auth.currentUser?.displayName || ''}
        onProfileFinalized={handleProfileFinalized}
      />

      {/* 🟢 5. Injected OTP Modal Layer */}
      <OtpVerificationModal
        isOpen={isOtpOpen}
        onClose={() => setIsOtpOpen(false)} // Allows them to close it and review their dashboard freely
        userEmail={auth.currentUser?.email || 'passenger@futo.edu.ng'}
        onVerificationSuccess={handleOtpVerifiedSuccess}
      />
    </>
  );
};

export default App;