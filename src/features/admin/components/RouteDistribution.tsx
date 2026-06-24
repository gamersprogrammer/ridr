import React from 'react';

interface RouteData {
  name: string;
  percentage: number;
  volume: string;
}

interface RouteDistributionProps {
  routes: RouteData[];
}

export const RouteDistribution: React.FC<RouteDistributionProps> = ({ routes }) => {
  return (
    <div className="bg-card-surface border border-neutral-200 rounded-2xl p-6 text-left space-y-5 shadow-xs">
      <div>
        <h3 className="font-bold text-sm text-neutral-900 tracking-tight">Popular Transit Channels</h3>
        <p className="text-[11px] text-neutral-400 font-medium">Volumetric loading trends across target landmarks</p>
      </div>

      <div className="space-y-4">
        {routes.map((route, i) => (
          <div key={i} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-neutral-700 truncate max-w-[160px]">{route.name}</span>
              <div className="text-right space-x-2 shrink-0">
                <span className="text-neutral-400 font-medium">{route.volume} runs</span>
                <span className="text-brand-green font-bold">{route.percentage}%</span>
              </div>
            </div>
            
            {/* Custom Track Level Linear Matrix bar */}
            <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-brand-green/70 rounded-full transition-all duration-500"
                style={{ width: `${route.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};