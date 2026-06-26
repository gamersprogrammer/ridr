import React, { useState } from 'react';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToastStore } from '@/store/useToastStore';

// 🟢 1. Import your Firebase authentication drivers
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../../lib/firebase'; // Ensure this path points directly to your initialization file

interface LoginFormProps {
  onSwitchToSignup: () => void;
  onSuccess: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToSignup, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState(''); // 🟢 State to capture and show auth failures fluidly
  const [loading, setLoading] = useState(false);
  const showToast = useToastStore.getState().showToast;

  // 🟢 2. Updated Async Handler to drive full-stack verification loops
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoading(true);
    
    try {
      // Step A: Exchange credentials with Firebase Auth service clusters
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Step B: Retrieve the secure JWT string to pass to FastAPI
      const idToken = await userCredential.user.getIdToken();

      // Step C: Verify the identity profile status on your server
      const response = await fetch('/api/users/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${idToken}` // Attaches secure bearer token header
        }
      });

      if (!response.ok) {
        throw new Error("Profile verification engine rejected network request.");
      }
      if (response.ok){
        showToast("Login successful. Redirecting...", "success");
      }
      const data = await response.json();

      if (data.profileIncomplete) {
        showToast("Account exists but profile records are incomplete. Please sign up again.", "error");
        // setLoginError("Account exists but profile records are incomplete. Please sign up again.");
        return;
      }

      // 🚀 Execution success milestone triggered
      onSuccess();

    } catch (error: any) {
      console.error("Login engine trace fault:", error);
      
      // Gracefully map user-facing cryptographic rejections
      if (
        error.code === 'auth/wrong-password' || 
        error.code === 'auth/user-not-found' || 
        error.code === 'auth/invalid-credential'
      ) {
        showToast('Invalid campus email address or password sequence.', 'error');
        // setLoginError('Invalid campus email address or password sequence.');
      } else {
        showToast('An error occurred during login.', 'error');
        // setLoginError(error.message || 'The transit network auth gateway rejected the request.');
      }
    } finally {
      showToast("Login process completed.", "info");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-card-surface border border-neutral-100 rounded-3xl p-8 shadow-xl text-center">
      
      {/* Brand Icon logo frame */}
      <div className="flex items-center text-center gap-3 px-2">
        <span className="font-bold text-xl text-neutral-900 block leading-none">
          rid<span className="text-brand-green text-4xl">R</span>
        </span>
      </div>
      
      <h2 className="text-2xl font-semibold text-black mt-4">Welcome Back</h2>
      <p className="text-sm text-neutral-400 font-normal mt-1 mb-8">Book your next campus shuttle instantly</p>

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        
        <Input
          label="Campus Email Address"
          type="email"
          placeholder="username@futo.edu.ng"
          icon={Mail}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (loginError) setLoginError('');
          }}
          required
        />

        <Input
          label="Security Password"
          type="password"
          placeholder="••••••••"
          icon={Lock}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (loginError) setLoginError('');
          }}
          required
        />

        {/* 🟢 DYNAMIC LOGIN ERROR RENDER BOX */}
        {loginError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-red-900 animate-in fade-in duration-150">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p className="font-medium">{loginError}</p>
          </div>
        )}

        <Button type="submit" isLoading={loading} className="mt-2">
          Access Account
        </Button>
      </form>

      <p className="text-sm text-neutral-500 font-normal mt-6">
        New to the network?{' '}
        <button onClick={onSwitchToSignup} className="text-brand-green/90 font-bold hover:underline">
          Create account
        </button>
      </p>
    </div>
  );
};