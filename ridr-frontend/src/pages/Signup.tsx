import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SignupForm } from '@/features/auth/components/SignupForm';
import { ProfileCreationModal } from '@/features/auth/components/ProfileCreationModal';
import { useToastStore } from '@/store/useToastStore';
import { useTransitStore } from '@/store/useTransitStore';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const showToast = useToastStore((state) => state.showToast);
  const fetchDashboardContext = useTransitStore((state) => state.fetchDashboardContext);

  // Core structural state channels to feed into the modal layout portal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContext, setModalContext] = useState<{ idToken: string; fullName: string } | null>(null);

  // Step A: Intercept the base account generation success hook from the form
  const handleSignupSuccess = (idToken: string, fullName: string) => {
    setModalContext({ idToken, fullName });
    setIsModalOpen(true);
  };

  // Step B: Hydrate session context and route to dashboard upon profile completion
  const handleProfileFinalized = async () => {
    try {
      setIsModalOpen(false);
      showToast("Profile activation successful! Welcome to ridR.", "success");

      // 🟢 Re-hydrate user profile & role directly from HttpOnly session cookie
      await fetchDashboardContext();

      // Navigate straight to dashboard using the target returned in store state
      const targetDashboard = useTransitStore.getState().targetDashboard;
      navigate(targetDashboard || '/userdashboard');
    } catch (err) {
      console.error("Post-onboarding session hydration failed:", err);
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-4">
      {/* Conditionally unmount the base signup view card when the onboarding wizard goes active */}
      {!isModalOpen && (
        <SignupForm 
          onSwitchToLogin={() => navigate('/login')} 
          onSuccess={handleSignupSuccess} 
        />
      )}

      {/* Profile Creation Flow Overlay Layer Portal */}
      <ProfileCreationModal
        isOpen={isModalOpen}
        idToken={modalContext?.idToken || ''}
        fullName={modalContext?.fullName || ''}
        onProfileFinalized={handleProfileFinalized}
      />
    </div>
  );
};