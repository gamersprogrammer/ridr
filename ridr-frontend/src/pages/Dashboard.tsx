import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Car, Wallet, Clock, CheckCircle2, Search, User, Menu, Loader2, AlertCircle, 
  Sparkles
} from 'lucide-react';

// Core Subcomponents Matrix
import { UserSidebar } from '@/features/dashboard/components/UserSidebar';
import { MobileUserSidebar } from '@/features/dashboard/components/MobileUserSidebar';
import { UserStatCard } from '@/features/dashboard/components/UserStatCard';
import { ActiveTicketToken } from '@/features/dashboard/components/ActiveTicketToken';
import { WalletTopUp } from '@/features/dashboard/components/WalletTopup';
import { TripHistoryLedger } from '@/features/dashboard/components/TripHistoryLedger';
import { BookARide } from '@/pages/BookARide';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

// Zustand Store & Firebase Drivers
import { useTransitStore } from '../store/useTransitStore'; 
// import { auth } from '../lib/firebase';
import { PassengerRating } from '@/features/dashboard/components/PassengerRating';
import { AiPredictiveBooking } from '@/features/booking/components/AiPredictiveBooking';
import { PaystackMockModal } from '@/layouts/PaystackMockModal';

export const UserDashboard: React.FC = () => {
  const navigate = useNavigate();
  
  // Local UI Tab and View Layout States
  const [currentTab, setCurrentTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [topUpAmount, setTopUpAmount] = useState<string>('2000');
  const [isPaystackMockOpen, setIsPaystackMockOpen] = useState(false);

  const handleNextPage = () => {
    // Your logic to load next cursor page
    setCurrentPage((prev) => prev + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  // 🟢 1. Consume clean, read-only reactive states from global context
  const profile = useTransitStore((state) => state.profile);
  const userWallet = useTransitStore((state) => state.userWallet);
  const setUserWallet = useTransitStore((state) => state.setUserWallet);
  const completedRuns = useTransitStore((state) => state.completedRuns);
  const activeTicket = useTransitStore((state) => state.activeTicket);
  const tripHistory = useTransitStore((state) => state.tripHistory);
  // const authReady = useTransitStore((state) => state.authReady);
  // const isAuthenticated = useTransitStore((state) => state.isAuthenticated);
  // const error = useTransitStore((state) => state.error);
  // const applyVoucherCode = useTransitStore((state) => state.applyVoucherCode);
  const fetchDashboardContext = useTransitStore((state) => state.fetchDashboardContext);

  // 🟢 2. Fixed Voucher Submission Transaction Pipeline
  const handleVoucherValidation = async (pin: string) => {
    // const currentUser = auth.currentUser;
    // if (!currentUser) return;
    // try {
    //   const idToken = await currentUser.getIdToken();
    //   // await applyVoucherCode(idToken, pin);
    // } catch (err) {
    //   console.error("Voucher execution runtime failure:", err);
    // }
  };
  const handleSimulatedTopUpSuccess = (amountLoaded: number) => {
  // Update local wallet numeric value
  // Assuming userWallet is a formatted string like "₦5,000" or raw number
  setUserWallet((prev) => { 
    const rawNumber = typeof prev === 'number' 
      ? prev 
      : parseInt(String(prev).replace(/[^0-9]/g, '')) || 0;
    
    const newTotal = rawNumber + amountLoaded;
    return `₦${newTotal.toLocaleString()}`;
  });

  // Reset topup amount & close modal
  setTopUpAmount('');
  setIsPaystackMockOpen(false);
  alert(`Successfully credited ₦${amountLoaded.toLocaleString()} to your wallet!`);
};

  // 🛡️ Guard A: Safe loading screen while global shell processes base layer tokens
  // if (!authReady) {
  //   return (
  //     <div className="min-h-screen bg-light-background flex flex-col items-center justify-center gap-3">
  //       <Loader2 className="w-8 h-8 text-[#146321] animate-spin" />
  //       <span className="text-xs text-neutral-400 font-semibold tracking-wide uppercase text-center">
  //         Verifying Campus Access Tokens...
  //       </span>
  //     </div>
  //   );
  // }

  // // 🛡️ Guard B: Hold layout until data profiles stream down from server layers
  // if (isAuthenticated && !profile && !error) {
  //   return (
  //     <div className="min-h-screen bg-light-background flex flex-col items-center justify-center gap-3">
  //       <Loader2 className="w-8 h-8 text-[#146321] animate-spin" />
  //       <span className="text-xs text-neutral-400 font-semibold tracking-wide uppercase text-center">
  //         Loading...
  //       </span>
  //     </div>
  //   );
  // }

  // // 🛡️ Guard C: Graceful network error boundary fallback layout
  // if (error && !profile) {
  //   return (
  //     <div className="min-h-screen bg-light-background flex flex-col items-center justify-center p-4">
  //       <div className="max-w-sm text-center space-y-4">
  //         <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
  //         <h3 className="text-lg font-bold text-neutral-800">Network Error</h3>
  //         <p className="text-xs text-neutral-500">{error}</p>
  //         <Button onClick={() => window.location.reload()} className="!bg-neutral-900 !text-white text-xs py-2 px-4 rounded-xl">
  //           Recalibrate Connection
  //         </Button>
  //       </div>
  //     </div>
  //   );
  // }
  return (
    <div className="min-h-screen bg-light-background text-neutral-800 antialiased flex">
      
      {/* Structural Sidebar Navigation Elements */}
      <UserSidebar currentTab={currentTab} onTabChange={setCurrentTab} />

      <MobileUserSidebar 
        currentTab={currentTab} 
        onTabChange={setCurrentTab} 
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto max-h-screen">
        
        {/* Persistent Top Header Command Bar */}
        <header className="bg-card-surface border-b border-neutral-200 px-6 lg:px-8 py-4 flex items-center justify-between shrink-0 sticky top-0 z-30 gap-4">
          
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="w-10 h-10 flex items-center justify-center text-neutral-600 hover:text-neutral-900 rounded-xl bg-neutral-100/80 border border-neutral-200 lg:hidden shrink-0 transition-colors duration-150 outline-none"
            aria-label="Open mobile navigation drawer"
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
            <Button 
              onClick={() => setCurrentTab('booking')}
              className={`!rounded-xl !py-2.5 !px-4 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all duration-150 ${
                currentTab === 'booking'
                  ? '!bg-neutral-100 !text-neutral-800 border border-neutral-200 shadow-none'
                  : '!bg-[#146321] !text-premium-white'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              <span>{currentTab === 'booking' ? 'Booking Open' : 'Book a Ride'}</span>
            </Button>
            
            <div className="h-8 w-px bg-neutral-200" />
            
            {/* Context Identity Badge */}
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-neutral-100 border border-neutral-200 font-bold rounded-xl flex items-center justify-center text-neutral-700 uppercase">
                {profile?.fullName ? profile.fullName.charAt(0) : <User className="w-4 h-4" />}
              </div>
              <div className="hidden xs:block">
                <span className="block text-xs font-bold text-neutral-900 leading-none">{profile?.fullName}</span>
                <span className="block text-[10px] text-neutral-400 font-semibold mt-1 capitalize">
                  {profile?.role} Account • Verified
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Workspace Views Routing Switch */}
        <div className="p-6 lg:p-8 flex-1">
          
          {/* TAB: OVERVIEW HUB VIEW */}
          {currentTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="text-left">
                <h1 className="text-2xl font-semibold text-black tracking-tight">User Overview</h1>
                <p className="text-sm text-neutral-500 font-normal mt-0.5">Manage virtual ticket and tracking profiles</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                <UserStatCard title="Account Balance" value={userWallet} icon={Wallet} context="Available Transit Funds Pass" />
                <UserStatCard title="Completed Runs" value={completedRuns} icon={CheckCircle2} context="Historical campus route operations" />
                <UserStatCard title="Active Reservations" value={activeTicket ? '1' : '0'} icon={Clock} context="Scheduled platform allocations" />
              </div>
             
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <div className="xl:col-span-8 w-full">
                  {/* 🟢 Refactored Context Router Tree: Active Ticket vs. Immediate Review vs. Empty Queue states */}
                    {activeTicket && (activeTicket.status === 'Active' || activeTicket.status === 'Scheduled' || activeTicket.status === 'Paid') ? (
                  <ActiveTicketToken ticket={activeTicket} />
                  ) :
                  
                  /* 🟢 CONDITION B: Ride just ended, awaiting passenger performance feedback loop */
                  activeTicket && activeTicket.status === 'Completed' && !activeTicket.reviewed ? (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 w-full">
                      <PassengerRating 
                        bookingId={activeTicket.id}
                        driverId={activeTicket.driver_id}
                        passengerName={profile?.fullName || "Student Rider"}
                        onSuccess={async () => {
                          // ⚡ Optimistic UI mutation: Immediately clear ticket state locally for instant transition
                          useTransitStore.setState({ activeTicket: null });
                          
                          // Silently re-sync with FastAPI server database data in the background (HttpOnly cookie authenticated)
                          await fetchDashboardContext();
                        }}
                      />
                    </div>
                  ) : (
                    
                    /* 🟢 CONDITION C: Base Baseline - No operational ticket or trip is completely closed out */
                    <div className="bg-card-surface border border-neutral-200 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center min-h-[195px] h-full justify-center animate-in fade-in duration-200 select-none bg-white">
                      <div className="w-10 h-10 text-neutral-500 rounded-xl flex items-center justify-center mb-3">
                        <Clock className="w-4 h-4 stroke-[2.5]" />
                      </div>
                      <span className="block text-xs font-medium text-black">No Active Shuttle Ticket</span>
                      <p className="text-[11px] text-neutral-500 max-w-xs mt-1 leading-relaxed">
                        You don't have any active reservations right now. Jump over to the booking tab to secure a seat.
                      </p>
                    </div>
                  )}
                </div>
                
                <div className="xl:col-span-4 w-full">
                  <Button
                    type="button"
                    onClick={() => setIsAiModalOpen(true)}
                    variant="primary"
                    className="flex items-center gap-1.5 border border-neutral-200 text-black font-base text-xs px-4 py-2.5 rounded-xl transition"
                  >
                    <Sparkles className="w-4 h-4 fill-brand-green/10 animate-pulse" />
                    <span>AI Smart Booker</span>
                  </Button>
                  {/* <WalletTopUp onApplyVoucher={handleVoucherValidation} /> */}
                </div>  
              </div>

              {tripHistory.length > 0 ? (
                <TripHistoryLedger trips={tripHistory} currentPage={currentPage}
                  hasMore={hasMore}
                  onNextPage={handleNextPage}
                  onPrevPage={handlePrevPage}/>
              ) : (
                <div className="bg-card-surface border border-neutral-200 border-dashed rounded-3xl p-12 text-center flex flex-col items-center justify-center animate-in fade-in duration-200 select-none mt-8">
                  <div className="w-12 h-12 text-neutral-500 rounded-2xl flex items-center justify-center mb-3">
                    <Car className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-medium text-black">Your Journey Log is Empty</h4>
                  <p className="text-[11px] text-neutral-500 max-w-sm mt-1 leading-relaxed">
                    Once you confirm, complete, or cancel shuttle rides across the campus grid, your full transaction ledger logs will assemble here.
                  </p>
                </div>
              )}
            </div>
          )}

          {currentTab === 'booking' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <div>
                <h1 className="text-2xl font-semibold text-black tracking-tight">Book a Campus Ride</h1>
                <p className="text-sm text-neutral-500 font-normal mt-0.5">Secure live seat and route verification vectors instantly</p>
              </div>
              <BookARide /> 
            </div>
          )}

          {currentTab === 'trips' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <div>
                <h1 className="text-2xl font-semibold text-black tracking-tight">My Journeys</h1>
                <p className="text-sm text-neutral-500 font-normal mt-0.5">Audit complete route matrices logs.</p>
              </div>
              {tripHistory.length > 0 ? (
                <TripHistoryLedger 
                trips={tripHistory}
                currentPage={currentPage}
                hasMore={hasMore}
                onNextPage={handleNextPage}
                onPrevPage={handlePrevPage} />
              ) : (
                <div className="bg-card-surface border border-neutral-200 border-dashed rounded-3xl p-12 text-center flex flex-col items-center justify-center animate-in fade-in duration-200 select-none mt-8">
                  <div className="w-12 h-12 bg-neutral-50 border border-neutral-100 text-neutral-400 rounded-2xl flex items-center justify-center mb-3">
                    <Car className="w-5 h-5" />
                  </div>
                  <h4 className="text-xs font-medium text-black">Your Journey Log is Empty</h4>
                  <p className="text-[11px] text-neutral-500 max-w-sm mt-1 leading-relaxed">
                    Once you confirm, complete, or cancel shuttle rides across the campus grid, your full transaction ledger logs will assemble here.
                  </p>
                </div>
              )}
            </div>
          )}
           

          {currentTab === 'wallet' && (
            <div className="space-y-6 animate-in fade-in duration-200 text-left">
              <div>
                <h1 className="text-2xl font-semibold text-black tracking-tight">My Wallet</h1>
                <p className="text-sm text-neutral-500 font-normal mt-0.5">Manage electronic transit points</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-6 w-full max-w-md bg-card-surface border border-neutral-200 rounded-2xl p-6 space-y-4 shadow-xs bg-white">
                  <span className="text-xs font-normal text-neutral-500 tracking-wider block">Current Wallet Liquidity</span>
                  <span className="block text-3xl font-semibold text-black leading-none">{userWallet}</span>
                  <div className="h-px bg-neutral-100 my-2" />
                  
                  {/* Amount Input */}
                  <Input 
                    label="Enter Load Amount (₦)" 
                    placeholder="e.g. 2000" 
                    type="number" 
                    value={topUpAmount}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTopUpAmount(e.target.value)}
                    className="!py-2.5" 
                  />
                  
                  {/* Quick Select Preset Buttons */}
                  <div className="flex gap-2">
                    {['1000', '2000', '5000'].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTopUpAmount(amt)}
                        className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200/70 text-neutral-700 text-xs font-bold rounded-lg transition"
                      >
                        +₦{amt}
                      </button>
                    ))}
                  </div>

                  <Button 
                    variant="primary" 
                    disabled={!topUpAmount || Number(topUpAmount) <= 0}
                    onClick={() => setIsPaystackMockOpen(true)}
                    className="!w-full !bg-brand-green !text-premium-white !rounded-xl text-xs font-bold py-3 disabled:opacity-50"
                  >
                    Proceed to Payment Gateway
                  </Button>
                </div>
                
                <div className="md:col-span-6 w-full">
                  <WalletTopUp />
                </div>
              </div>

              {/* 🟢 PAYSTACK MOCK SANDBOX MODAL */}
              <PaystackMockModal
                isOpen={isPaystackMockOpen}
                amount={topUpAmount}
                onClose={() => setIsPaystackMockOpen(false)}
                onSuccess={handleSimulatedTopUpSuccess}
              />
            </div>
          )}
        </div>
      </div>
      <AiPredictiveBooking 
        isOpen={isAiModalOpen} 
        onClose={() => setIsAiModalOpen(false)} 
      />
    </div>
  );
};