import React, { useState } from 'react';
import { Mail, Lock, User, GraduationCap, UserCheck, Briefcase, Globe, ShieldAlert } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type UserRole = 'student' | 'lecturer' | 'staff';
type EmailType = 'school' | 'personal';

interface SignupFormProps {
  onSwitchToLogin: () => void;
  onSuccess: () => void;
}

export const SignupForm: React.FC<SignupFormProps> = ({ onSwitchToLogin, onSuccess }) => {
  const [role, setRole] = useState<UserRole>('student');
  const [emailType, setEmailType] = useState<EmailType>('school');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [loading, setLoading] = useState(false);

  // Clear errors fluidly when the user changes settings or types
  const handleEmailTypeChange = (type: EmailType) => {
    setEmailType(type);
    setEmail('');
    setEmailError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');
    
    // Strict institutional validation constraint
    if (emailType === 'school' && !email.toLowerCase().endsWith('@futo.edu.ng')) {
      setEmailError('Institutional access requires an address ending in @futo.edu.ng');
      return;
    }

    setLoading(true);
    
    setTimeout(() => {
      setLoading(false);
      onSuccess();
    }, 1500);
  };

  return (
    <div className="w-full max-w-md bg-white border border-neutral-100 rounded-3xl p-8 shadow-xl text-center">
      {/* Brand Icon */}
      <div className="w-12 h-12 bg-[#146321] rounded-2xl mx-auto flex items-center justify-center text-white font-black text-xl shadow-md shadow-[#146321]/20">
        F
      </div>
      <h2 className="text-2xl font-bold text-neutral-800 mt-4">Create Campus Account</h2>
      <p className="text-sm text-neutral-400 mt-1 mb-6">Join the smart transit network</p>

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
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
            Campus Profile Designation
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'student', label: 'Student', icon: GraduationCap },
              { id: 'lecturer', label: 'Lecturer', icon: UserCheck },
              { id: 'staff', label: 'Staff', icon: Briefcase },
            ].map((item) => {
              const Icon = item.icon;
              const isSelected = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRole(item.id as UserRole)}
                  className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border-2 transition text-center duration-150 ${
                    isSelected
                      ? 'border-[#146321] bg-[#146321]/5 text-[#146321] font-bold'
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

        {/* 🟢 NEW: Onboarding Email Option Toggle Segment */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2">
            Authentication Method
          </label>
          <div className="flex bg-neutral-100 p-1 rounded-xl">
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
        <Button type="submit" isLoading={loading} className="mt-2">
          Register Profile
        </Button>
      </form>

      <p className="text-sm text-neutral-500 mt-6">
        Already registered?{' '}
        <button onClick={onSwitchToLogin} className="text-[#146321] font-bold hover:underline">
          Log in
        </button>
      </p>
    </div>
  );
};