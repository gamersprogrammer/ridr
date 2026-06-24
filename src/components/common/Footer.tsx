import React from 'react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-futo-card border-t border-neutral-200/60 py-8 text-xs text-neutral-400 font-medium">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        
        {/* Copyright Assertion */}
        <div className="text-center sm:text-left">
          <p>© {currentYear} Federal University of Technology, Owerri. Smart Transit Initiative.</p>
        </div>

        {/* Structural Policy Links Mapping */}
        <div className="flex gap-6 justify-center items-center">
          <a 
            href="#privacy" 
            className="hover:text-brand-green hover:underline transition-colors duration-150"
          >
            Privacy Policy
          </a>
          <a 
            href="#terms" 
            className="hover:text-brand-green hover:underline transition-colors duration-150"
          >
            Terms of Service
          </a>
          <a 
            href="#support" 
            className="hover:text-brand-green hover:underline transition-colors duration-150"
          >
            Infrastructure Support
          </a>
        </div>

      </div>
    </footer>
  );
};