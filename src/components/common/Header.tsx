import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, LayoutDashboard, Car, User2, LucideLayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/Button';

// Centralized navigation contract array to keep markup clean and DRY
const NAV_LINKS = [
  { label: 'Dashboard', path: '/userdashboard', icon: LayoutDashboard },
  { label: 'Admin', path: '/centraldashboard', icon: LucideLayoutDashboard },
  { label: 'My Profile', path: '/profile', icon: User2 },
];

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsMenuOpen(false); // Seamlessly dismiss drawer frame on execution
  };

  return (
    <header className="w-full bg-card-surface sticky top-0 z-50 border-b border-neutral-200/60 shadow-xs">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between relative">
        
        {/* 1. Institutional Branding Logo Layout */}
        <div 
          onClick={() => handleNavigation('/')} 
          className="flex items-center gap-3 cursor-pointer select-none group"
        >
          <span className="font-bold text-xl tracking-tight text-neutral-900 transition-colors group-hover:text-brand-green">
            rid<span className="text-brand-green text-4xl">R</span>
          </span>
        </div>

        {/* 2. 💻 DESKTOP CENTER NAVIGATION LINK ARRAY */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => {
            const isActive = location.pathname === link.path;
            const LinkIcon = link.icon;
            
            return (
              <button
                key={link.path}
                type="button"
                onClick={() => handleNavigation(link.path)}
                className={`
                  flex items-center gap-2 text-sm font-medium transition-colors duration-150 outline-none focus-visible:text-brand-green
                  ${isActive ? 'text-brand-green font-bold' : 'text-neutral-500 hover:text-brand-green'}
                `}
              >
                <LinkIcon className={`w-4 h-4 ${isActive ? 'text-brand-green' : 'text-neutral-400'}`} />
                <span>{link.label}</span>
              </button>
            );
          })}
        </nav>

        {/* 3. 💻 DESKTOP ACTIONS PIPELINE CONTAINER */}
        <div className="hidden md:flex items-center gap-5">
          <Button
            variant="primary" 
            onClick={() => handleNavigation('/login')} 
            className="px-8 text-xs font-medium text-neutral-500 hover:text-premium-white transition-colors focus:outline-none"
          >
            Sign In
          </Button>
            {/* <Button 
              variant="primary" 
              className=" text-xs text-center text-premium-white !bg-brand-green !text-premium-white shadow-xs"
              onClick={() => handleNavigation('/signup')}
            >
              Join Network
            </Button> */}
        </div>

        {/* 4. 📱 MOBILE HAMBURGER ICON CONTROL TRIGGER */}
        <button
          type="button"
          onClick={toggleMenu}
          className="block md:hidden p-2 text-neutral-600 hover:text-brand-green focus:outline-none transition-colors"
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>

        {/* 5. 📱 MOBILE RESPONSIVE DRAWER EXTENSION LAYER */}
        {isMenuOpen && (
          <nav className="md:hidden absolute top-full left-0 right-0 bg-card-surface border-b border-neutral-200 p-6 flex flex-col gap-3 shadow-lg animate-in fade-in slide-in-from-top-4 duration-200 z-50">
            
            {/* Dynamic Mapped Link Blocks */}
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path;
              const LinkIcon = link.icon;
              
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => handleNavigation(link.path)}
                  className={`
                    w-full flex items-center gap-3 py-3 px-4 rounded-xl text-sm font-semibold transition-all duration-150 text-left outline-none
                    ${isActive ? 'bg-brand-green/5 text-brand-green' : 'text-neutral-600 bg-premium-white hover:text-brand-green'}
                  `}
                >
                  <LinkIcon className={`w-4 h-4 ${isActive ? 'text-brand-green' : 'text-neutral-500'}`} />
                  <span>{link.label}</span>
                </button>
              );
            })}

            <div className="h-px bg-neutral-100 my-2" />

            {/* Account Creation Access Controls CTA */}
            <Button 
              variant="primary" 
              className="!py-3 !w-full text-sm !rounded-xl !bg-brand-green !text-premium-white text-center shadow-md shadow-brand-green/10"
              onClick={() => handleNavigation('/signup')}
            >
              Join Network
            </Button>
          </nav>
        )}

      </div>
    </header>
  );
};