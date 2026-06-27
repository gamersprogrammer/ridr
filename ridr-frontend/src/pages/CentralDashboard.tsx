import React, { useState, memo, useMemo, useEffect, useCallback } from 'react';
import { 
  Bus, CheckCircle2, AlertTriangle, Coins, 
  PlusCircle, User, Phone, Search, Loader2,
  Clock, HelpCircle, Menu, RefreshCw,
  Car
} from 'lucide-react';

// Core Framework Layout Inclusions
import { AdminSidebar } from '@/features/admin/components/AdminSidebar';
import { StatCard } from '@/features/admin/components/StatCard';
import { RouteDistribution } from '@/features/admin/components/RouteDistribution';
import { DriverChatRoom } from '@/features/admin/components/DriverChatRoom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input'; 
import { MobileAdminSidebar } from '@/features/admin/components/MobileAdminSidebar';
import { SolanaTicketVerifier } from '@/features/admin/components/SolanaTicketVerifier';
import { useToastStore } from '@/store/useToastStore';
import { useTransitStore } from '@/store/useTransitStore';
import { auth } from '../lib/firebase';

// Data Structures Contracts
interface RegisteredBus {
  id: string;
  name: string;
  departureTime: string;
  availableSeats: number;
  totalSeats: number;
  price: string;
}

interface ManifestItem {
  id: string;
  name: string;
  phone: string;
  bus: string;
  seat: string;
  status: string;
  amount: string;
}

// ==========================================
// 🚌 SUB-COMPONENT 1: ACTIVE FLEET REGISTRY
// ==========================================
const ActiveFleetRegistry: React.FC<{ buses: RegisteredBus[] }> = memo(({ buses }) => {
  if (buses.length === 0) {
    return (
      <div className="bg-card-surface border border-neutral-200 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center min-h-[195px] h-full justify-center animate-in fade-in duration-200 select-none">
        <div className="w-10 h-10 bg-neutral-50 border border-neutral-100 text-neutral-400 rounded-xl flex items-center justify-center mb-3">
          <Car className="w-4 h-4 stroke-[2.5]" />
        </div>
        <span className="block text-xs font-bold text-black">No Active Shuttle</span>
        <p className="text-[11px] text-neutral-500 max-w-xs mt-1 leading-relaxed">
         No vehicles are currently deployed for live tracking. Deploy a vehicle
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-left">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {buses.map((bus) => {
          const isFull = bus.availableSeats === 0;
          return (
            <div 
              key={bus.id} 
              className="bg-card-surface border border-neutral-200 rounded-2xl p-4 flex items-start gap-4 shadow-xs hover:shadow-md transition-all duration-200"
            >
              <div className={`p-3 rounded-xl shrink-0 ${isFull ? 'bg-neutral-100 text-neutral-400' : 'bg-brand-green/10 text-brand-green'}`}>
                <Bus className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0 flex-1">
                <h4 className="font-bold text-sm text-neutral-900 truncate">{bus.name}</h4>
                <div className="flex items-center gap-2 text-xs font-semibold text-neutral-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-neutral-400" /> {bus.departureTime}
                  </span>
                  <span>•</span>
                  <span className="text-neutral-800">{bus.price}</span>
                </div>
                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md mt-1 border ${isFull ? 'bg-neutral-50 text-neutral-400 border-neutral-200' : 'bg-premium-white text-neutral-600 border-neutral-200'}`}>
                  {isFull ? 'All Seats Allocated' : `${bus.availableSeats} / ${bus.totalSeats} seats open`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
ActiveFleetRegistry.displayName = 'ActiveFleetRegistry';

// ==========================================
// 💳 SUB-COMPONENT 2: PAYMENTS LEDGER
// ==========================================
const PaymentLedger: React.FC<{ ledger: ManifestItem[]; onToggleStatus: (id: string) => void }> = memo(({ ledger, onToggleStatus }) => {
  if (ledger.length === 0) {
    return (
    <div className="bg-card-surface border border-neutral-200 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center min-h-[195px] h-full justify-center animate-in fade-in duration-200 select-none">
      <div className="w-10 h-10 bg-neutral-50 border border-neutral-100 text-neutral-400 rounded-xl flex items-center justify-center mb-3">
        <Clock className="w-4 h-4 stroke-[2.5]" />
      </div>
      <span className="block text-xs font-bold text-black">No Active Shuttle Ticket</span>
      <p className="text-[11px] text-neutral-500 max-w-xs mt-1 leading-relaxed">
        You don't have any active payments. Wait your turn
      </p>
    </div>
    );
  }

  return (
    <div className="space-y-3 text-left">
      <div className="bg-card-surface border border-neutral-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-500 tracking-wider select-none">
                <th className="py-4 px-6 text-left uppercase text-[10px]">Passenger Identity</th>
                <th className="py-4 px-6 text-left uppercase text-[10px]">Target Vehicle</th>
                <th className="py-4 px-6 text-center uppercase text-[10px]">Seat Slot</th>
                <th className="py-4 px-6 text-right uppercase text-[10px]">Fare Deduction</th>
                <th className="py-4 px-6 text-center uppercase text-[10px]">Accounting Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-semibold text-neutral-700 bg-white">
              {ledger.map((row) => {
                const isPaid = row.status === 'Paid';
                return (
                  <tr key={row.id} className="hover:bg-neutral-50/60 transition-colors duration-150">
                    <td className="py-4 px-6">
                      <div className="flex flex-col min-w-[150px]">
                        <span className="font-bold text-neutral-800 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-neutral-400 shrink-0" /> {row.name}
                        </span>
                        <span className="text-[10px] text-neutral-400 font-medium mt-1 flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-neutral-400 shrink-0" /> {row.phone}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-neutral-600 rounded-md font-medium text-[12px] inline-block max-w-[180px] truncate">
                        {row.bus}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center font-black text-[#146321] text-sm">
                      {row.seat.toUpperCase()}
                    </td>
                    <td className="py-4 px-6 text-right font-bold text-neutral-800 text-sm">
                      {row.amount}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(row.id)}
                        className={`text-[11px] font-bold px-3 py-1.5 rounded-xl transition-all select-none outline-none flex items-center gap-1.5 mx-auto border ${
                          isPaid 
                            ? 'text-[#146321] bg-[#146321]/5 border-[#146321]/10' 
                            : 'text-amber-700 bg-amber-50 border-amber-100 animate-pulse'
                        }`}
                      >
                        {isPaid ? <CheckCircle2 className="w-3 h-3 text-[#146321]" /> : <HelpCircle className="w-3 h-3 text-amber-600" />}
                        <span>{row.status}</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});
PaymentLedger.displayName = 'PaymentLedger';

// ==========================================
// 🎛️ MAIN WORKSPACE CONSOLE VIEWPORT
// ==========================================
export const CentralDashboard: React.FC = () => {
  const showToast = useToastStore.getState().showToast;

  // 🟢 Atomically consume compiled lists straight from the store
  const profile = useTransitStore((state) => state.profile);
  const activeBuses = useTransitStore((state) => state.activeBuses);
  const manifestLedger = useTransitStore((state) => state.manifestLedger);
  const isLoading = useTransitStore((state) => state.isLoading);
  const fetchDashboardContext = useTransitStore((state) => state.fetchDashboardContext);
  const deployNewBus = useTransitStore((state) => state.deployNewBus);
  const togglePaymentStatus = useTransitStore((state) => state.togglePaymentStatus);

  // Local UI Presentation States
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isCreating, setIsCreating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [formData, setFormData] = useState({ name: '', departureTime: '', price: '₦1200' });
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const stats = useMemo(() => {
    // A. Count verified bookings
    const completed = manifestLedger.filter(item => item.status === 'Paid').length;

    // B. Count unverified/pending anomaly flags
    const flagged = manifestLedger.filter(item => item.status === 'Pending').length;

    // C. Calculate system collections total from Paid fields
    const revenueSum = manifestLedger
      .filter(item => item.status === 'Paid')
      .reduce((sum, item) => {
        // Strip out currency formatting characters cleanly to isolate numeric values
        const numericFare = parseInt(item.amount.replace(/[^0-9]/g, ''), 10) || 0;
        return sum + numericFare;
      }, 0);

    return {
      completedRuns: String(completed),
      activeFleet: String(activeBuses.length),
      flaggedTransactions: String(flagged),
      grossRevenue: `₦${revenueSum.toLocaleString()}`
    };
  }, [manifestLedger, activeBuses]);
  
  const MOCK_ROUTES = useMemo(() => [
    { name: 'Ihiagwa Gate ➔ SEET Head', percentage: 60, volume: '124' },
    { name: 'Bank Road ➔ SOSC Complex', percentage: 30, volume: '82' },
    { name: 'FUTO Plaza ➔ Engineering Lab', percentage: 40, volume: '41' },
    { name: 'Douglas ➔ Senate Building', percentage: 75, volume: '28' },
  ], []);

  // Real-time Dashboard Filtering 
  const filteredManifest = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return manifestLedger;
    return manifestLedger.filter(item => 
      item.name.toLowerCase().includes(query) || item.bus.toLowerCase().includes(query)
    );
  }, [searchQuery, manifestLedger]);

  const filteredBuses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return activeBuses;
    return activeBuses.filter(bus => bus.name.toLowerCase().includes(query));
  }, [searchQuery, activeBuses]);

  // Handle Manual Refresh
  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    const token = await auth.currentUser?.getIdToken();
    if (token) await fetchDashboardContext(token);
    setIsRefreshing(false);
  };

  // Deploy Shuttle Action Pipeline
  const handleCreateBus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.departureTime.trim()) return;
    setIsCreating(true);

    const token = await auth.currentUser?.getIdToken();
    if (token) {
      const success = await deployNewBus(token, {
        name: formData.name.trim(),
        departureTime: formData.departureTime.trim(),
        price: formData.price
      });
      if (success) {
        setFormData({ name: '', departureTime: '', price: '₦1200' });
        showToast("New vehicle option added to live tracking streams.", "success");
      } else {
        showToast("Failed to register shuttle.", "error");
      }
    }
    setIsCreating(false);
  };

  // Toggle Manifest Check-In Status Action Pipeline
  const handleToggleStatus = async (bookingId: string) => {
    const token = await auth.currentUser?.getIdToken();
    if (token) {
      const success = await togglePaymentStatus(token, bookingId);
      if (!success) showToast("Error synchronizing verification update.", "error");
    }
  };

  return (
    <div className="min-h-screen bg-premium-white text-neutral-800 antialiased flex">
      <AdminSidebar currentTab={currentTab} onTabChange={setCurrentTab} />
      <MobileAdminSidebar currentTab={currentTab} onTabChange={setCurrentTab} isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto max-h-screen">
        <header className="bg-card-surface border-b border-neutral-200 px-6 lg:px-8 py-4 flex items-center justify-between shrink-0 sticky top-0 z-30 bg-white gap-4">
          <button type="button" onClick={() => setIsMobileMenuOpen(true)} className="w-10 h-10 flex items-center justify-center text-neutral-600 lg:hidden">
            <Menu className="w-5 h-5" />
          </button>

          <div className="w-80 hidden sm:block">
            <Input placeholder="Search passengers, passes, indices..." icon={Search} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="!py-2.5" />
          </div>

          <div className="flex items-center gap-4 ml-auto text-left select-none">
            <button type="button" onClick={handleManualRefresh} disabled={isRefreshing || isLoading} className="p-2.5 hover:bg-neutral-100 rounded-xl border border-neutral-200 transition-colors">
              <RefreshCw className={`w-4 h-4 ${isRefreshing || isLoading ? 'animate-spin text-[#146321]' : ''}`} />
            </button>
            <div className="h-8 w-px bg-neutral-200" />
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-neutral-100 border border-neutral-200 font-bold rounded-xl flex items-center justify-center text-sm text-neutral-700">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden xs:block">
                <span className="block text-xs font-bold text-neutral-900 leading-none">{profile?.fullName || "Console Operator"}</span>
                <span className="block text-[10px] text-neutral-400 font-semibold mt-1 uppercase tracking-wider">{profile?.role || "Admin"} Portal</span>
              </div>
            </div>
          </div>
        </header>

        <div className="p-6 lg:p-8 flex-1">
          {currentTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="text-left">
                <h1 className="text-2xl font-semibold text-black tracking-tight">System Overview</h1>
                <p className="text-sm text-neutral-500 font-normal mt-0.5">Real-time control monitoring updates</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <StatCard title="Completed Runs" value={stats.completedRuns} icon={CheckCircle2} trend="+1.35%" isPositive={true} />
                <StatCard title="Active Fleet Vehicles" value={stats.activeFleet} icon={Bus} trend="+3.68%" isPositive={true} />
                <StatCard title="Flagged Transactions" value={stats.flaggedTransactions} icon={AlertTriangle} trend="-1.45%" isPositive={false} />
                <StatCard title="Gross System Revenue" value={stats.grossRevenue} icon={Coins} trend="+5.94%" isPositive={true} />
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-5 bg-card-surface border border-neutral-200 rounded-2xl p-6 text-left space-y-5 bg-white shadow-xs">
                  <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
                    <PlusCircle className="w-5 h-5 text-neutral-500" />
                    <h3 className="font-medium text-sm text-black tracking-tight">Deploy New Fleet Shuttles</h3>
                  </div>
                  
                  <form onSubmit={handleCreateBus} className="space-y-4">
                    <Input label="Shuttle Deployment Name" placeholder="e.g., Campus Coach 03 (Express Run)" icon={Bus} value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                    <div className="grid grid-cols-2 gap-4">
                      <Input label="Departure Clock" placeholder="e.g., 14:10" icon={Clock} value={formData.departureTime} onChange={e => setFormData({ ...formData, departureTime: e.target.value })} />
                      <Input label="Seat Base Fare" value={formData.price} disabled className="!bg-neutral-100 !text-neutral-500 cursor-not-allowed font-bold" />
                    </div>
                    <Button type="submit" isLoading={isCreating} className="!w-full !bg-[#146321] !text-premium-white !rounded-xl text-xs font-bold">Deploy Vehicle Now</Button>
                  </form>
                </div>
                <div className="xl:col-span-7 w-full">
                  <RouteDistribution routes={MOCK_ROUTES} />
                </div>
              </div>

              <PaymentLedger ledger={filteredManifest} onToggleStatus={handleToggleStatus} />
            </div>
          )}

          {currentTab === 'fleet' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <h1 className="text-2xl font-semibold text-black tracking-tight">Track Manager</h1>
              <ActiveFleetRegistry buses={filteredBuses} />
            </div>
          )}

          {currentTab === 'payments' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <h1 className="text-2xl font-semibold text-black tracking-tight">Passenger Logs</h1>
              <SolanaTicketVerifier />
              <PaymentLedger ledger={filteredManifest} onToggleStatus={handleToggleStatus} />
            </div>
          )}

          {currentTab === 'messages' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <h1 className="text-2xl font-semibold text-neutral-900 tracking-tight">Messages</h1>
              <DriverChatRoom />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};