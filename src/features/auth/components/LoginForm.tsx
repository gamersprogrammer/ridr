import React, { useState } from 'react';
import { Mail, Lock } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface LoginFormProps {
  onSwitchToSignup: () => void;
  onSuccess: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToSignup, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    // Simulate API call to auth service endpoint
    setTimeout(() => {
      setLoading(false);
      onSuccess();
    }, 1200);
  };

  return (
    <div className="w-full max-w-md bg-white border border-neutral-100 rounded-3xl p-8 shadow-xl text-center">
      <div className="w-12 h-12 bg-[#146321] rounded-2xl mx-auto flex items-center justify-center text-white font-black text-xl shadow-md shadow-[#146321]/20">
        ridR
      </div>
      <h2 className="text-2xl font-bold text-neutral-800 mt-4">Welcome Back</h2>
      <p className="text-sm text-neutral-400 mt-1 mb-8">Book your next campus shuttle instantly</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Campus Email Address"
          type="email"
          placeholder="username@futo.edu.ng"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Input
          label="Security Password"
          type="password"
          placeholder="••••••••"
          icon={Lock}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button type="submit" isLoading={loading} className="mt-2">
          Access Account
        </Button>
      </form>

      <p className="text-sm text-neutral-500 mt-6">
        New to the network?{' '}
        <button onClick={onSwitchToSignup} className="text-[#146321] font-bold hover:underline">
          Create account
        </button>
      </p>
    </div>
  );
};