import React, { useState, memo } from 'react';
import { 
  LayoutDashboard, Car, Wallet, Clock, Settings, LogOut, ChevronLeft, ChevronRight 
} from 'lucide-react';

interface UserSidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export const UserSidebar: React.FC<UserSidebarProps> = memo(({ currentTab, onTabChange }) => {
  // 🟢 State flag managing desktop collapse parameters
  const [isMinimized, setIsMinimized] = useState(false);

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'booking', label: 'Book a Ride', icon: Car },
    { id: 'trips', label: 'My Trips', icon: Clock },
    { id: 'wallet', label: 'Wallet Ledger', icon: Wallet },
  ];

  return (
    <aside className={`
      /* Core Surface Frame Structure */
      bg-card-surface border-r border-neutral-200 flex flex-col justify-between select-none
      fixed inset-y-0 left-0 z-40 min-h-screen
      
      /* 📱 Mobile Drawer Positioning Layout */
      w-64 transform -translate-x-full
      
      /* 💻 Desktop Structural Width Interpolation Physics */
      lg:translate-x-0 lg:static lg:flex transition-all duration-300 ease-in-out
      ${isMinimized ? 'lg:w-20 lg:p-4' : 'lg:w-64 lg:p-6'}
    `}>
      <div className="space-y-8">
        
        {/* 🟢 HEADER COMPARTMENT: Logo Branding + Minimize Toggle Trigger */}
        <div className={`
          flex items-center justify-between px-2 w-full gap-2
          ${isMinimized ? 'lg:flex-col lg:items-center lg:gap-5 lg:px-0' : 'flex-row'}
        `}>
          <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-3 px-2">
        <span className="font-bold text-xl text-neutral-900 block leading-none">rid<span className="text-brand-green text-4xl">R</span></span>
        </div>
            {/* Hidden via lg:hidden style declarations ONLY when desktop minimization activates */}
            <div className={`text-left min-w-0 ${isMinimized ? 'lg:hidden' : 'block animate-in fade-in duration-200'}`}>
            <span className="font-normal text-xs text-neutral-900 block leading-none">user</span>
            <span className="text-[10px] text-brand-green font-normal  tracking-wider mt-1 block">Student Pass</span> 
            </div>
          </div>
        
            
          
          {/* Action Toggle Button Node */}
          <button 
            type="button"
            onClick={() => setIsMinimized(!isMinimized)}
            className="hidden lg:flex w-8 h-8 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors outline-none focus:ring-2 focus:ring-brand-green/20 shrink-0"
            aria-label={isMinimized ? "Expand system navigation sidebar" : "Minimize system navigation sidebar"}
          >
            {isMinimized ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* MAPPED NAVIGATION TRACK LINKS */}
        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const isActive = currentTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                title={isMinimized ? item.label : undefined} // 🟢 Desktop mouse-over helper tooltip
                className={`w-full flex items-center rounded-xl text-sm font-semibold transition-all outline-none ${
                  isMinimized ? 'lg:justify-center lg:px-0 py-3.5' : 'justify-between px-4 py-3'
                } ${
                  isActive 
                    ? 'bg-brand-green text-premium-white shadow-md shadow-brand-green/10' 
                    : 'text-neutral-500 hover:text-brand-green hover:bg-premium-white/60'
                }`}
              >
                <div className={`flex items-center gap-3 min-w-0 ${isMinimized ? 'lg:justify-center' : ''}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className={`truncate ${isMinimized ? 'lg:hidden' : 'block animate-in fade-in duration-200'}`}>
                    {item.label}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* CORE CONTROL PROFILE FOOTER */}
      <div className={`
        pt-6 border-t border-neutral-100 space-y-1
        ${isMinimized ? 'lg:flex lg:flex-col lg:items-center' : 'block'}
      `}>
        <button 
          type="button" 
          title={isMinimized ? "Profile Settings" : undefined}
          className={`w-full flex items-center text-sm font-bold text-neutral-500 hover:text-neutral-900 rounded-xl outline-none ${
            isMinimized ? 'lg:justify-center lg:px-0 py-3.5' : 'gap-3 py-3 px-4'
          }`}
        >
          <Settings className="w-4 h-4 text-neutral-400 shrink-0" />
          <span className={isMinimized ? 'lg:hidden' : 'block animate-in fade-in duration-200'}>Settings</span>
        </button>
        
        <button 
          type="button" 
          title={isMinimized ? "Sign Out" : undefined}
          className={`w-full flex items-center text-sm font-bold text-rose-600 hover:bg-rose-50 rounded-xl outline-none ${
            isMinimized ? 'lg:justify-center lg:px-0 py-3.5' : 'gap-3 py-3 px-4'
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span className={isMinimized ? 'lg:hidden' : 'block animate-in fade-in duration-200'}>Sign Out</span>
        </button>
      </div>

    </aside>
  );
});

UserSidebar.displayName = 'UserSidebar';