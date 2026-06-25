import React from 'react';
import { ArrowRight } from 'lucide-react';

interface FeatureCardProps {
  title: string;
  description: string;
  // Allows passing any Lucide icon component dynamically
  icon: React.ComponentType<{ className?: string }>;
  linkText: string;
  onLinkClick?: () => void;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  title,
  description,
  icon: Icon,
  linkText,
  onLinkClick,
}) => {
  return (
    <div className="bg-card-surface border border-neutral-200 rounded-3xl p-8 hover:shadow-md transition-all duration-200 flex flex-col justify-between text-left group">
      <div className="space-y-5">
        {/* Soft 5% opacity tint circle matching your FUTO Green accent */}
        <div className="w-12 h-12 rounded-full bg-brand-green/5 flex items-center justify-center text-brand-green">
          <Icon className="w-5 h-5" />
        </div>
        
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-neutral-900 tracking-tight">
            {title}
          </h3>
          <p className="text-xs text-neutral-500 leading-relaxed font-normal">
            {description}
          </p>
        </div>
      </div>

      <div className="pt-6">
        <button
          type="button"
          onClick={onLinkClick}
          className="text-xs font-semibold text-brand-green inline-flex items-center gap-1 cursor-pointer hover:underline focus:outline-none"
        >
          <span>{linkText}</span>
          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};