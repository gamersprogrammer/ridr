import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Car, Wallet, Clock, CheckCircle2, Search, User, Menu 
} from 'lucide-react';

// Isolated Structural Module Dependencies
import { UserSidebar } from '@/features/dashboard/components/UserSidebar';
import { MobileUserSidebar } from '@/features/dashboard/components/MobileUserSidebar';
import { UserStatCard } from '@/features/dashboard/components/UserStatCard';
import { ActiveTicketToken } from '@/features/dashboard/components/ActiveTicketToken';
import { WalletTopUp } from '@/features/dashboard/components/WalletTopup';
import { TripHistoryLedger, HistoricTrip } from '@/features/dashboard/components/TripHistoryLedger';

// 🟢 Import your existing ride booking view components
import { BookARide } from '@/pages/BookARide'; // Or point to wherever your core booking layout resides

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Footer } from '@/components/common/Footer';

export const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [currentTab, setCurrentTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [userWallet, setUserWallet] = useState('₦2,400');
  const [activeTicket] = useState({
    ticketId: 'FUTO-0943-BS3',
    busName: 'Campus Coach 02',
    route: 'Ihiagwa Gate Terminal ➔ SEET Head Complex',
    seat: 'BS3',
    time: '13:40',
    driverPhone: '+234 803 111 2222'
  });

  const [tripHistory] = useState<HistoricTrip[]>([
    { id: 't-901', date: '2026-06-22', route: 'Ihiagwa Gate ➔ SEET Head', busName: 'Campus Coach 02', seat: 'BS4', fare: '₦1200', status: 'Completed' },
    { id: 't-902', date: '2026-06-19', route: 'Bank Road ➔ SOSC Complex', busName: 'Campus Coach 01', seat: 'BS1', fare: '₦1200', status: 'Completed' },
    { id: 't-903', date: '2026-06-15', route: 'FUTO Plaza ➔ Engineering Lab', busName: 'Staff Shuttle', seat: 'BS6', fare: '₦1300', status: 'Canceled' },
  ]);

  const handleApplyVoucherCode = (pin: string) => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        setUserWallet('₦4,400'); 
        alert('Voucher verification cleared! ₦2,000 applied safely to wallet pass balance.');
        resolve();
      }, 1000);
    });
  };

  return (
    <div className="min-h-screen bg-premium-white text-neutral-800 antialiased flex">
      
      {/* 1. Nav Sidebar Components Matrix */}
      <UserSidebar currentTab={currentTab} onTabChange={setCurrentTab} />

      <MobileUserSidebar 
        currentTab={currentTab} 
        onTabChange={setCurrentTab} 
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      {/* 2. Primary Workspaces Framework Arena */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto max-h-screen">
        
        {/* Responsive System Top Header Grid Bar */}
        <header className="bg-card-surface border-b border-neutral-200 px-6 lg:px-8 py-4 flex items-center justify-between shrink-0 sticky top-0 z-30 gap-4">
          
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="w-10 h-10 flex items-center justify-center text-neutral-600 hover:text-neutral-900 rounded-xl bg-neutral-100/80 border border-neutral-200 lg:hidden shrink-0 transition-colors duration-150 outline-none focus:ring-2 focus:ring-brand-green/20"
            aria-label="Open mobile navigation menu drawer"
          >
            <Menu className="w-5 h-5 stroke-[2.5]" />
          </button>

          <div className="w-80 hidden sm:block">
            <Input 
              placeholder="Search historical files, tickets..."
              icon={Search}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="!py-2.5"
            />
          </div>

          <div className="flex items-center gap-4 ml-auto text-left select-none">
            {/* 🟢 CHANGED: Intercepts action button to flip active state rather than changing route path */}
            <Button 
              onClick={() => setCurrentTab('booking')}
              className={`!rounded-xl !py-2.5 !px-4 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all duration-150 ${
                currentTab === 'booking'
                  ? '!bg-neutral-100 !text-neutral-800 border border-neutral-200 shadow-none'
                  : '!bg-brand-green !text-premium-white'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              <span>{currentTab === 'booking' ? 'Booking Open' : 'Book a Ride'}</span>
            </Button>
            
            <div className="h-8 w-px bg-neutral-200" />
            
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-neutral-100 border border-neutral-200 font-bold rounded-xl flex items-center justify-center text-neutral-700">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden xs:block">
                <span className="block text-xs font-bold text-neutral-900 leading-none">Valentine Ezeonyeasi</span>
                <span className="block text-[10px] text-neutral-400 font-semibold mt-1">Student Account • Verified</span>
              </div>
            </div>
          </div>
        </header>

        {/* 3. Operational Active Tab Display Viewport */}
        <div className="p-6 lg:p-8 flex-1">
          
          {/* OVERVIEW CONTENT VIEW */}
          {currentTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="text-left">
                <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Passenger Dashboard</h1>
                <p className="text-xs text-neutral-400 font-semibold mt-0.5">Manage virtual ticket indices and tracking profiles</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                <UserStatCard title="Account Balance" value={userWallet} icon={Wallet} context="Available Transit Funds Pass" />
                <UserStatCard title="Completed Runs" value="14 Total" icon={CheckCircle2} context="Historical campus route operations" />
                <UserStatCard title="Active Reservations" value={activeTicket ? '1 Active' : '0 Active'} icon={Clock} context="Scheduled platform allocations" />
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-8 w-full">
                  <ActiveTicketToken ticket={activeTicket} />
                </div>
                <div className="xl:col-span-4 w-full">
                  <WalletTopUp onApplyVoucher={handleApplyVoucherCode} />
                </div>
              </div>

              <TripHistoryLedger trips={tripHistory} />
            </div>
          )}

          {/* 🟢 NEW INTERNAL VIEW: RIDES SCHEDULING INTERFACE PANELS */}
          {currentTab === 'booking' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <div>
                <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Book a Campus Ride</h1>
                <p className="text-xs text-neutral-400 font-semibold mt-0.5">Secure live seat maps and route verification vectors instantly</p>
              </div>
              {/* Core interactive mapping canvas container goes here */}
              <BookARide /> 
            </div>
          )}

          {/* HISTORIC TRIPS MATRIX VIEW */}
          {currentTab === 'trips' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <div>
                <h1 className="text-2xl font-black text-neutral-900 tracking-tight">My Historical Journeys</h1>
                <p className="text-xs text-neutral-400 font-semibold mt-0.5">Audit complete route matrices logs and validation stamps</p>
              </div>
              <TripHistoryLedger trips={tripHistory} />
            </div>
          )}

          {/* FINANCIAL MANAGEMENT WORKSPACE CARD */}
          {currentTab === 'wallet' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <div>
                <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Wallet Accounts Core</h1>
                <p className="text-xs text-neutral-400 font-semibold mt-0.5">Manage electronic transit points and top-up credentials</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-6 w-full max-w-md bg-card-surface border border-neutral-200 rounded-2xl p-6 space-y-4 shadow-xs">
                  <span className="text-xs font-bold text-neutral-400 tracking-wider block">Current Wallet Liquidity</span>
                  <span className="block text-3xl font-black text-neutral-900 leading-none">{userWallet}</span>
                  <div className="h-px bg-neutral-100 my-2" />
                  <Input label="Enter Load Amount (₦)" placeholder="e.g. 2000" type="number" className="!py-2.5" />
                  <Button variant="primary" className="!w-full !bg-brand-green !text-premium-white !rounded-xl text-xs font-bold py-3">
                    Proceed to Payment Gateway
                  </Button>
                </div>
                <div className="md:col-span-6 w-full">
                  <WalletTopUp onApplyVoucher={handleApplyVoucherCode} />
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};