import React, { useEffect, useState } from 'react';
import { db, auth } from '@/lib/firebase'; // Adjust relative path to your Firebase setup
import { doc, onSnapshot } from 'firebase/firestore';
import { User, Mail, Phone, ShieldCheck, Calendar, Loader2, AlertCircle, Settings } from 'lucide-react';

interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  role: string;
  joinedDate?: any; // Can handle strings or Firestore timestamps
}

export const UserSettings: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 1. Monitor the Firebase Auth state to get the active user's UID
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        // 2. Open a real-time Firestore stream targeting the individual user document
        const docRef = doc(db, 'users', user.uid);
        
        const unsubscribeSnapshot = onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            
            // Format date field safely if it comes back as a Firestore timestamp
            let displayDate = "Recent Member";
            if (data.joinedDate) {
              if (typeof data.joinedDate === 'string') {
                displayDate = data.joinedDate;
              } else if (data.joinedDate.seconds) {
                displayDate = new Date(data.joinedDate.seconds * 1000).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                });
              }
            }

            setProfile({
              fullName: data.fullName || data.name || 'Console Operator',
              email: data.email || user.email || 'No email registered',
              phone: data.phone || 'No phone flagged',
              role: data.role || 'Operator',
              joinedDate: displayDate
            });
          } else {
            setError("Profile document not found in database registry walls.");
          }
          setLoading(false);
        }, (err) => {
          console.error("Firestore sync error:", err);
          setError("Failed to stream account metadata security cleared contexts.");
          setLoading(false);
        });

        return () => unsubscribeSnapshot();
      } else {
        setError("No authenticated operator session detected.");
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3 font-sans">
        <Loader2 className="w-6 h-6 animate-spin text-[#146321]" />
        <p className="text-xs text-neutral-400 font-medium font-mono">Syncing secure operator profile...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-md mx-auto mt-10 bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3 text-xs text-red-900 font-sans">
        <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
        <div>
          <h4 className="font-bold uppercase tracking-wider text-red-900 mb-1">Registry Connection Defect</h4>
          <p>{error || "An unexpected processing barrier occurred."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto text-left font-sans animate-in fade-in duration-200">
      {/* Tab Header Zone */}
      <div className="border-b border-neutral-200 pb-4 select-none">
        <h1 className="text-2xl font-semibold text-black tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-neutral-400" />
          <span>Account Settings</span>
        </h1>
        <p className="text-sm text-neutral-500 font-normal mt-0.5">Verified structural configuration data properties</p>
      </div>

      {/* Unified Google Card Layout Frame */}
      <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xs">
        
        {/* TOP COMPONENT BODY: Centered Identity Medallion */}
        <div className="p-8 flex flex-col items-center text-center bg-white border-b border-neutral-100 relative">
          
          {/* Circular Profile Token Ring */}
          <div className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-brand-green/20 text-[#146321] flex items-center justify-center shadow-2xs mb-4 select-none">
            <User className="w-9 h-9 stroke-[1.75]" />
          </div>

          <div className="space-y-1 w-full max-w-sm">
            <h2 className="font-bold text-base text-neutral-900 tracking-tight">{profile.fullName}</h2>
            
            {/* System Security Clearance Badge */}
            <div className="inline-flex items-center gap-1 bg-neutral-100 border border-neutral-200/60 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-600 select-none">
              <ShieldCheck className="w-3 h-3 text-[#146321]" />
              <span>{profile.role} Access</span>
            </div>
          </div>
        </div>

        {/* METADATA GRID CONTAINER (Read-Only Form Properties) */}
        <div className="p-6 bg-[#f9fafb]/50 grid grid-cols-1 sm:grid-cols-2 gap-5 border-b border-neutral-100">
          
          {/* Email Information Data Field */}
          <div className="space-y-1">
            <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider select-none">
              Registered Email Path
            </span>
            <div className="flex items-center gap-2.5 bg-white border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-800 font-semibold shadow-2xs">
              <Mail className="w-4 h-4 text-neutral-400 shrink-0" />
              <span className="truncate">{profile.email}</span>
            </div>
          </div>

          {/* Telephone Number Data Field */}
          <div className="space-y-1">
            <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider select-none">
              Contact Phone Baseline
            </span>
            <div className="flex items-center gap-2.5 bg-white border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-800 font-mono font-bold shadow-2xs">
              <Phone className="w-4 h-4 text-neutral-400 shrink-0" />
              <span>{profile.phone}</span>
            </div>
          </div>

        </div>

        {/* COMPONENT FOOTER ROW (Contextual Metadata Stamp) */}
        <div className="bg-neutral-50 px-6 py-3.5 flex items-center justify-between text-[10px] text-neutral-400 font-bold select-none">
          <span className="uppercase tracking-wider">System Authorization Log</span>
          <div className="flex items-center gap-1 font-medium text-neutral-500">
            <Calendar className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <span>Profile Instantiated: {profile.joinedDate}</span>
          </div>
        </div>

      </div>
    </div>
  );
};