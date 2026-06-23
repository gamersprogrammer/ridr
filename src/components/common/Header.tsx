import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsMenuOpen(false); // Close mobile drawer seamlessly upon routing action
  };

  return (
    <header className="w-full bg-card-surface sticky top-0 z-50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between relative">
        
        {/* Institutional Branding Group */}
        <div 
          onClick={() => handleNavigation('/')} 
          className="flex items-center gap-3 cursor-pointer select-none group"
        >
          <div className="w-10 h-10 bg-brand-green rounded-full flex items-center justify-center text-premium-white font-black text-xl transition-transform group-hover:scale-[1.02]">
            ridR
          </div>

        </div>

        {/* 💻 DESKTOP ACTIONS: Hidden on mobile screens, scales up to flex grid layout */}
        <div className="hidden md:flex items-center gap-5">
          <Button 
            variant="primary" 
            className="!py-2.5 !px-5 text-sm !rounded-full !bg-brand-green !text-premium-white"
            onClick={() => handleNavigation('/signup')}
          >
            Join Network
          </Button>
        </div>

        {/* 📱 HAMBURGER TOGGLE INTERACTION BUTTON: Visible exclusively on mobile viewports */}
        <button
          type="button"
          onClick={toggleMenu}
          className="block md:hidden p-2 text-neutral-600 hover:text-brand-green focus:outline-none transition-colors"
          aria-label="Toggle navigation menu"
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* 📱 MOBILE DROPDOWN DRAWER: Renders instantly when menu state is active */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-card-surface backdrop-blur-sm p-6 flex flex-col gap-4 shadow-lg animate-in fade-in slide-in-from-top-4 duration-200 z-50">
            
            <Button 
              variant="primary" 
              className="!py-3 !w-full text-sm !rounded-xl !bg-brand-green !text-premium-white text-center shadow-md shadow-brand-green/10"
              onClick={() => handleNavigation('/signup')}
            >
              Join Network
            </Button>
          </div>
        )}

      </div>
    </header>
  );
};