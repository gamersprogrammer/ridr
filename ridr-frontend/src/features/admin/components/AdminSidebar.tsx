import React, { useMemo } from 'react';
import { 
  LayoutDashboard, Bus, MessageSquare, Settings, LogOut, Wallet,
} from 'lucide-react';

// Core Firebase Auth Driver Imports
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase'; 
import { useTransitStore } from '@/store/useTransitStore';
import { useToastStore } from '@/store/useToastStore';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export const AdminSidebar: React.FC<SidebarProps> = ({ currentTab, onTabChange }) => {
  const showToast = useToastStore.getState().showToast;

  // 🟢 1. Grab the reactive unread chat counter directly from your store layer
  // Note: If you haven't explicitly added this to your TransitState interface yet, you can add it as a number
  const unreadCount = useTransitStore((state) => (state as any).unreadCount || 0);

  // 🟢 2. Wrap menu entries in a useMemo hook so it accurately recalculates whenever counts shift
  const menuItems = useMemo(() => [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'fleet', label: 'Active Buses', icon: Bus },
    { id: 'payments', label: 'Payments', icon: Wallet },
    { 
      id: 'messages', 
      label: 'Messages', 
      icon: MessageSquare, 
      // 🟢 Shows badge value only if there are active unread notifications pending
      badge: unreadCount > 0 ? unreadCount : undefined 
    },
  ], [unreadCount]);

  // Sign-Out Lifecycle Handler
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast("Sign out successful.", "success");
    } catch (err: any) {
      console.error("Failed to cleanly disconnect admin session:", err);
      showToast("Error terminating session. Please refresh your browser.", "error");
    }
  };

  const isSettingsActive = currentTab === 'settings';

  return (
    <aside className="w-64 bg-card-surface border-r border-neutral-200 min-h-screen hidden lg:flex flex-col justify-between p-6 shrink-0 select-none bg-white">
      <div className="space-y-8">
        
        {/* Workspace Brand Footprint */}
        <div className="flex items-center gap-3 px-2">
          <span className="font-bold text-xl text-neutral-900 block leading-none">rid<span className="text-brand-green text-4xl">R</span></span>
          <div className="text-left">
            <span className="font-normal text-xs text-neutral-900 block leading-none">admin</span>
            <span className="text-[10px] text-brand-green/80 font-normal tracking-wider mt-1 block">v1.0 Admin</span>
          </div>
        </div>

        {/* Dynamic Private Menu Link Registry */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const isActive = currentTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between py-3 px-4 rounded-xl text-sm font-semibold transition-all outline-none ${
                  isActive 
                    ? 'bg-brand-green text-premium-white shadow-sm' 
                    : 'text-neutral-500 hover:text-brand-green hover:bg-premium-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-md transition-all duration-150 ${
                    isActive ? 'bg-premium-white text-brand-green' : 'bg-brand-green text-premium-white'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* System Footer Core Parameters */}
      <div className="pt-6 space-y-1">
        <button
          type="button"
          onClick={() => onTabChange('settings')}
          className={`w-full flex items-center gap-3 py-3 px-4 text-sm font-semibold rounded-xl outline-none transition-all ${
            isSettingsActive 
              ? 'bg-brand-green text-premium-white shadow-sm' 
              : 'text-neutral-500 hover:text-brand-green hover:bg-premium-white'
          }`}
        >
          <Settings className={`w-4 h-4 shrink-0 ${isSettingsActive ? 'text-premium-white' : 'text-neutral-500'}`} />
          <span>Settings</span>
        </button>
        
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 py-3 px-4 text-sm font-semibold text-rose-600 hover:bg-rose-50 rounded-xl outline-none transition-colors duration-150"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
};