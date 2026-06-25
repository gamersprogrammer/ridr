import React, { useState, memo } from 'react';
import { 
  Bus, CheckCircle2, AlertTriangle, Coins, 
  PlusCircle, User, Phone, RefreshCw, Search,
  Clock, HelpCircle,
  Menu
} from 'lucide-react';

// Core Framework Layout Inclusions
import { AdminSidebar } from '@/features/admin/components/AdminSidebar';
import { StatCard } from '@/features/admin/components/StatCard';
import { RouteDistribution } from '@/features/admin/components/RouteDistribution';
import { DriverChatRoom } from '@/features/admin/components/DriverChatRoom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input'; // 🟢 Importing your premium shared input primitive
import { MobileAdminSidebar } from '@/features/admin/components/MobileAdminSidebar';
import { SolanaTicketVerifier } from '@/features/admin/components/SolanaTicketVerifier';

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
  return (
    <div className="space-y-3 text-left">
      <h3 className="text-xs font-bold  tracking-wider text-neutral-400">
        Deployed Fleet Registry ({buses.length})
      </h3>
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
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-neutral-400" /> {bus.departureTime}</span>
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
  return (
    <div className="space-y-3 text-left">
      <h3 className="text-xs font-bold  tracking-wider text-neutral-400">
        Live Manifest Log & Validation Ledger
      </h3>
      <div className="bg-card-surface border border-neutral-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-400  tracking-wider select-none">
                <th className="py-4 px-6 text-left">Passenger Identity Map</th>
                <th className="py-4 px-6 text-left">Target Vehicle Profile</th>
                <th className="py-4 px-6 text-center">Seat Slot</th>
                <th className="py-4 px-6 text-right">Fare Deduction</th>
                <th className="py-4 px-6 text-center">Accounting Flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-semibold text-neutral-700">
              {ledger.map((row) => {
                const isPaid = row.status === 'Paid';
                return (
                  <tr key={row.id} className="hover:bg-premium-white/50 transition-colors duration-150">
                    <td className="py-4 px-6">
                      <div className="flex flex-col min-w-[150px]">
                        <span className="font-bold text-neutral-900 flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-neutral-400 shrink-0" /> {row.name}
                        </span>
                        <span className="text-[10px] text-neutral-400 font-mono mt-0.5 flex items-center gap-1">
                          <Phone className="w-3 h-3 text-neutral-400 shrink-0" /> {row.phone}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="bg-neutral-100 text-neutral-800 py-1 px-2.5 rounded-md font-bold text-[10px] inline-block max-w-[180px] truncate">
                        {row.bus}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-center font-mono font-black text-brand-green text-sm">{row.seat.toUpperCase()}</td>
                    <td className="py-4 px-6 text-right font-black text-neutral-900 text-sm">{row.amount}</td>
                    <td className="py-4 px-6 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(row.id)}
                        className={`text-[10px] font-black px-3 py-1.5 rounded-lg border transition-all select-none outline-none flex items-center gap-1.5 mx-auto ${
                          isPaid ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200 animate-pulse'
                        }`}
                      >
                        {isPaid ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <HelpCircle className="w-3 h-3 text-amber-600" />}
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

export const CentralDashboard: React.FC = () => {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({ name: '', departureTime: '', price: '₦1200' });
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [registeredBuses, setRegisteredBuses] = useState<RegisteredBus[]>([
    { id: 'bus-01', name: 'Campus Coach 01 (SEET Route)', departureTime: '13:30', availableSeats: 3, totalSeats: 8, price: '₦1200' },
    { id: 'bus-02', name: 'Campus Coach 02 (Ihiagwa Express)', departureTime: '13:40', availableSeats: 6, totalSeats: 8, price: '₦1200' },
  ]);

  const [manifestLedger, setManifestLedger] = useState([
    { id: 'tx-101', name: 'Ezeonyeasi Valentine', phone: '+234 803 123 4567', bus: 'Campus Coach 02', seat: 'BS3', status: 'Paid', amount: '₦1200' },
    { id: 'tx-102', name: 'Chidi Okafor', phone: '+234 812 345 6789', bus: 'Campus Coach 01', seat: 'BS1', status: 'Paid', amount: '₦1200' },
    { id: 'tx-103', name: 'Amadi Blessing', phone: '+234 705 999 8888', bus: 'Campus Coach 02', seat: 'BS5', status: 'Pending', amount: '₦1200' },
  ]);

  const MOCK_ROUTES = [
    { name: 'Ihiagwa Gate ➔ SEET Head', percentage: 45, volume: '124' },
    { name: 'Bank Road ➔ SOSC Complex', percentage: 30, volume: '82' },
    { name: 'FUTO Plaza ➔ Engineering Lab', percentage: 15, volume: '41' },
    { name: 'Choba Link ➔ Senate Building', percentage: 10, volume: '28' },
  ];

  const handleCreateBus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.departureTime) return;
    setIsCreating(true);

    setTimeout(() => {
      const newBus: RegisteredBus = {
        id: `bus-${Date.now()}`,
        name: formData.name,
        departureTime: formData.departureTime,
        availableSeats: 8,
        totalSeats: 8,
        price: formData.price,
      };
      setRegisteredBuses([newBus, ...registeredBuses]);
      setFormData({ name: '', departureTime: '', price: '₦1200' });
      setIsCreating(false);
      alert(`${newBus.name} added to the live fleet system allocation rosters.`);
    }, 1200);
  };

  const togglePaymentStatus = (id: string) => {
    setManifestLedger(prev => prev.map(item => 
      item.id === id ? { ...item, status: item.status === 'Paid' ? 'Pending' : 'Paid' } : item
    ));
  };

  return (
    <div className="min-h-screen bg-premium-white text-neutral-800 antialiased flex">
      
      {/* 1. Dynamic Private Navigation Sidebar Controls */}
      <AdminSidebar currentTab={currentTab} onTabChange={setCurrentTab} />

      <MobileAdminSidebar 
        currentTab={currentTab} 
        onTabChange={setCurrentTab} 
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* 2. Primary Layout Framework Arena */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto max-h-screen">
        
        {/* System Dashboard Topbar Header Panel */}
        <header className="bg-card-surface border-b border-neutral-200 px-6 lg:px-8 py-4 flex items-center justify-between shrink-0 sticky top-0 z-30 gap-4">
          
          {/* 🟢 FIXED: High-contrast Mobile Hamburger Toggle Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="w-10 h-10 flex items-center justify-center text-neutral-600 hover:text-neutral-900 rounded-xl bg-neutral-100/80 border border-neutral-200 lg:hidden shrink-0 transition-colors duration-150 outline-none focus:ring-2 focus:ring-brand-green/20"
            aria-label="Open sidebar menu"
          >
            <Menu className="w-5 h-5 stroke-[2.5]" />
          </button>

          <div className="w-80 hidden sm:block">
            <Input 
              placeholder="Search passengers, passes, indices..."
              icon={Search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="!py-2.5" 
            />
          </div>

          <div className="flex items-center gap-4 ml-auto text-left select-none">
            <div className="h-8 w-px bg-neutral-200" />
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-neutral-100 border border-neutral-200 font-bold rounded-xl flex items-center justify-center text-sm text-neutral-700">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden xs:block">
                <span className="block text-xs font-bold text-neutral-900 leading-none">Martin Septimus</span>
                <span className="block text-[10px] text-neutral-400 font-semibold mt-1">Console Master / Admin</span>
              </div>
            </div>
          </div>
        </header>

        {/* 3. Operational Inner Routing Viewport Switchboard */}
        <div className="p-6 lg:p-8 flex-1">
          
          {/* TAB A: OVERVIEW SUMMARY BOARD LAYOUT */}
          {currentTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="text-left">
                <h1 className="text-2xl font-black text-neutral-900 tracking-tight">System Overview</h1>
                <p className="text-xs text-neutral-400 font-semibold mt-0.5">Real-time control monitoring node updates</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <StatCard title="Completed Runs" value="125" icon={CheckCircle2} trend="+1.35%" isPositive={true} />
                <StatCard title="Active Fleet Vehicles" value={registeredBuses.length} icon={Bus} trend="+3.68%" isPositive={true} />
                <StatCard title="Flagged Transactions" value="2" icon={AlertTriangle} trend="-1.45%" isPositive={false} />
                <StatCard title="Gross System Revenue" value="₦48,600" icon={Coins} trend="+5.94%" isPositive={true} />
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-5 bg-card-surface border border-neutral-200 rounded-2xl p-6 text-left space-y-5 shadow-xs">
                  <div className="flex items-center gap-2 border-b border-neutral-100 pb-3">
                    <PlusCircle className="w-5 h-5 text-brand-green" />
                    <h3 className="font-bold text-sm text-neutral-900 tracking-tight">Deploy New Fleet Shuttles</h3>
                  </div>
                  
                  <form onSubmit={handleCreateBus} className="space-y-4">
                    <Input 
                      label="Shuttle Reference Identifier"
                      placeholder="e.g., Campus Coach 03 (Express Run)"
                      icon={Bus}
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />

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
                    
                    <Button type="submit" isLoading={isCreating} className="!w-full !bg-brand-green !text-premium-white !rounded-xl text-xs font-bold">
                      Deploy Vehicle Now
                    </Button>
                  </form>
                </div>

                <div className="xl:col-span-7 w-full">
                  <RouteDistribution routes={MOCK_ROUTES} />
                  {/* <SolanaTicketVerifier /> */}
                </div>
              </div>

              <PaymentLedger ledger={manifestLedger} onToggleStatus={togglePaymentStatus} />
            </div>
          )}

          {/* TAB B: DEDICATED INDEPENDENT FLEET REGISTRY VIEW PANEL */}
          {currentTab === 'fleet' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <div>
                <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Active Fleet Manager</h1>
                <p className="text-xs text-neutral-400 font-semibold mt-0.5">Manage live vehicle tracks across campus coordinates</p>
              </div>
              <ActiveFleetRegistry buses={registeredBuses} />
            </div>
          )}

          {/* TAB C: FULL-WIDTH STANDALONE TRANSACTION AUDIT VIEW */}
          {currentTab === 'payments' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <div>
                <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Passenger Manifests Ledger</h1>
                <p className="text-xs text-neutral-400 font-semibold mt-0.5">Verify clear accounting flags and contact tracking channels</p>
              </div>
              <PaymentLedger ledger={manifestLedger} onToggleStatus={togglePaymentStatus} />
            </div>
          )}

          {/* TAB D: TEAM BROADCAST COMMUNICATOR THREAD CHAT ROOM */}
          {currentTab === 'messages' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              <div className="text-left">
                <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Driver Communications</h1>
                <p className="text-xs text-neutral-400 font-semibold mt-0.5">Live interconnected team workspace chat terminal</p>
              </div>
              <DriverChatRoom />
            </div>
          )}

        </div>
      </div>
    </div>
  );
};