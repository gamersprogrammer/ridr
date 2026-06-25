import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LoginForm } from '@/features/auth/components/LoginForm';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-4">
      <LoginForm 
        onSwitchToSignup={() => navigate('/signup')} 
        onSuccess={() => navigate('/userdashboard')} 
      />
    </div>
  );
};