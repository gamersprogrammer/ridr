import React, { memo } from 'react';

interface UserStatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  context: string;
}

export const UserStatCard: React.FC<UserStatCardProps> = memo(({ title, value, icon: Icon, context }) => (
  <div className="bg-card-surface border border-neutral-200 rounded-2xl p-5 flex items-center justify-between text-left shadow-xs">
    <div className="space-y-1.5 min-w-0">
      <span className="text-xs font-bold text-neutral-400 tracking-wider block truncate">{title}</span>
      <span className="block text-2xl font-black text-neutral-900 tracking-tight leading-none">{value}</span>
      <span className="block text-[10px] text-neutral-400 font-medium truncate">{context}</span>
    </div>
    <div className="p-3 bg-premium-white border border-neutral-200/60 rounded-xl text-neutral-600 shrink-0">
      <Icon className="w-5 h-5" />
    </div>
  </div>
));

UserStatCard.displayName = 'UserStatCard';

