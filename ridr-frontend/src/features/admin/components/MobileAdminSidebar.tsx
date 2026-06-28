import React, { memo } from 'react';
import { 
  LayoutDashboard, Bus, MessageSquare, Settings, LogOut, Wallet, X 
} from 'lucide-react';

interface MobileAdminSidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
}
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase'; // Verify this relative path matches your directory setup
import { useToastStore } from '@/store/useToastStore';
// import { useActionData } from 'react-router-dom';

export const MobileAdminSidebar: React.FC<MobileAdminSidebarProps> = memo(({ 
  currentTab, 
  onTabChange, 
  isOpen, 
  onClose 
}) => {
  const showToast = useToastStore.getState().showToast
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'fleet', label: 'Active Buses', icon: Bus },
    { id: 'payments', label: 'Payments', icon: Wallet },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: 3 },
  ];

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast("Sign out successfu.", "success")
    } catch (err: any){
      console.log("Sign out unsuccessful:", err)
      showToast("Error signing out.", "error")
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      {/* 🟢 Backdrop Shadow Overlay Mask */}
      <div 
        className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* 🟢 Sliding Structural Canvas Sheet */}
      <aside className="relative w-64 max-w-[80vw] bg-card-surface border-r border-neutral-200 p-6 flex flex-col justify-between select-none h-full shadow-2xl animate-in slide-in-from-left duration-200 ease-in-out">
        
        <div className="space-y-8">
          {/* Header row containing identity logo and exit trigger */}
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <span className="font-bold text-xl text-neutral-900 block leading-none">
                rid<span className="text-brand-green text-4xl">R</span>
              </span>
              <div className="text-left">
                <span className="font-normal text-xs text-neutral-900 block leading-none">admin</span>
                <span className="text-[10px] text-brand-green/80 font-normal tracking-wider mt-1 block">v1.0 Admin</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 outline-none"
              aria-label="Close navigation panel"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          {/* Navigation Links Grid */}
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const isActive = currentTab === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onTabChange(item.id);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between py-3.5 px-4 rounded-xl text-sm font-bold transition-all outline-none ${
                    isActive 
                      ? 'bg-brand-green text-premium-white shadow-md shadow-brand-green/10' 
                      : 'text-neutral-500 hover:text-brand-green hover:bg-neutral-50'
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

        {/* Footer Configurations Panel */}
        <div className="pt-6 border-t border-neutral-100 space-y-1">
          <button type="button" className="w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-bold text-neutral-500 hover:text-neutral-900 outline-none">
            <Settings className="w-4 h-4 text-neutral-400" />
            <span>Settings</span>
          </button>
          <button type="button" onClick={handleSignOut} className="w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 outline-none">
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

      </aside>
    </div>
  );
});

MobileAdminSidebar.displayName = 'MobileAdminSidebar';