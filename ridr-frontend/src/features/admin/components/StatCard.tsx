import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  trend: string;
  isPositive: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, trend, isPositive }) => {
  return (
    <div className="bg-card-surface border border-neutral-200 rounded-2xl p-5 flex items-center justify-between text-left shadow-soft">
      <div className="space-y-2 min-w-0">
        <span className="text-xs font-normal text-neutral-500 tracking-wider block truncate">
          {title}
        </span>
        <span className="block text-2xl font-bold text-black tracking-tight leading-none">
          {value}
        </span>
        
        {/* Micro Dynamic Trend Indicator Badge */}
        <div className="flex items-center gap-1 mt-1">
          {isPositive ? (
            <span className="inline-flex items-center text-[11px] font-normal text-emerald-700  px-1.5 py-0.5 ">
              <ArrowUpRight className="w-3 h-3 text-emerald-600 mr-0.5" /> {trend}
            </span>
          ) : (
            <span className="inline-flex items-center text-[11px] font-normal text-rose-700  px-1.5 py-0.5 rounded-sm ">
              <ArrowDownRight className="w-3 h-3 text-rose-600 mr-0.5" /> {trend}
            </span>
          )}
          <span className="text-[10px] text-neutral-400 font-medium">vs yesterday</span>
        </div>
      </div>

      <div className="p-3 text-neutral-500 shrink-0">
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
};