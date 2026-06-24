import React from 'react';
import { 
  LayoutDashboard, Bus, ShieldCheck, BarChart3, 
  MessageSquare, Settings, LogOut, Wallet,
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export const AdminSidebar: React.FC<SidebarProps> = ({ currentTab, onTabChange }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'fleet', label: 'Active Buses', icon: Bus },
    { id: 'payments', label: 'Payments', icon: Wallet },
    // { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: 3 },
  ];

  return (
    <aside className="w-64 bg-card-surface border-r border-neutral-200 min-h-screen hidden lg:flex flex-col justify-between p-6 shrink-0 select-none">
      <div className="space-y-8">
        
        {/* Workspace Brand Footprint */}
        <div className="flex items-center gap-3 px-2">
          <span className="font-bold text-xl text-neutral-900 block leading-none">rid<span className="text-brand-green text-4xl">R</span></span>
          <div className="text-left">
            <span className="font-normal text-xs text-neutral-900 block leading-none">admin</span>
            <span className="text-[10px] text-brand-green/80 font-normal uppercase tracking-wider mt-1 block">v1.0 Admin</span>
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
        <button
          type="button"
          className="w-full flex items-center gap-3 py-3 px-4 text-sm font-semibold text-rose-600 hover:bg-rose-50 rounded-xl outline-none"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Console</span>
        </button>
      </div>
    </aside>
  );
};