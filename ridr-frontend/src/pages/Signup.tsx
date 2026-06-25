import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SignupForm } from '@/features/auth/components/SignupForm';

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-4">
      <SignupForm 
        onSwitchToLogin={() => navigate('/login')} 
        onSuccess={() => navigate('/login')} 
      />
    </div>
  );
};