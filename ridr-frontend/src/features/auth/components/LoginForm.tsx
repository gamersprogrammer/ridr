import React, { useState } from 'react';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { apiFetch } from '@/lib/api';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useTransitStore } from '@/store/useTransitStore';
import { useToastStore } from '@/store/useToastStore';

interface LoginFormProps {
  onSwitchToSignup: () => void;
  onSuccess: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToSignup, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const showToast = useToastStore.getState().showToast;

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    // 1. Wipe lingering Zustand state from prior session
    useTransitStore.setState({
      profile: null,
      targetDashboard: '/userdashboard',
      activeBuses: [],
      manifestLedger: [],
      tripHistory: [],
      activeTicket: null,
    });

    // 2. Client credential check
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const idToken = await userCredential.user.getIdToken();

    // 3. Set new HttpOnly cookie on FastAPI
    const sessionRes = await apiFetch('/api/auth/session/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });

    if (!sessionRes.ok) throw new Error("Failed to set session cookie.");

    // 4. Hydrate store from the NEW backend cookie
    await useTransitStore.getState().fetchDashboardContext();

    showToast("Login successful.", "success");

    // 5. Navigate cleanly
    onSuccess();

  } catch (err: any) {
    showToast(err.message || "Login failed", "error");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="w-full max-w-md bg-card-surface border border-neutral-100 rounded-3xl p-8 shadow-xl text-center bg-white">
      
      {/* Centered Brand Header */}
      <div className="flex items-center gap-2">
        <span className="font-bold text-xl text-neutral-900 leading-none">
          rid<span className="text-brand-green text-4xl font-black">R</span>
        </span>
      </div>
      
      <h2 className="text-2xl font-semibold text-black mt-4">Welcome Back</h2>
      <p className="text-sm text-neutral-400 font-normal mt-1 mb-8">
        Book your next campus shuttle instantly
      </p>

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

        {/* Dynamic Login Error Render Box */}
        {loginError && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-red-900 animate-in fade-in duration-150">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p className="font-medium">{loginError}</p>
          </div>
        )}

        <Button 
          type="submit" 
          isLoading={loading} 
          className="!w-full !bg-brand-green !text-white !rounded-xl text-xs font-bold py-3 mt-2"
        >
          Access Account
        </Button>
      </form>

      <p className="text-sm text-neutral-500 font-normal mt-6">
        New to the network?{' '}
        <button 
          type="button" 
          onClick={onSwitchToSignup} 
          className="text-brand-green font-bold hover:underline outline-none"
        >
          Create account
        </button>
      </p>
    </div>
  );
};