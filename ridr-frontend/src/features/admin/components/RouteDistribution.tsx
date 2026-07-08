import React, { useMemo } from 'react';
import { useTransitStore } from '../../../store/useTransitStore'; // 🟢 Adjust this relative path to match your store location
import { BarChart3, TrendingUp } from 'lucide-react';

export const RouteDistribution: React.FC = () => {
  // 🟢 Atomically extract the manifest ledger from your global Zustand state
  const manifestLedger = useTransitStore((state) => state.manifestLedger);

  // ⚡ Compute on-chain volumetric loading metrics dynamically from live state
  const computedRoutes = useMemo(() => {
    if (!manifestLedger || manifestLedger.length === 0) return [];

    // 1. Group bookings by their transit path channels (bus line categories)
    const routeMap: Record<string, number> = {};
    manifestLedger.forEach((item) => {
      const routeName = item.bus || "Unassigned Route Run";
      routeMap[routeName] = (routeMap[routeName] || 0) + 1;
    });

    // 2. Find the highest run volume among channels to act as the 100% matrix ceiling baseline
    const totalRuns = manifestLedger.length;
    const volumes = Object.values(routeMap);
    const maxVolume = volumes.length > 0 ? Math.max(...volumes) : 1;

    // 3. Compile and sort routes from highest density volume to lowest
    return Object.entries(routeMap)
      .map(([name, count]) => {
        // Calculate percentage relative to maximum capacity threshold for accurate visual progress tracking
        const percentage = Math.round((count / maxVolume) * 100);
        return {
          name,
          volume: String(count),
          percentage,
        };
      })
      .sort((a, b) => parseInt(b.volume) - parseInt(a.volume));
  }, [manifestLedger]);

  return (
    <div className="bg-card-surface border border-neutral-200 rounded-2xl p-6 text-left space-y-5 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-neutral-100 pb-3 select-none">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-neutral-500" />
          <h3 className="font-semibold text-sm text-black tracking-tight">Popular Transit Channels</h3>
        </div>
        {computedRoutes.length > 0 && (
          <div className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
            <TrendingUp className="w-3 h-3" />
            <span>Live Densities</span>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {computedRoutes.map((route, i) => (
          <div key={i} className="space-y-1.5 animate-in fade-in slide-in-from-bottom-1 duration-200">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-black/70 font-semibold truncate max-w-[180px] sm:max-w-[240px]" title={route.name}>
                {route.name}
              </span>
              <div className="text-right space-x-2 shrink-0 select-none">
                <span className="text-neutral-400 font-normal font-mono">{route.volume} runs</span>
                <span className="text-neutral-500 font-bold">{route.percentage}%</span>
              </div>
            </div>
            
            {/* Custom Track Level Linear Matrix progress indicator */}
            <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
              <div 
                className="h-full bg-brand-green/70 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${route.percentage}%` }}
              />
            </div>
          </div>
        ))}

        {computedRoutes.length === 0 && (
          <div className="text-center py-6 text-xs text-neutral-400 font-medium font-mono select-none">
            Awaiting manifest streaming telemetry data...
          </div>
        )}
      </div>
    </div>
  );
};