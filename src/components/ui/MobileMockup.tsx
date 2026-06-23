import React from 'react';
import { Bus } from 'lucide-react';

export const MobileMockup: React.FC = () => {
  return (
    <div className="lg:col-span-6 flex justify-center relative select-none">
      {/* Soft background glow matching your exact brand green configuration */}
      <div className="absolute w-72 h-72 bg-brand-green/10 rounded-full blur-3xl -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      
      {/* Mobile Device Chassis Shell */}
      <div className="w-full max-w-[340px] bg-neutral-900 rounded-[3rem] p-3 shadow-2xl relative border-4 border-neutral-800 ring-1 ring-neutral-700/30">
        
        {/* Hardware Speaker Notch */}
        <div className="absolute top-5 left-1/2 -translate-x-1/2 w-24 h-4 bg-neutral-900 rounded-b-xl z-30 flex items-center justify-center">
          <div className="w-8 h-1 bg-neutral-800 rounded-full mb-1" />
        </div>

        {/* Phone Screen Viewport */}
        <div className="bg-premium-white rounded-[2.25rem] h-[540px] w-full overflow-hidden relative flex flex-col justify-between border border-neutral-900/10 shadow-inner text-left">
          
          {/* Device Top Status Bar */}
          <div className="pt-3 px-6 pb-2 w-full flex justify-between items-center text-neutral-800 font-bold text-[11px] z-20">
            <span>13:26</span>
            <div className="flex items-center gap-1.5">
              {/* Signal Icon */}
              <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                <path d="M2 22h20V2z"/>
              </svg>
              {/* Wifi Icon */}
              <svg className="w-3.5 h-3.5 stroke-current fill-none" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5A12.9 border-box" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12.75a7.5 7.5 0 0 1 10.5 0" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.75a11.622 11.622 0 0 1 16.5 0" />
              </svg>
              {/* Battery Pill */}
              <div className="w-5 h-2.5 border-1.5 border-current rounded-sm p-0.5 flex items-center">
                <div className="h-full w-4/5 bg-current rounded-2xs" />
              </div>
            </div>
          </div>

          {/* Simulated Route Map Backdrop View */}
          <div className="absolute inset-0 pt-10 pb-44 overflow-hidden z-0 bg-neutral-200 flex flex-col justify-between p-4">
            <div className="w-full h-full relative pointer-events-none">
              <div className="absolute top-1/4 left-1/2 w-48 h-0.5 bg-brand-green rotate-12" />
              <div className="absolute top-1/4 left-12 w-3.5 h-3.5 bg-brand-green rounded-full ring-4 ring-brand-green/20" />
              <div className="absolute top-[35%] right-8 w-3.5 h-3.5 bg-neutral-400 rounded-full" />
            </div>

            {/* 🟢 MODAL UPGRADE: Opaque White Card Surface (No transparency on background or border) */}
            <div className="w-full bg-card-surface border border-neutral-300 rounded-2xl p-3 shadow-md space-y-2 relative z-10 animate-in fade-in slide-in-from-top-4 duration-300">
              <div className="flex items-center gap-2">
                <div className="flex flex-col items-center w-3 shrink-0 relative">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                  <div className="w-0.5 h-3 bg-neutral-300 my-0.5" />
                  <div className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                </div>
                <div className="text-[11px] font-medium text-neutral-700 truncate space-y-1">
                  <p className="font-semibold text-neutral-900">From: Ihiagwa Gate Terminal</p>
                  <p className="text-neutral-500">To: SEET Head Complex</p>
                </div>
              </div>
            </div>

            {/* Live Transit Bus Tracking Pointer */}
            <div className="absolute top-[32%] left-[60%] -translate-x-1/2 flex flex-col items-center z-10">
              <div className="bg-brand-green text-premium-white p-2 rounded-full shadow-md transform -scale-x-100 animate-bounce">
                <Bus className="w-3.5 h-3.5" />
              </div>
              {/* 🟢 MODAL UPGRADE: Solid Green background with Solid White text (No background transparency or blur) */}
              <span className="text-[9px] font-bold text-premium-white bg-brand-green px-2 py-0.5 rounded-full mt-1 border border-brand-green shadow-sm">
                Bus 02 (8 Seater)
              </span>
            </div>
          </div>

          {/* Embedded BookingSummary Drawer View */}
          <div className="w-full bg-premium-white border-t border-neutral-300 rounded-t-2xl p-4 shadow-lg relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-300">
            
            <div className="w-8 h-0.5 bg-neutral-300 rounded-full mx-auto mb-3" />

            <div className="flex items-center justify-between mb-3">
              <div>
                <h4 className="font-bold text-sm text-neutral-900">Campus Shuttle 02</h4>
                <p className="text-[10px] text-neutral-400 font-medium mt-0.5">
                  {/* 🟢 MODAL UPGRADE: Position badge is now sharp solid card-surface white with green borders and text */}
                  Assigned Position: <span className="font-mono font-bold text-brand-green bg-card-surface px-1.5 py-0.5 rounded-md border border-brand-green">BS3</span>
                </p>
              </div>
              <div>
                <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-neutral-200 text-neutral-700 rounded-md">
                  Student Priority
                </span>
              </div>
            </div>

            {/* Wallet Info Line */}
            <div className="flex items-center justify-between p-2.5 bg-card-surface border border-neutral-300 rounded-xl mb-3">
              <div className="flex items-center gap-2 text-[11px] font-medium text-neutral-600">
                <svg className="w-3.5 h-3.5 text-brand-green" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                </svg>
                <span>Transit ID Wallet Pass</span>
              </div>
              <span className="font-bold text-xs text-neutral-900">₦200</span>
            </div>

            {/* Confirm Actions CTA */}
            <div className="w-full py-2.5 bg-brand-green text-premium-white rounded-xl font-bold text-xs tracking-wide shadow-md flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer">
              <svg className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
              </svg>
              <span>Confirm Booking</span>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};