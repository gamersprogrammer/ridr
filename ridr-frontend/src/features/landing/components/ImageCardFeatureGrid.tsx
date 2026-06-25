import React, { memo } from 'react';
import { Bus, Map, QrCode, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';


interface FeatureCard {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  imageSrc: string;
  badge: string;
}

const FEATURE_CARDS: FeatureCard[] = [
  {
    title: "Virtual Seating Allocator",
    description: "Browse the physical structural grid map configuration of incoming vehicles. Claim windows, side slots, or rear rows effortlessly prior to loop bounds.",
    icon: Bus,
    imageSrc: '/assets/pubtrans.png',
    badge: "Matrix Grid API"
  },
  {
    title: "Vector Transit Channels",
    description: "Track precise route locations across all localized landmarks with real-time ETA calculation tracking, minimizing terminal wait metrics.",
    icon: Map,
    imageSrc: '/assets/map.jpg',
    badge: "Geofenced Tracks"
  },
  {
    title: "Instant Verification Passes",
    description: "Secure automated point vouchers from encrypted dashboard nodes. Display rapid verification tokens instantly at terminal scanning portals.",
    icon: QrCode,
    imageSrc: "/assets/confirmed.jpg",
    badge: "Secure Accounting Pass"
  }
];

export const ImageCardFeatureGrid: React.FC = () => {
  return (
    <section className="w-full max-w-7xl mx-auto px-6 py-16 space-y-12">
      
      {/* Layout Title Banner */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-neutral-900 tracking-tight">Core System Architecture</h2>
        <p className="text-xs text-neutral-400 font-normal tracking-widest max-w-md mx-auto">
          High-Fidelity UI elements built to power clean, predictable transit monitoring pipelines
        </p>
      </div>

      {/* 💻 Triple Column Dynamic Matrix Container Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {FEATURE_CARDS.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx}
              className="bg-card-surface border border-neutral-200 rounded-3xl hover:shadow-md transition-all duration-200  p-6 flex flex-col justify-between text-left transition-all group"
            >
              {/* Card Meta Content Block */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="p-2.5 bg-brand-green/10 text-brand-green rounded-xl">
                    <Icon className="w-4 h-4" />
                  </div>
                  <Badge variant="neutral">{card.badge}</Badge>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-bold text-base text-neutral-900 tracking-tight">
                    {card.title}
                  </h3>
                  <p className="text-xs text-neutral-500 font-normal leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>

              {/* 🖼️ High-Fidelity Mini UI Screenshot Canvas Shell */}
              <div className="w-full h-48 bg-neutral-50 border border-neutral-200/80 rounded-2xl mt-6 relative overflow-hidden shadow-inner select-none flex items-center justify-center">
                
                <img 
                  src={card.imageSrc} 
                  alt={`${card.title} functional overview display`}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]" // 🟢 Changed to object-contain and centered
                />
                
                {/* Micro Linear Contrast Masking Layer */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-neutral-900/5 pointer-events-none" />
              </div>

            </div>
          );
        })}
      </div>

    </section>
  );
};