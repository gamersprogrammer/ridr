import React, { memo } from 'react';
import { LayoutDashboard, Clock, Wallet, Settings, LogOut } from 'lucide-react';

interface UserSidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export const UserSidebar: React.FC<UserSidebarProps> = memo(({ currentTab, onTabChange }) => {
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'trips', label: 'My Trips', icon: Clock },
    { id: 'wallet', label: 'Wallet Ledger', icon: Wallet },
  ];

  return (
    <aside className="w-64 bg-card-surface border-r border-neutral-200 min-h-screen hidden lg:flex flex-col justify-between p-6 shrink-0 select-none">
      <div className="space-y-8">
        {/* Branding Profile Handle */}
        <div className="flex items-center gap-3 px-2">
        <span className="font-bold text-xl text-neutral-900 block leading-none">rid<span className="text-brand-green text-4xl">R</span></span>
          <div className="text-left">
            <span className="font-normal text-xs text-neutral-900 block leading-none">user</span>
            <span className="text-[10px] text-brand-green font-normal uppercase tracking-wider mt-1 block">Student Pass</span>
          </div>
        </div>

        {/* Navigation Mapping */}
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const isActive = currentTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-semibold transition-all outline-none ${
                  isActive 
                    ? 'bg-brand-green text-premium-white shadow-sm' 
                    : 'text-neutral-500 hover:text-brand-green hover:bg-premium-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Exit Controls Group */}
      <div className="pt-6 border-t border-neutral-100 space-y-1">
        <button type="button" className="w-full flex items-center gap-3 py-3 px-4 text-sm font-semibold text-neutral-500 hover:text-neutral-900 rounded-xl outline-none">
          <Settings className="w-4 h-4 text-neutral-400" />
          <span>Profile Settings</span>
        </button>
        <button type="button" className="w-full flex items-center gap-3 py-3 px-4 text-sm font-semibold text-rose-600 hover:bg-rose-50 rounded-xl outline-none">
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
});

UserSidebar.displayName = 'UserSidebar';