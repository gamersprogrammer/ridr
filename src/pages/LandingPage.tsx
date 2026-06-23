import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bus, MapPin, Clock, ShieldCheck, ArrowRight, Play, 
  Pause, CheckCircle2, Search, Navigation, RefreshCw 
} from 'lucide-react';

// Component Based Architecture Imports
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { FeatureCard } from '@/components/ui/FeatureCard';
import { MobileMockup } from '@/components/ui/MobileMockup';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  
  // Interactive Walkthrough Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  // Auto-advance simulated walkthrough steps when playing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setActiveStep((prev) => (prev + 1) % 3);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const demoSteps = [
    { title: 'Select Route', desc: 'Pick your pickup location and campus destination.' },
    { title: 'Choose Seat', desc: 'Select an available seat from the live 8-seat map.' },
    { title: 'Get Boarding Pass', desc: 'Instant priority pass generated for boarding.' },
  ];

  // Component Data for Google-Style Product Cards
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
    <div className="min-h-screen bg-premium-white text-neutral-800 antialiased flex flex-col justify-between selection:bg-futo-green/20">
      
      {/* Isolated Global Header Layout Component */}
      <Header />

      {/* Main Page Layout Wrapper */}
      <main className="flex-1">
        
        {/* 1. Hero Content & Live Transit Monitor Block */}
        <section className="max-w-7xl mx-auto px-6 pt-16 pb-24 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <div className="lg:col-span-6 space-y-6 text-left">
            <Badge variant="brand">Campus Mobility Ecosystem</Badge>
            <h1 className="text-5xl max-sm:text-4xl font-normal text-neutral-900 tracking-tight leading-[1.15]">
              Skip the campus queue. <br />
              <span className="text-futo-green font-semibold">Reserve your bus seat</span> <br />
              from anywhere.
            </h1>
            <p className="text-base sm:text-lg text-neutral-500 max-w-xl font-normal leading-relaxed">
              Built natively for the FUTO community. Track physical locations of institutional shuttles, view accurate real-time ETAs, and claim your seating spot effortlessly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                variant="primary" 
                className="group !rounded-full !px-8 text-base shadow-sm !bg-futo-green !text-premium-white"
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
                Book a Ride
              </Button>
            </div>
          </div>

          
            <MobileMockup />
        </section>

        {/* 2. Interactive Video Interactive Onboarding Simulation Block */}
        <section className="bg-futo-card border-t border-b border-neutral-200/60 py-20">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <div className="max-w-2xl mx-auto mb-12 space-y-3">
              <h2 className="text-3xl font-bold tracking-tight text-neutral-900">See How It Works</h2>
              <p className="text-neutral-500 text-sm">Experience the simple 3-step booking loop engineered for daily transit.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center max-w-5xl mx-auto">
              
              {/* Stepper Selection Column Controls */}
              <div className="lg:col-span-4 space-y-4 text-left order-2 lg:order-1">
                {demoSteps.map((step, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => { setActiveStep(index); setIsPlaying(false); }}
                    className={`w-full p-5 rounded-2xl border text-left transition-all flex items-start gap-4 focus:outline-none ${
                      activeStep === index 
                        ? 'bg-futo-green/5 border-futo-green ring-1 ring-futo-green' 
                        : 'bg-futo-card border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mt-0.5 shrink-0 ${
                      activeStep === index ? 'bg-futo-green text-premium-white' : 'bg-neutral-100 text-neutral-500'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-semibold text-neutral-900 text-sm">{step.title}</h4>
                      <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{step.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Dynamic Interface Walkthrough Window Viewport */}
              <div className="lg:col-span-8 order-1 lg:order-2">
                <div className="w-full aspect-video bg-neutral-900 rounded-3xl overflow-hidden relative shadow-md group border border-neutral-800">
                  <div className="absolute inset-0 bg-premium-white flex flex-col justify-center items-center p-6">
                    
                    {/* Media Screen Step 1 */}
                    {activeStep === 0 && (
                      <div className="w-full max-w-xs space-y-3 text-left">
                        <p className="text-xs font-bold text-neutral-400 uppercase">Step 1: Set Direction</p>
                        <div className="bg-futo-card border border-neutral-200 p-3 rounded-xl flex items-center gap-3 shadow-sm">
                          <Navigation className="w-4 h-4 text-futo-green" />
                          <span className="text-xs font-medium text-neutral-700">From: Ihiagwa Gate Terminal</span>
                        </div>
                        <div className="bg-futo-card border border-neutral-200 p-3 rounded-xl flex items-center gap-3 shadow-sm">
                          <MapPin className="w-4 h-4 text-neutral-400" />
                          <span className="text-xs font-medium text-neutral-400">To: SEET Head Complex</span>
                        </div>
                      </div>
                    )}

                    {/* Media Screen Step 2 (8-Seat Architecture Selection Grid) */}
                    {activeStep === 1 && (
                      <div className="w-full max-w-xs space-y-4">
                        <p className="text-xs font-bold text-neutral-400 uppercase text-left">Step 2: Choose Your Grid Seat</p>
                        <div className="grid grid-cols-4 gap-2 max-w-[200px] mx-auto bg-futo-card p-3 rounded-xl border border-neutral-200 shadow-sm">
                          {['bs1', 'bs2', 'bs3', 'bs4', 'bs5', 'bs6', 'bs7', 'bs8'].map((seat) => (
                            <div 
                              key={seat} 
                              className={`aspect-square rounded-lg flex items-center justify-center text-[10px] font-bold border ${
                                seat === 'bs3' ? 'bg-futo-green border-futo-green text-premium-white animate-pulse' : 'bg-premium-white border-neutral-200 text-neutral-400'
                              }`}
                            >
                              {seat.toUpperCase()}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Media Screen Step 3 */}
                    {activeStep === 2 && (
                      <div className="w-full max-w-xs text-center space-y-3">
                        <CheckCircle2 className="w-12 h-12 text-futo-green mx-auto" />
                        <h4 className="font-bold text-neutral-800 text-sm">Pass Active & Reserved</h4>
                        <div className="bg-futo-card border border-neutral-200 p-3 rounded-xl text-xs font-mono text-neutral-600 inline-block shadow-sm">
                          TICKET #FUTO-0943-BS3
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Player Media Control Overlay Trigger */}
                  <div className="absolute inset-0 bg-neutral-900/10 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-14 h-14 bg-futo-green text-premium-white rounded-full flex items-center justify-center shadow-xl transform active:scale-95 transition-all focus:outline-none"
                    >
                      {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current pl-0.5" />}
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* 3. Google-Inspired Product Feature Section Component Loop */}
        <section className="py-24 max-w-7xl mx-auto px-6">
          <div className="max-w-2xl text-left mb-16 space-y-2">
            <h2 className="text-3xl font-bold tracking-tight text-neutral-900">Engineered for Campus Systems</h2>
            <p className="text-neutral-500 text-sm">Clean. Direct. Accessible across all core university infrastructures.</p>
          </div>

          {/* Mapping Data Struct Arrays cleanly inside FeatureCard Components */}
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

      </main>

      {/* Isolated Global Footer Layout Component */}
      <Footer />

    </div>
  );
};