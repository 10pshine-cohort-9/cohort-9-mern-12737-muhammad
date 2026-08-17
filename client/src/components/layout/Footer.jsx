import React from 'react';

const Footer = () => {
  return (
    <footer className="w-full bg-[#FCFBF7] border-t border-[#E5E7EB] py-8 px-6 lg:px-10">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-semibold text-[#6B8B90]">
        
        {/* Brand Name */}
        <div className="font-display font-black tracking-tight text-[#1A1C21] text-sm flex items-center gap-1.5">
          <svg className="w-5 h-5 text-[#285CCC]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 1 0 0-8c-2 0-4 1.33-6 4Z" />
          </svg>
          <span>Noteful</span>
        </div>
        
        {/* Copyright notice */}
        <div>
          © {new Date().getFullYear()} Noteful Inc. All rights reserved.
        </div>
        
        {/* Footer links */}
        <div className="flex gap-6">
          <a href="#privacy" className="hover:text-[#1A1C21] transition-colors">Privacy</a>
          <a href="#terms" className="hover:text-[#1A1C21] transition-colors">Terms</a>
          <a href="#contact" className="hover:text-[#1A1C21] transition-colors">Contact</a>
        </div>
        
      </div>
    </footer>
  );
};

export default Footer;
