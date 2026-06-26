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

// 🟢 Protects internal dashboard workspaces based on backend layout directives
const ProtectedRoute = ({ children, isDriverPage = false }: { children: React.ReactElement; isDriverPage?: boolean }) => {
  const { isAuthenticated, isProfileIncomplete, targetDashboard, isLoading, profile } = useTransitStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isProfileIncomplete) {
    return children; // Global modal handles the lockout overlay configuration
  }

  // 🛡️ CRITICAL: Wait for the backend sync to complete before allowing any routing evaluations
  if (isLoading || !profile) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col items-center justify-center gap-3 select-none">
        <Loader2 className="w-8 h-8 text-[#146321] animate-spin stroke-[2.5]" />
        <span className="text-xs text-neutral-400 font-bold tracking-wider uppercase">
          loading dashboard...
        </span>
      </div>
    );
  }

  // 🏎️ Server-Driven Redirection Enforcement
  // If a user tries to access a driver page but their server target is passenger, kick them out
  if (isDriverPage && targetDashboard !== '/centraldashboard') {
    return <Navigate to={targetDashboard} replace />;
  }

  // If a driver lands on a generic passenger path, intercept and push them to their console home
  if (!isDriverPage && targetDashboard === '/centraldashboard') {
    return <Navigate to="/centraldashboard" replace />;
  }

  return children;
};

// 🟢 Prevents authenticated users from seeing authentication screens prematurely
const PublicRoute = ({ children }: { children: React.ReactElement }) => {
  const { isAuthenticated, isProfileIncomplete, targetDashboard, isLoading, profile } = useTransitStore();

  if (isAuthenticated) {
    if (isProfileIncomplete) {
      return <Navigate to="/userdashboard" replace />;
    }
    
    // Halt layout compilation until the store receives clear navigation instructions from the backend
    if (isLoading || !profile) {
      return (
        <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#146321]" />
        </div>
      );
    }

    // 🚀 Directly route to the precise route specified by your FastAPI server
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

  const handleProfileFinalized = async () => {
    if (auth.currentUser) {
      const token = await auth.currentUser.getIdToken();
      await fetchDashboardContext(token);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col items-center justify-center gap-3 select-none">
        <Loader2 className="w-8 h-8 text-[#146321] animate-spin stroke-[2.5]" />
        <span className="text-xs text-neutral-400 font-bold tracking-wider uppercase">
          Bootstrapping Transit Network...
        </span>
      </div>
    );
  }

  return (
    <>
      <RouterProvider router={router} />
      <Toast />

      <ProfileCreationModal
        isOpen={isAuthenticated && isProfileIncomplete}
        idToken={firebaseToken}
        fullName={auth.currentUser?.displayName || ''}
        onProfileFinalized={handleProfileFinalized}
      />
    </>
  );
};

export default App;