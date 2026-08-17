import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SignedIn, SignedOut, UserButton } from '@clerk/clerk-react';

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E5E7EB] bg-[#FCFBF7]/85 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10 relative">
        
        {/* Brand Logo & Navigation */}
        <div className="flex items-center gap-10">
          <Link to="/" className="font-display font-black tracking-tight text-xl text-[#1A1C21] flex items-center gap-2">
            <svg className="w-6 h-6 text-[#285CCC]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 1 0 0-8c-2 0-4 1.33-6 4Z" />
            </svg>
            <span>Noteful</span>
          </Link>
          
          {/* Static Links for Landing Page (hidden on mobile/tablet) */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="font-body text-sm font-semibold text-[#1A1C21]/70 hover:text-[#285CCC] transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="font-body text-sm font-semibold text-[#1A1C21]/70 hover:text-[#285CCC] transition-colors">
              How it Works
            </a>
            <a href="#pricing" className="font-body text-sm font-semibold text-[#1A1C21]/70 hover:text-[#285CCC] transition-colors">
              Pricing
            </a>
          </nav>
        </div>

        {/* Authentication Options (Desktop View) */}
        <div className="hidden md:flex items-center gap-6">
          <SignedIn>
            <Link 
              to="/dashboard" 
              className="font-body text-sm font-semibold text-[#1A1C21] hover:text-[#285CCC] transition-colors"
            >
              Dashboard
            </Link>
            <UserButton afterSignOutUrl="/" appearance={{
              elements: {
                userButtonAvatarBox: 'w-9 h-9 border border-[#E5E7EB] shadow-xs'
              }
            }} />
          </SignedIn>
          
          <SignedOut>
            <Link 
              to="/sign-in" 
              className="font-body text-sm font-semibold text-[#285CCC] hover:text-[#285CCC]/80 transition-colors"
            >
              Sign In
            </Link>
            <Link 
              to="/sign-up" 
              className="inline-flex items-center justify-center font-display text-sm font-semibold rounded-full bg-[#285CCC] px-5 py-2.5 text-white hover:bg-[#285CCC]/90 transition-all shadow-sm"
            >
              Start for Free
            </Link>
          </SignedOut>
        </div>

        {/* Hamburger Toggle (Mobile/Tablet View Only) */}
        <div className="flex md:hidden items-center gap-4">
          <SignedIn>
            <UserButton afterSignOutUrl="/" appearance={{
              elements: {
                userButtonAvatarBox: 'w-9 h-9 border border-[#E5E7EB]'
              }
            }} />
          </SignedIn>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-[#E5E7EB] hover:bg-[#FFF2BD]/30 z-50 focus:outline-none transition-all duration-300"
            aria-label="Toggle menu"
          >
            <div className="flex flex-col justify-between w-5 h-4">
              <span className={`h-0.5 w-full bg-[#1A1C21] rounded-full transition-all duration-300 ${isMobileMenuOpen ? 'rotate-45 translate-y-[7px]' : ''}`} />
              <span className={`h-0.5 w-full bg-[#1A1C21] rounded-full transition-all duration-300 ${isMobileMenuOpen ? 'opacity-0 scale-0' : 'opacity-100'}`} />
              <span className={`h-0.5 w-full bg-[#1A1C21] rounded-full transition-all duration-300 ${isMobileMenuOpen ? '-rotate-45 -translate-y-[7px]' : ''}`} />
            </div>
          </button>
        </div>

        {/* Animated Mobile Navigation Dropdown Menu */}
        <div className={`
          absolute top-20 left-0 right-0 bg-[#FCFBF7] border-b border-[#E5E7EB] shadow-lg transition-all duration-300 ease-in-out md:hidden overflow-hidden z-30
          ${isMobileMenuOpen ? 'max-h-96 opacity-100 py-6 px-6' : 'max-h-0 opacity-0 pointer-events-none'}
        `}>
          <div className="flex flex-col gap-4">
            <a 
              href="#features" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="font-body text-base font-semibold text-[#1A1C21]/80 hover:text-[#285CCC] transition-colors py-1"
            >
              Features
            </a>
            <a 
              href="#how-it-works" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="font-body text-base font-semibold text-[#1A1C21]/80 hover:text-[#285CCC] transition-colors py-1"
            >
              How it Works
            </a>
            <a 
              href="#pricing" 
              onClick={() => setIsMobileMenuOpen(false)}
              className="font-body text-base font-semibold text-[#1A1C21]/80 hover:text-[#285CCC] transition-colors py-1"
            >
              Pricing
            </a>

            <div className="h-px bg-[#E5E7EB] my-2" />

            <SignedIn>
              <Link 
                to="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="font-body text-base font-semibold text-[#1A1C21]/85 hover:text-[#285CCC] transition-colors py-1"
              >
                Go to Dashboard
              </Link>
            </SignedIn>

            <SignedOut>
              <div className="flex flex-col gap-3">
                <Link 
                  to="/sign-in"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="font-body text-base font-semibold text-[#285CCC] hover:text-[#285CCC]/80 text-center py-2 border border-[#285CCC]/25 rounded-full"
                >
                  Sign In
                </Link>
                <Link 
                  to="/sign-up"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center font-display text-base font-bold rounded-full bg-[#285CCC] py-3 text-white hover:bg-[#285CCC]/90 transition-all shadow-sm text-center"
                >
                  Start for Free
                </Link>
              </div>
            </SignedOut>
          </div>
        </div>

      </div>
    </header>
  );
};

export default Navbar;
