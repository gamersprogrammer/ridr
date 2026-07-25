import React, { useState } from 'react';
import { Mail, Lock, User, GraduationCap, UserCheck, Briefcase, Globe, ShieldAlert, Car } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { apiFetch } from '@/lib/api'; // 🟢 Centralized cookie-enabled fetch wrapper

// Core Firebase Auth Driver Imports
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '../../../lib/firebase'; 
import { useTransitStore } from '@/store/useTransitStore';

type UserRole = 'student' | 'lecturer' | 'staff' | 'driver';
type EmailType = 'school' | 'personal';

interface SignupFormProps {
  onSwitchToLogin: () => void;
  onSuccess: (idToken: string, fullName: string) => void;
}

export const SignupForm: React.FC<SignupFormProps> = ({ onSwitchToLogin, onSuccess }) => {
  const [role, setRole] = useState<UserRole>('student');
  const [emailType, setEmailType] = useState<EmailType>('school');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailTypeChange = (type: EmailType) => {
    setEmailType(type);
    setEmail('');
    setEmailError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');
    
    // Strict institutional validation constraint
    if (emailType === 'school' && !email.toLowerCase().endsWith('@futo.edu.ng')) {
      setEmailError('Institutional access requires an address ending in @futo.edu.ng');
      return;
    }

    setLoading(true);
    
    try {
      // 🟢 Step 0: Flush any stale Zustand state before registering
      useTransitStore.setState({
        profile: null,
        targetDashboard: '/userdashboard',
        activeBuses: [],
        manifestLedger: [],
        tripHistory: [],
        activeTicket: null,
      });

      // Step A: Create Firebase user account
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Step B: Set displayName on Firebase profile metadata
      await updateProfile(userCredential.user, {
        displayName: fullName.trim()
      });

      // Step C: Retrieve initial ID token to initiate session exchange
      const idToken = await userCredential.user.getIdToken();

      // Step D: Exchange ID token for secure HttpOnly session cookie
      const sessionResponse = await apiFetch('/api/auth/session/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idToken }),
      });

      if (!sessionResponse.ok) {
        throw new Error('Failed to establish secure session cookie.');
      }

      // Step E: 🟢 Hydrate Zustand with the new profile state (isProfileIncomplete = true)
      await useTransitStore.getState().fetchDashboardContext();

      // 🚀 Notify parent layout of successful registration
      onSuccess(idToken, fullName);

    } catch (error: any) {
      console.error("Firebase registration validation failure:", error);
      
      if (error.code === 'auth/email-already-in-use') {
        setEmailError('This email address is already registered to a network account.');
      } else if (error.code === 'auth/weak-password') {
        setEmailError('Security policy requires passwords to be at least 6 characters.');
      } else if (error.code === 'auth/invalid-email') {
        setEmailError('The email structure format provided is invalid.');
      } else {
        setEmailError(error.message || 'Onboarding entry exception occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white border border-neutral-100 rounded-3xl p-8 shadow-xl text-center animate-in fade-in duration-200">
      {/* Brand Icon */}
      <div className="flex items-center text-center gap-3 px-2">
        <span className="font-bold text-xl text-neutral-900 block leading-none">
          rid<span className="text-brand-green text-4xl">R</span>
        </span>
      </div>
      <h2 className="text-2xl font-semibold text-black mt-4">Create Campus Account</h2>
      <p className="text-sm text-neutral-400 font-normal mt-1 mb-6">Join the smart transit network</p>

      <form onSubmit={handleSubmit} className="space-y-4 text-left">
        {/* Full Name Input */}
        <Input
          label="Full Name"
          type="text"
          placeholder="E.g., Valentine Chidi"
          icon={User}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        {/* Profile Role Selector */}
        <div>
          <label className="block text-xs font-normal tracking-wider text-neutral-500 mb-2">
            Campus Profile 
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'student', label: 'Student', icon: GraduationCap },
              { id: 'lecturer', label: 'Lecturer', icon: UserCheck },
              { id: 'staff', label: 'Staff', icon: Briefcase },
              { id: 'driver', label: 'Driver', icon: Car },
            ].map((item) => {
              const Icon = item.icon;
              const isSelected = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id as UserRole)}
                  className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition text-center duration-150 outline-none ${
                    isSelected
                      ? 'border-[#146321] bg-[#146321]/5 text-[#146321] font-base'
                      : 'border-neutral-200 text-neutral-500 bg-white hover:border-neutral-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-xs tracking-tight">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Authentication Method Selection */}
        <div>
          <label className="block text-xs font-normal tracking-wider text-neutral-500 mb-2">
            Authentication Method
          </label>
          <div className="flex bg-neutral-100 p-1 rounded-xl select-none">
            <button
              type="button"
              onClick={() => handleEmailTypeChange('school')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg transition-all duration-150 ${
                emailType === 'school'
                  ? 'bg-white text-neutral-800 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              School Email
            </button>
            <button
              type="button"
              onClick={() => handleEmailTypeChange('personal')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg transition-all duration-150 ${
                emailType === 'personal'
                  ? 'bg-white text-neutral-800 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              Personal Email
            </button>
          </div>
        </div>

        {/* Dynamic Email Input Component */}
        <Input
          label={emailType === 'school' ? "Official FUTO Email" : "Personal Email Address"}
          type="email"
          placeholder={emailType === 'school' ? "yourname@futo.edu.ng" : "example@gmail.com"}
          icon={Mail}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (emailError) setEmailError('');
          }}
          error={emailError}
          required
        />

        {/* Password Input */}
        <Input
          label="Security Password"
          type="password"
          placeholder="••••••••"
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {/* Submit Action Block */}
        {emailError && (
          <div className="bg-red-50 border border-red-100 p-3 rounded-xl text-xs text-red-700 font-medium flex items-center gap-2 animate-in fade-in duration-150 select-none">
            <ShieldAlert className="w-4 h-4 shrink-0 text-red-600" />
            <span>{emailError}</span>
          </div>
        )}

        <Button type="submit" isLoading={loading} className="mt-2 !bg-[#146321] !text-white w-full">
          Register Profile
        </Button>
      </form>

      <p className="text-sm text-neutral-500 font-normal mt-6 select-none">
        Already registered?{' '}
        <button onClick={onSwitchToLogin} className="text-brand-green/90 font-bold hover:underline outline-none">
          Log in
        </button>
      </p>
    </div>
  );
};