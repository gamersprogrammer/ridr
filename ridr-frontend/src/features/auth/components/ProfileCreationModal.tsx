import React, { useState } from 'react';
import { Smartphone, GraduationCap, ShieldCheck, UserCheck, Briefcase, User, Car } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useToastStore } from '@/store/useToastStore';
import { apiFetch } from '@/lib/api'; // 🟢 Centralized cookie-enabled fetch wrapper

type UserRole = 'student' | 'lecturer' | 'staff' | 'driver';

interface ProfileCreationModalProps {
  isOpen: boolean;
  idToken?: string;
  fullName: string;      
  onProfileFinalized: (userData: any) => void;
}

export const ProfileCreationModal: React.FC<ProfileCreationModalProps> = ({
  isOpen,
  idToken,
  fullName: initialFullName,
  onProfileFinalized
}) => {
  const [role, setRole] = useState<UserRole>('student');
  const [fullName, setFullName] = useState(initialFullName);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [campusId, setCampusId] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const showToast = useToastStore.getState().showToast;

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (phoneNumber.trim().length < 11) {
      showToast('Please provide a valid contact phone number.', 'error');
      setLoading(false);
      return;
    }

    try {
      // 🟢 Uses apiFetch: relies on HttpOnly session cookie & passes CSRF headers automatically
      const response = await apiFetch('/api/users/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phoneNumber: phoneNumber.trim(),
          role: role,
          campusId: campusId.trim().toUpperCase()
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Profile verification pipeline rejected payload.");
      }

      const data = await response.json();
      
      showToast("Profile creation completed.", "success");
      onProfileFinalized(data.user);

    } catch (err: any) {
      console.error("Profile payload compilation failure:", err);
      showToast(err.message || "Failed to establish a live profile link with the server.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white border border-neutral-100 rounded-3xl p-8 shadow-2xl text-left transform transition-all duration-200 scale-in">
        
        {/* Header Indicator Context */}
        <div className="mb-6 select-none">
          <span className="text-[10px] font-medium text-black bg-neutral-200 px-2.5 py-1 rounded-sm uppercase tracking-wider">
            Account Initialization
          </span>
          <h3 className="text-xl font-semibold text-neutral-800 mt-2.5">Complete Your Profile</h3>
          <p className="text-xs text-neutral-500 font-base mt-1">
            Configure your institutional details below to map your transit dashboard workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* 1. Dynamic Role Selection Grid */}
          <div>
            <label className="block text-xs font-normal tracking-wider text-neutral-500 mb-2">
              Role Selection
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
                    onClick={() => {
                      setRole(item.id as UserRole);
                      setCampusId('');
                      setError('');
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition duration-150 ${
                      isSelected
                        ? 'border-[#146321] bg-[#146321]/5 text-[#146321] font-normal'
                        : 'border-neutral-100 text-neutral-400 bg-neutral-50 hover:border-neutral-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[11px] tracking-tight">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Full Name Input Verification Field */}
          <Input
            label="Confirm Full Operational Name"
            type="text"
            placeholder="E.g., Valentine Ezeonyeasi"
            icon={User}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          {/* 3. Mobile Communications Phone Field */}
          <Input
            label="Active Phone Number (Drivers Contact)"
            type="tel"
            placeholder="E.g., 08031112222"
            icon={Smartphone}
            value={phoneNumber}
            onChange={(e) => {
              setPhoneNumber(e.target.value);
              if (error) setError('');
            }}
            required
          />

          {/* 4. Contextual Campus Identity Field */}
          <Input
            label={role === 'student' ? "Official Matriculation Number" : "Institutional Staff ID"}
            type="text"
            placeholder={role === 'student' ? "E.g., 2021234567" : "E.g., STF-9432"}
            icon={ShieldCheck}
            value={campusId}
            onChange={(e) => setCampusId(e.target.value)}
            required
          />

          {/* Dynamic Error Status Card */}
          {error && (
            <div className="bg-red-50 border border-red-100 p-3 rounded-xl text-xs text-red-700 font-medium animate-in fade-in duration-150">
              ⚠️ {error}
            </div>
          )}

          {/* Action Execution Button */}
          <Button type="submit" isLoading={loading} className="w-full !bg-[#146321] !text-white mt-2">
            Activate My Dashboard
          </Button>
        </form>
      </div>
    </div>
  );
};