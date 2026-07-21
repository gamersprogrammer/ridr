import React, { useState, useEffect } from 'react';
import { MailWarning, ArrowRight, RefreshCw } from 'lucide-react';
import { auth } from '../../lib/firebase'; // Adjust to your local firebase client path
import { apiFetch } from '@/lib/api';

interface UserProfileData {
  createdAt: string; // ISO string stored from backend
  emailVerified: boolean;
}

export const VerificationAlertBanner: React.FC<{ profile: UserProfileData | null }> = ({ profile }) => {
  const [showBanner, setShowBanner] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!profile || profile.emailVerified) {
      setShowBanner(false);
      return;
    }

    // Check account registration age
    const createdDate = new Date(profile.createdAt);
    const currentDate = new Date();
    const differenceInTime = currentDate.getTime() - createdDate.getTime();
    const differenceInDays = differenceInTime / (1000 * 3600 * 24);

    // 🟢 Display the warning card if the account is older than 3 days
    if (differenceInDays >= 3) {
      setShowBanner(true);
    }
  }, [profile]);

const handleResendVerification = async () => {
    setResending(true);
    try {
      // 🟢 Uses apiFetch: relies on HttpOnly session cookie & attaches X-CSRF-Token automatically
      const response = await apiFetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to trigger email verification dispatch.");
      }

      alert("A fresh verification email has been dispatched to your school inbox!");
    } catch (err: any) {
      console.error("Verification trigger failed", err);
      alert(err.message || "Could not request email verification.");
    } finally {
      setResending(false);
    }
  };

  if (!showBanner) return null;

  return (
    <div className="mx-auto max-w-5xl mb-4 px-4 animate-in slide-in-from-top duration-300">
      <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 bg-amber-100 border border-amber-200 text-amber-700 rounded-xl flex items-center justify-center shrink-0 mt-0.5 md:mt-0">
            <MailWarning className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-neutral-900">Verify Your Institutional Email</h4>
            <p className="text-[11px] text-neutral-600 mt-0.5 leading-relaxed">
              Your account registration is currently unverified. To protect campus transit safety networks and secure ride-booking paths to outbound axes, please verify your email address.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
          <button
            type="button"
            onClick={handleResendVerification}
            disabled={resending}
            className="text-[11px] font-bold px-3 py-2 text-amber-800 hover:bg-amber-100/50 rounded-xl transition flex items-center gap-1.5 focus:outline-none disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${resending ? 'animate-spin' : ''}`} />
            <span>Resend Link</span>
          </button>
          
          <button
            type="button"
            onClick={() => window.open('https://mail.google.com', '_blank')}
            className="text-[11px] font-bold px-3 py-2 bg-amber-700 text-white hover:bg-amber-800 rounded-xl transition flex items-center gap-1.5 shadow-xs focus:outline-none"
          >
            <span>Open Inbox</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};