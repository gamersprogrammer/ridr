import React, { useState, memo, useMemo, useEffect } from 'react';
import { 
  Bus, CheckCircle2, AlertTriangle, Coins, 
  PlusCircle, User, Phone, Search,
  Clock, HelpCircle, Menu, RefreshCw,
  Calendar,
  Star, ChevronLeft, ChevronRight,
  QrCode
} from 'lucide-react';

// Core Framework Layout Inclusions
import { AdminSidebar } from '@/features/admin/components/AdminSidebar';
import { StatCard } from '@/features/admin/components/StatCard';
import { RouteDistribution } from '@/features/admin/components/RouteDistribution';
import { DriverChatRoom } from '@/features/admin/components/DriverChatRoom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input'; 
import { MobileAdminSidebar } from '@/features/admin/components/MobileAdminSidebar';
// import { SolanaTicketVerifier } from '@/features/admin/components/SolanaTicketVerifier';
import { useToastStore } from '@/store/useToastStore';
import { useTransitStore } from '@/store/useTransitStore';
import { auth } from '../lib/firebase';
import { SlidersHorizontal, Trash2} from 'lucide-react';
import { UserSettings } from '@/features/admin/components/UserSettings';
import {QrTicketScanner} from '@/layouts/QrTicketScanner';


// Data Structures Contracts
interface RegisteredBus {
  id: string;
  name: string;
  departureTime: string;
  availableSeats: number;
  route: string;
  totalSeats: number;
  price: string;
  deployedDate: string;
  status?: 'Active' | 'Completed';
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

interface PaymentLedgerProps {
  ledger: ManifestItem[];
  onToggleStatus: (id: string) => void;
  // 🟢 New pagination control props
  currentPage: number;
  hasMore: boolean;
  onNextPage: () => void;
  onPrevPage: () => void;
}
interface ActiveFleetRegistryProps {
  buses: RegisteredBus[];
  onConfigBus?: (id: string) => void;
  onRemoveBus?: (id: string) => void;
  onCompleteBus?: (id: string) => void;
}

// ==========================================
// 🚌 SUB-COMPONENT 1: ACTIVE FLEET REGISTRY
// ==========================================
export const ActiveFleetRegistry: React.FC<ActiveFleetRegistryProps> = memo(({ 
  buses,
  onConfigBus = (id: string) => console.log(`Configuring bus: ${id}`),
  onRemoveBus = (id: string) => console.log(`Removing bus: ${id}`),
  onCompleteBus = (id: string) => console.log(`Completing bus run: ${id}`)
}) => {
  const driverRatings = useTransitStore((state) => state.driverRatings);
  
  if (buses.length === 0) {
    return (
      <div className="bg-card-surface border border-neutral-200 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center min-h-[195px] h-full justify-center animate-in fade-in duration-200 select-none bg-white">
        <div className="w-10 h-10 bg-neutral-50 border border-neutral-100 text-neutral-400 rounded-xl flex items-center justify-center mb-3">
          <Bus className="w-4 h-4 stroke-[2.5]" />
        </div>
        <span className="block text-xs font-bold text-black">No Active Shuttle Deployed</span>
        <p className="text-[11px] text-neutral-500 max-w-xs mt-1 leading-relaxed">
          No vehicles are currently deployed for live tracking. Use the deployment engine panel to launch an outbound coach.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-left">
      {/* Grid wrapper supporting responsively structured card columns to match layout reference image */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {buses.map((bus) => {
          const isFull = bus.availableSeats === 0;

          const currentScore = driverRatings[bus.id] || 5.0;
          const isCompleted = bus.status === 'Completed';

          let displayDate = "Recent Run";
          if (bus.deployedDate) {
            if (typeof bus.deployedDate === 'string') {
              displayDate = bus.deployedDate;
            } else if ((bus.deployedDate as any).seconds) {
              // Handles native Firestore Timestamp conversions
              const jsDate = new Date((bus.deployedDate as any).seconds * 1000);
              displayDate = jsDate.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              });
            }
          }
          
          return (
            <div 
              key={bus.id} 
              className="bg-white border border-neutral-200 rounded-2xl overflow-hidden hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              {/* TOP CONTENT ZONE */}
              <div className="p-5 flex flex-col items-center text-center relative pt-8">
                
                {/* Upper Right Control Actions Row (Matching layout structure image reference) */}
                <div className="absolute top-3 right-4 flex items-center gap-1">
                  
                  {!isCompleted && (
                    <button 
                      onClick={() => onCompleteBus?.(bus.id)}
                      type="button" 
                      title="Mark run as complete"
                      className="p-1.5 hover:bg-emerald-50 rounded-md text-neutral-400 hover:text-emerald-600 transition outline-none"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                  )}
                  <button 
                    onClick={() => onConfigBus(bus.id)}
                    type="button" 
                    className="p-1.5 hover:bg-neutral-100 rounded-md text-neutral-500 hover:text-neutral-600 transition"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => onRemoveBus(bus.id)}
                    type="button" 
                    className="p-1.5 hover:bg-red-50 rounded-md text-neutral-500 hover:text-red-600 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Main Isolated Hex/Circular Logo Slot */}
                <div className={`w-16 h-16 rounded-full flex items-center justify-center border mb-4 transition-transform duration-300 hover:scale-105 ${
                  isFull 
                    ? 'bg-neutral-50 border-neutral-200 text-neutral-400' 
                    : 'bg-card-surface border-brand-green/20 text-neutral-500'
                }`}>
                  <Bus className="w-7 h-7 stroke-[1.75]" />
                </div>

                {/* Text Metadata Block */}
                <div className="space-y-1 w-full px-2">
                  <h4 className="font-bold text-sm text-neutral-900 truncate">{bus.name}</h4>
                  <p className="text-[11px] text-neutral-500 font-medium truncate max-w-full">
                    {bus.route || "Outbound Transit"}
                  </p>
                  <div className="flex items-center justify-center pt-2 select-none">
                    <div className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 ${
                      currentScore >= 4.0 ? 'text-brand-green border-none' : 'text-amber-700'
                    }`}>
                      <Star className="w-3 h-3 fill-current text-yellow-400" />
                      <span>Score: {currentScore || 0} / 5.0</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-1 text-[10px] text-neutral-500 pt-0.5 select-none font-medium">
                    <Calendar className="w-3 h-3 text-neutral-500 shrink-0" />
                    <span>Deployed: {displayDate}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center gap-1.5 pt-2 select-none">
                    {/* 🟢 Status Flag Badge for Completed Runs */}
                    {isCompleted ? (
                      <div className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border bg-neutral-100 text-neutral-500 border-neutral-200">
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                        <span>Concluded</span>
                      </div>
                    ) : null}

                    {/* Performance Rating Score Badge */}
  
                  </div>

              {/* THREE-COLUMN BORDERED METADATA FOOTER ROW */}
              <div className="grid grid-cols-3 border-t border-neutral-100 bg-neutral-50/50 text-center text-[10px] font-bold text-neutral-400 select-none divide-x divide-neutral-100">
                
                {/* Left Segment: Clock */}
                <div className="py-3 px-1 flex flex-col items-center justify-center gap-0.5">
                  <span className="uppercase tracking-wide font-semibold text-[9px] text-neutral-500">Departure</span>
                  <span className="text-black flex items-center gap-1 font-mono font-semibold text-[11px]">
                    <Clock className="w-3 h-3 text-neutral-500 shrink-0" />
                    {bus.departureTime}
                  </span>
                </div>

                {/* Center Segment: Price */}
                <div className="py-3 px-1 flex flex-col items-center justify-center gap-0.5">
                  <span className="uppercase tracking-wide font-semibold text-[9px] text-neutral-500">Base Fare</span>
                  <span className="text-black text-[11px]">
                    {bus.price}
                  </span>
                </div>

                {/* Right Segment: Seats Status */}
                <div className="py-3 px-1 flex flex-col items-center justify-center gap-0.5">
                  <span className="uppercase tracking-wide font-semibold text-[9px] text-neutral-500">Allocation</span>
                  <span className={`text-[10px] tracking-tight ${
                    isCompleted 
                      ? 'text-black font-medium' // 🟢 Muted gray for completed/archived runs
                      : isFull 
                      ? 'text-red-500'                  // 🟢 Bold red notice the moment a live bus fills up
                      : 'text-[#146321]'                // 🟢 Fresh green for active open seats
                  }`}>
                    {isCompleted ? 'Archived' : isFull ? 'Full' : `${bus.availableSeats}/${bus.totalSeats} Open`}
                  </span>
                </div>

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
export const PaymentLedger: React.FC<PaymentLedgerProps> = memo(({ 
  ledger, 
  onToggleStatus,
  currentPage = 1,
  hasMore =  false,
  onNextPage = () => {},
  onPrevPage = () => {}
}) => {
  if (ledger.length === 0) {
    return (
      <div className="bg-card-surface border border-neutral-200 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center min-h-[195px] h-full animate-in fade-in duration-200 select-none">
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
    <div className="space-y-3 text-left animate-in fade-in duration-150">
      <div className="bg-card-surface border border-neutral-200 rounded-2xl overflow-hidden shadow-soft bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-neutral-100 border-b border-neutral-200 font-medium text-black tracking-wider select-none">
                <th className="py-4 px-6 text-left  text-[10px]">Passenger Identity</th>
                <th className="py-4 px-6 text-left  text-[10px]">Target Vehicle</th>
                <th className="py-4 px-6 text-center text-[10px]">Seat Slot</th>
                <th className="py-4 px-6 text-right text-[10px]">Fare Deduction</th>
                <th className="py-4 px-6 text-center text-[10px]">Accounting Flag</th>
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
                          <User className="w-3.5 h-3.5 text-neutral-500 shrink-0" /> {row.name}
                        </span>
                        <span className="text-[10px] text-neutral-500 font-medium mt-1 flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-neutral-500 shrink-0" /> {row.phone}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-black rounded-md font-medium text-[12px] inline-block max-w-[180px] truncate">
                        {row.bus}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center font-medium text-black text-sm">
                      {row.seat.toUpperCase()}
                    </td>
                    <td className="py-4 px-6 text-right font-bold text-neutral-800 text-sm">
                      {row.amount}
                    </td>
                    <td className="py-4 px-6 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(row.id)}
                        className={`text-[12px] font-medium rounded-xl transition-all select-none outline-none flex items-center gap-1.5 mx-auto ${
                          isPaid 
                            ? 'text-[#146321]' 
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

        {/* 🟢 PREMIUM PAGINATION BOTTOM UTILITY BAR */}
        <div className="px-6 py-3.5 flex items-center justify-between select-none">
          <span className="text-[11px] text-neutral-500 font-medium">
            Page: <span className="font-bold text-neutral-800">{currentPage}</span>
          </span>
          
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrevPage}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 transition disabled:opacity-40 disabled:hover:bg-white focus:outline-none"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onNextPage}
              disabled={!hasMore}
              className="p-1.5 rounded-lg border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 transition disabled:opacity-40 disabled:hover:bg-white focus:outline-none"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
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
  const listenToGlobalRatings = useTransitStore((state) => state.listenToGlobalRatings);
  const completeBusRun = useTransitStore((state) => state.completeBusRun); 
  

  // Local UI Presentation States
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isCreating, setIsCreating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [formData, setFormData] = useState({ name: '', route: 'Campus Terminal ➔ Douglas Market', departureTime: '', price: '₦1200' });
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const handleNextPage = () => {
    setCurrentPage((prev) => prev + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const stats = useMemo(() => {
  const completed = manifestLedger.filter(
    (item) => item.status === 'Completed'
  ).length;

  const flagged = manifestLedger.filter((item) => item.status === 'Pending').length;

  // Handles the vehicle tracking safely right here
  const runningFleet = activeBuses.filter((bus) => bus.status === 'Active').length;

  const revenueSum = manifestLedger
    .filter((item) => item.status === 'Paid' || item.status === 'Completed')
    .reduce((sum, item) => {
      const fareString = item.amount || item.fare || "0";
      const numericFare = parseInt(fareString.replace(/[^0-9]/g, ''), 10) || 0;
      return sum + numericFare;
    }, 0);

  return {
    completedRuns: String(completed),
    activeFleet: String(runningFleet), 
    flaggedTransactions: String(flagged),
    grossRevenue: `₦${revenueSum.toLocaleString()}`
  };
}, [manifestLedger, activeBuses]);

  useEffect(() => {
  // Start listening to ratings globally
  const unsubscribeRatings = listenToGlobalRatings();

  // Turn off web-socket channel cleanly on dashboard teardown
  return () => {
    unsubscribeRatings();
  };
}, [listenToGlobalRatings]);
  
  // const MOCK_ROUTES = useMemo(() => [
  //   { name: 'Ihiagwa Gate ➔ SEET Head', percentage: 60, volume: '124' },
  //   { name: 'Bank Road ➔ SOSC Complex', percentage: 30, volume: '82' },
  //   { name: 'FUTO Plaza ➔ Engineering Lab', percentage: 40, volume: '41' },
  //   { name: 'Douglas ➔ Senate Building', percentage: 75, volume: '28' },
  // ], []);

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
    await fetchDashboardContext();
    setIsRefreshing(false);
  };

  // Deploy Shuttle Action Pipeline
  const handleCreateBus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.departureTime.trim() || !formData.route.trim()) return;
    setIsCreating(true);

    const formattedDeploymentDate = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

    const success = await deployNewBus({
      name: formData.name.trim(),
      departureTime: formData.departureTime.trim(),
      route: formData.route.trim(),
      price: formData.price,
      deployedDate: formattedDeploymentDate
    });

    if (success) {
      setFormData({ name: '', route: '', departureTime: '', price: '₦1200' });
      showToast("New vehicle option added to live tracking streams.", "success");
    } else {
      showToast("Failed to register shuttle.", "error");
    }
    setIsCreating(false);
  };

  // Toggle Manifest Check-In Status Action Pipeline
  const handleToggleStatus = async (bookingId: string) => {
    const success = await togglePaymentStatus(bookingId);
    if (!success) showToast("Error synchronizing verification update.", "error");
  };

  return (
    <div className="min-h-screen bg-light-background text-black antialiased flex">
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
                <div className="xl:col-span-5 bg-card-surface border border-neutral-200 rounded-2xl p-6 text-left space-y-5 bg-white shadow-soft  ">
                  <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
                    <PlusCircle className="w-5 h-5 text-neutral-500" />
                    <h3 className="font-medium text-sm text-black tracking-tight">Deploy New Fleet Shuttles</h3>
                  </div>
                  
                  <form onSubmit={handleCreateBus} className="space-y-4">
                    {/* Shuttle Fleet Identifier Name */}
                    <Input 
                      label="Shuttle Deployment Name" 
                      placeholder="e.g., Campus Coach 03 (Express Run)" 
                      icon={Bus} 
                      value={formData.name} 
                      onChange={e => setFormData({ ...formData, name: e.target.value })} 
                    />

                    {/* Standardized Dropdown for RouteDistribution Analytics Tracking */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-base text-neutral-500 tracking-wider select-none">
                        Destinations
                      </label>
                      <div className="relative">
                        <select
                          value={formData.route}
                          onChange={e => setFormData({ ...formData, route: e.target.value })}
                          className="w-full bg-[#f9fafb] border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-800 font-base focus:border-[#146321] focus:bg-white outline-none appearance-none transition-all cursor-pointer shadow-2xs"
                        >
                          <option value="Campus Terminal ➔ Douglas Market">Douglas Market Hub</option>
                          <option value="Campus Gate ➔ Owerri Control Post">Owerri Control Post</option>
                          <option value="FUTO ➔ Ihiagwa / Bank Road">Ihiagwa Junction / Bank Road</option>
                          <option value="Campus ➔ Nekede / Obinze Axis">Nekede / Obinze Axis</option>
                        </select>
                        
                        {/* Subtle native select dropdown arrow indicator overlay */}
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-neutral-400">
                          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Metadata Matrix Grid Layout */}
                    <div className="grid grid-cols-2 gap-4">
                      <Input 
                        label="Departure Clock" 
                        placeholder="e.g., 14:10" 
                        icon={Clock} 
                        value={formData.departureTime} 
                        onChange={e => setFormData({ ...formData, departureTime: e.target.value })} 
                      />
                      <Input 
                        label="Seat Base Fare" 
                        value={formData.price} 
                        disabled 
                        className="!bg-neutral-100 !text-neutral-500 cursor-not-allowed font-bold" 
                      />
                    </div>

                    <Button 
                      type="submit" 
                      isLoading={isCreating} 
                      className="!w-full !bg-[#146321] !text-premium-white !rounded-xl text-xs font-bold"
                    >
                      Deploy Vehicle Now
                    </Button>
                  </form>
                </div>
                <div className="xl:col-span-7 w-full">
                  <RouteDistribution />
                </div>
              </div>

              <PaymentLedger ledger={filteredManifest} onToggleStatus={handleToggleStatus}
                currentPage={currentPage}
                hasMore={hasMore}
                onNextPage={handleNextPage}
                onPrevPage={handlePrevPage}/>
            </div>
          )}

          {currentTab === 'fleet' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <h1 className="text-2xl font-semibold text-black tracking-tight">Track Manager</h1>
              <ActiveFleetRegistry 
                buses={filteredBuses}  
                onCompleteBus={async (id) => {
                  // 🟢 Passes the callback parameter 'id' directly to completeBusRun
                  const success = await completeBusRun(id);
                  if (success) {
                    showToast("Outbound corridor run marked as successfully complete.", "success");
                  } else {
                    showToast("Could not modify vehicle lifecycle state.", "error");
                  }
                }}
              />
            </div>
          )}
          {currentTab === 'payments' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <h1 className="text-2xl font-semibold text-black tracking-tight">Passenger Logs</h1>
              <Button
                type="button"
                variant="primary"
                onClick={() => setIsScannerOpen(true)}
                className="w-full md:w-auto px-5 py-3 bg-[#146321] hover:bg-[#0f4d1a] font-semibold text-xs rounded-2xl transition flex items-center justify-center gap-2 active:scale-95 focus:outline-none"
              >
                <QrCode className="w-4 h-4 stroke-[2.5]" />
                <span>Verify Passenger Ticket</span>
              </Button>
              {/* <SolanaTicketVerifier /> */}
              <PaymentLedger ledger={filteredManifest} onToggleStatus={handleToggleStatus}
                currentPage={currentPage}
                hasMore={hasMore}
                onNextPage={handleNextPage}
                onPrevPage={handlePrevPage}/>
            </div>
          )}

          {currentTab === 'messages' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <h1 className="text-2xl font-semibold text-neutral-900 tracking-tight">Messages</h1>
              <DriverChatRoom />
            </div>
          )}
          {currentTab === 'settings' && (
            <UserSettings />
          )}
        </div>
      </div>
      <QrTicketScanner 
        isOpen={isScannerOpen} 
        onClose={() => setIsScannerOpen(false)} 
      />
    </div>
  );
};