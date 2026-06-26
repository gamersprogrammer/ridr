import React from 'react';
import { 
  LayoutDashboard, Bus, MessageSquare, Settings, LogOut, Wallet,
} from 'lucide-react';

// 🟢 1. Core Firebase Auth Driver Imports
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase'; // Verify this relative path matches your directory setup
import { useToastStore } from '@/store/useToastStore';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export const AdminSidebar: React.FC<SidebarProps> = ({ currentTab, onTabChange }) => {
  const showToast = useToastStore.getState().showToast;

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'fleet', label: 'Active Buses', icon: Bus },
    { id: 'payments', label: 'Payments', icon: Wallet },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: 3 },
  ];

  // 🟢 2. Senior Sign-Out Handler
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast("Console session closed safely.", "success");
    } catch (err: any) {
      console.error("Failed to cleanly disconnect admin session:", err);
      showToast("Error terminating session. Please refresh your browser.", "error");
    }
  };

  return (
    <aside className="w-64 bg-card-surface border-r border-neutral-200 min-h-screen hidden lg:flex flex-col justify-between p-6 shrink-0 select-none">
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
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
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
      <div className="pt-6 border-t border-neutral-100 space-y-1">
        <button
          type="button"
          className="w-full flex items-center gap-3 py-3 px-4 text-sm font-semibold text-neutral-500 hover:text-neutral-900 rounded-xl outline-none"
        >
          <Settings className="w-4 h-4 text-neutral-400" />
          <span>Settings</span>
        </button>
        
        {/* 🟢 3. Attached click execution event listener directly to button wrapper */}
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 py-3 px-4 text-sm font-semibold text-rose-600 hover:bg-rose-50 rounded-xl outline-none transition-colors duration-150"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Console</span>
        </button>
      </div>
    </aside>
  );
};