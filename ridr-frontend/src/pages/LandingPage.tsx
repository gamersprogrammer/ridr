import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bus, MapPin, Clock, ShieldCheck, ArrowRight, CheckCircle2, Car, Search, Navigation, RefreshCw 
} from 'lucide-react';

// Core Layout & UI Primitive Components
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { FeatureCard } from '@/components/ui/FeatureCard';
import { MobileMockup } from '@/components/ui/MobileMockup';

// 🟢 New Feature-Driven Layout Sections
import { ImageCardFeatureGrid } from '@/features/landing/components/ImageCardFeatureGrid';
import { FAQSection } from '@/features/landing/components/FAQSection';
import { CTABanner } from '@/features/landing/components/CTABanner';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  
  // Interactive Walkthrough Player State
  const [activeStep, setActiveStep] = useState(0);

  const demoSteps = [
    { title: 'Select Route', desc: 'Pick your pickup location and campus destination.' },
    { title: 'Choose Seat', desc: 'Select an available seat from the live 8-seat map.' },
    { title: 'Get Boarding Pass', desc: 'Instant priority pass generated for boarding.' },
  ];

  const featuresData = [
    {
      title: 'Real-Time Routing',
      description: 'Instantly query precise departure windows for localized landmarks, bypassing unnecessary gridlock at peak lecture changes.',
      icon: Clock,
      linkText: 'Learn about routes',
    },
    {
      title: 'Granular Seating',
      description: 'Complete physical status map configuration for small operational coaches. Secure explicit allocations across indexes bs1 through bs8.',
      icon: Search,
      linkText: 'View coach specifications',
    },
    {
      title: 'Priority Designation',
      description: 'Custom architectural flows optimized for student profiles, academic lecturers, and non-academic administrative staff pipelines.',
      icon: ShieldCheck,
      linkText: 'Priority guidelines',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-neutral-800 antialiased flex flex-col justify-between selection:bg-brand-green/20">
      
      {/* Isolated Global Header Layout Component */}
      <Header />

      {/* Main Page Layout Wrapper */}
      <main className="flex-1 overflow-hidden">
        
        {/* 1. HERO CONTENT & LIVE TRANSIT MONITOR BLOCK */}
        <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <div className="lg:col-span-6 space-y-6 text-left">
            <Badge variant="brand">Campus Mobility Ecosystem</Badge>
            <h1 className="text-5xl max-sm:text-4xl font-normal text-neutral-900 tracking-tight leading-[1.15]">
              Skip the campus queue. <br />
              <span className="text-brand-green font-semibold">Reserve your bus seat</span> <br />
              from anywhere.
            </h1>
            <p className="text-base sm:text-lg text-neutral-500 max-w-xl font-normal leading-relaxed">
              Built natively for the FUTO community. Track physical locations of institutional shuttles, view accurate real-time ETAs, and claim your seating spot effortlessly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                variant="primary" 
                className="group !rounded-full !px-8 text-base shadow-sm !bg-brand-green !text-premium-white"
                onClick={() => navigate('/signup')}
              >
                <span>Get Started</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button 
                variant="secondary"
                className="!rounded-full !px-8 text-base"
                onClick={() => navigate('/login')}
              >
                <Car />
                Book a Ride
              </Button>
            </div>
          </div>

          <MobileMockup />
        </section>

        {/* 2. INTERACTIVE ONBOARDING SIMULATION BLOCK */}
        <section className="bg-card-surface border-t border-b border-neutral-200/60 py-20">
          <div className="max-w-7xl mx-auto px-6 text-center">
            
            <div className="max-w-2xl mx-auto mb-12 space-y-3">
              <h2 className="text-3xl font-bold tracking-tight text-neutral-900">See How It Works</h2>
              <p className="text-neutral-500 font-normal text-xs">Experience the simple 3-step booking loop engineered for daily transit.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center max-w-5xl mx-auto">
              
              {/* Left Pane: Stepper Controls */}
              <div className="lg:col-span-4 space-y-4 text-left order-2 lg:order-1">
                {demoSteps.map((step, index) => {
                  const isActive = activeStep === index;
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setActiveStep(index)}
                      className={`w-full p-5 rounded-2xl border text-left transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-brand-green ${
                        isActive 
                          ? 'bg-brand-green text-premium-white border-brand-green shadow-md' 
                          : 'bg-card-surface border-neutral-200 hover:border-neutral-300 text-neutral-800'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mt-0.5 shrink-0 ${
                          isActive ? 'bg-premium-white text-brand-green' : 'bg-neutral-100 text-neutral-500'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <h4 className={`font-semibold text-sm ${isActive ? 'text-premium-white' : 'text-neutral-900'}`}>
                            {step.title}
                          </h4>
                          <p className={`text-xs mt-1 leading-relaxed ${isActive ? 'text-premium-white/80' : 'text-neutral-500'}`}>
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Pane: High-Fidelity Static Display Frame */}
              <div className="lg:col-span-8 order-1 lg:order-2 w-full">
                <div className="w-full aspect-video bg-premium-white rounded-3xl overflow-hidden relative shadow-md border border-neutral-200 flex flex-col justify-center items-center p-8 select-none">
                  
                  {/* STEP 1 VISUAL: Routing Matrix */}
                  {activeStep === 0 && (
                    <div className="w-full max-w-sm space-y-4 animate-in fade-in duration-200">
                      <span className="inline-block text-[10px] font-bold text-brand-green bg-card-surface border border-brand-green px-2.5 py-1 rounded-md tracking-wider">
                        Step 1: Interface Route Input
                      </span>
                      <div className="space-y-2.5">
                        <div className="bg-card-surface border border-neutral-300 p-3.5 rounded-xl flex items-center gap-3 shadow-xs">
                          <Navigation className="w-4 h-4 text-brand-green shrink-0" />
                          <div className="text-left">
                            <p className="text-[10px] font-bold tracking-wider text-neutral-400">Pickup Terminal</p>
                            <p className="text-xs font-semibold text-neutral-800">Ihiagwa Gate Terminal</p>
                          </div>
                        </div>
                        <div className="bg-card-surface border border-neutral-300 p-3.5 rounded-xl flex items-center gap-3 shadow-xs">
                          <MapPin className="w-4 h-4 text-neutral-400 shrink-0" />
                          <div className="text-left">
                            <p className="text-[10px] font-bold tracking-wider text-neutral-400">Destination</p>
                            <p className="text-xs font-semibold text-neutral-800">SEET Head Complex</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 2 VISUAL: 8-Passenger Seat Matrix */}
                  {activeStep === 1 && (
                    <div className="w-full max-w-sm space-y-4 animate-in fade-in duration-200">
                      <div className="text-center">
                        <span className="inline-block text-[10px] font-bold text-brand-green bg-card-surface border border-brand-green px-2.5 py-1 rounded-md tracking-wider mb-2">
                          Step 2: Assign Seat Allocation
                        </span>
                        <p className="text-xs font-medium text-neutral-400">Select an open index slot from the layout</p>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-2 max-w-[240px] mx-auto bg-card-surface p-3.5 rounded-2xl border border-neutral-300 shadow-sm">
                        {['bs1', 'bs2', 'bs3', 'bs4', 'bs5', 'bs6', 'bs7', 'bs8'].map((seat) => {
                          const isSelected = seat === 'bs3';
                          const isFull = seat === 'bs1' || seat === 'bs5' || seat === 'bs7';
                          
                          return (
                            <div 
                              key={seat} 
                              className={`aspect-square rounded-lg flex items-center justify-center text-[10px] font-mono font-bold border transition-colors ${
                                isSelected ? 'bg-brand-green border-brand-green text-premium-white shadow-xs' : ''
                                } ${
                                isFull ? 'bg-neutral-100 border-neutral-200 text-neutral-300' : ''
                                } ${
                                !isSelected && !isFull ? 'bg-premium-white border-neutral-300 text-neutral-700' : ''
                              }`}
                            >
                              {seat.toUpperCase()}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STEP 3 VISUAL: Pass Generation Receipt */}
                  {activeStep === 2 && (
                    <div className="w-full max-w-xs text-center space-y-4 animate-in fade-in duration-200">
                      <span className="inline-block text-[10px] font-bold text-brand-green bg-card-surface border border-brand-green px-2.5 py-1 rounded-md tracking-wider">
                        Step 3: Access Boarding Pass
                      </span>
                      <div className="bg-card-surface border border-neutral-300 rounded-2xl p-5 shadow-sm space-y-3.5">
                        <CheckCircle2 className="w-10 h-10 text-brand-green mx-auto" />
                        <div className="space-y-1">
                          <h4 className="font-bold text-neutral-900 text-sm">Reservation Active</h4>
                          <p className="text-xs text-neutral-500">Show this pass to the shuttle captain upon boarding</p>
                        </div>
                        <div className="bg-premium-white border border-neutral-200 py-2.5 px-4 rounded-xl text-xs font-mono font-bold text-neutral-700 tracking-wide">
                          PASS ID: #FUTO-0943-BS3
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 3. GOOGLE-INSPIRED PRODUCT FEATURE SECTION */}
        <section className="py-24 max-w-7xl mx-auto px-6">
          <div className="max-w-2xl text-left mb-16 space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-neutral-900">Engineered for Campus Systems</h2>
            <p className="text-neutral-500 text-xs">Clean. Direct. Accessible across all core university infrastructures.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuresData.map((feature, index) => (
              <FeatureCard
                key={index}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
                linkText={feature.linkText}
                onLinkClick={() => console.log(`Navigating feature channel: ${feature.title}`)}
              />
            ))}
          </div>
        </section>

        {/* 🟢 4. PREMIUM IMAGE-CARD UI MATRIX SECTION */}
        <ImageCardFeatureGrid />

        {/* 🟢 5. ACCORDION FREQUENTLY ASKED QUESTIONS SECTION */}
        <FAQSection />

        {/* 🟢 6. HIGH-IMPACT CALL-TO-ACTION CONVERSION BANNER */}
        <CTABanner onActionClick={() => navigate('/signup')} />

      </main>

      {/* Isolated Global Footer Layout Component */}
      <Footer />

    </div>
  );
};