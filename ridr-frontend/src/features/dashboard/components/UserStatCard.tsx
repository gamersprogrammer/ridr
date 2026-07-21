import React, { memo } from 'react';

interface UserStatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  context: string;
}

export const UserStatCard: React.FC<UserStatCardProps> = memo(({ title, value, icon: Icon, context }) => (
  <div className="bg-card-surface border border-neutral-200 rounded-2xl p-5 flex items-center justify-between text-left shadow-soft">
    <div className="space-y-1.5 min-w-0">
      <span className="text-xs font-normal text-neutral-500 tracking-wider block ">{title}</span>
      <span className="block text-2xl font-bold text-black tracking-tight leading-none">{value}</span>
      <span className="block text-[10px] text-neutral-400 font-medium truncate">{context}</span>
    </div>
    <div className="p-3 text-neutral-500 shrink-0">
      <Icon className="w-5 h-5" />
    </div>
  </div>
));

UserStatCard.displayName = 'UserStatCard';

