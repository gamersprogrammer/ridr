import React, { memo } from 'react';
import { 
  LayoutDashboard, Car, Wallet, Clock, Settings, LogOut, X 
} from 'lucide-react';

interface MobileUserSidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const MobileUserSidebar: React.FC<MobileUserSidebarProps> = memo(({ 
  currentTab, 
  onTabChange, 
  isOpen, 
  onClose 
}) => {
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'booking', label: 'Book a Ride', icon: Car },
    { id: 'trips', label: 'My Trips', icon: Clock },
    { id: 'wallet', label: 'Wallet Ledger', icon: Wallet },
  ];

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
          {/* Identity Mark Branding Row */}
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-brand-green rounded-xl flex items-center justify-center text-premium-white font-black text-lg shadow-xs">
                r
              </div>
              <div className="text-left">
                <span className="font-bold text-base text-neutral-900 block leading-none">ridR Mobile</span>
                <span className="text-[10px] text-brand-green font-bold uppercase tracking-wider mt-1 block">Student Pass</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 outline-none"
              aria-label="Close layout navigation menu panel"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>

          {/* Nav Maps Links Menu */}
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
                  className={`w-full flex items-center gap-3 py-3.5 px-4 rounded-xl text-sm font-bold transition-all outline-none ${
                    isActive 
                      ? 'bg-brand-green text-premium-white shadow-md shadow-brand-green/10' 
                      : 'text-neutral-500 hover:text-brand-green hover:bg-neutral-50'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Account System Dismissals Control Section */}
        <div className="pt-6 border-t border-neutral-100 space-y-1">
          <button type="button" className="w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-bold text-neutral-500 hover:text-neutral-900 outline-none">
            <Settings className="w-4 h-4 text-neutral-400" />
            <span>Profile Settings</span>
          </button>
          <button type="button" className="w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 outline-none">
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

      </aside>
    </div>
  );
});

MobileUserSidebar.displayName = 'MobileUserSidebar';