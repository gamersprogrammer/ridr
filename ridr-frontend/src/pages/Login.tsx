import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LoginForm } from '@/features/auth/components/LoginForm';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  // 🟢 The Single Source of Truth Approach
  const handleLoginSuccess = () => {
    // We intentionally do nothing here!
    // When the user signs in, the global onAuthStateChanged listener in App.tsx
    // automatically detects the user, safely handles the single backend profile sync, 
    // and your <PublicRoute> wrapper instantly pushes them to the correct dashboard.
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-4">
      <LoginForm 
        onSwitchToSignup={() => navigate('/signup')} 
        onSuccess={handleLoginSuccess}
      />
    </div>
  );
};