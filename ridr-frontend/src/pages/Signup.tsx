import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase'; // Double check this path matches your root alias
import { SignupForm } from '@/features/auth/components/SignupForm';
import { ProfileCreationModal } from '@/features/auth/components/ProfileCreationModal'; // Adjust path if needed
import { useToastStore } from '@/store/useToastStore';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const showToast = useToastStore.getState().showToast;

  // 1. Core structural state channels to feed into the modal layout portal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContext, setModalContext] = useState<{ idToken: string; fullName: string } | null>(null);

  // Step A: Intercept the base account generation success hook from the form 
  const handleSignupSuccess = (idToken: string, fullName: string) => {
    setModalContext({ idToken, fullName });
    setIsModalOpen(true);
  };

  // Step B: Disconnect client state from temporary Firebase login, drop modal, drop routing route
  const handleProfileFinalized = async () => {
    try {
      // ⚠️ Critical: Terminates auto-sign in context initiated by 'createUserWithEmailAndPassword'
      await signOut(auth);
      
      setIsModalOpen(false);
      showToast("Profile activation successful! Proceed to log in.", "success");
      navigate('/login');
    } catch (err) {
      console.error("Post-onboarding session drop exception:", err);
      // Fallback route navigation safely even if sign out errors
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