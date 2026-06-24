import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface CTABannerProps {
  onActionClick: () => void;
}

export const CTABanner: React.FC<CTABannerProps> = ({ onActionClick }) => {
  return (
    <section className="w-full max-w-7xl mx-auto px-6 py-12">
      <div className="w-full bg-card-surface rounded-[2.5rem] p-8 md:p-16 text-left relative overflow-hidden shadow-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 ">
        
        {/* Subtle Geometric Background Matrix Blur */}
        {/* <div className="absolute top-0 right-0 w-80 h-80 bg-brand-green/10 rounded-full blur-[100px] pointer-events-none -mr-20 -mt-20" /> */}
        
        <div className="space-y-4 max-w-2xl relative z-10">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-brand-green bg-brand-green/10 border border-brand-green/20 px-3 py-1 rounded-full">
            <Sparkles className="w-3 h-3 text-brand-green" /> Immediate Node Onboarding
          </span>
          <h2 className="text-3xl md:text-4xl font-black text-black tracking-tight leading-tight">
            Ready to completely transform your daily commute?
          </h2>
          <p className="text-sm md:text-base text-neutral-400 font-medium max-w-xl leading-relaxed">
            Stop waiting in unpredictable lines at the terminal gates. Claim your seat tracking vectors and transit loop keys straight from your phone profile.
          </p>
        </div>

        <div className="shrink-0 w-full lg:w-auto relative z-10">
          <Button
            onClick={onActionClick}
            className="!w-full lg:!w-auto !bg-brand-green !text-premium-white !rounded-xl !py-4 !px-8 font-bold text-sm flex items-center justify-center gap-2 group transition active:scale-95 shadow-md shadow-brand-green/20"
          >
            <span>Initialize Account Pass</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>

      </div>
    </section>
  );
};