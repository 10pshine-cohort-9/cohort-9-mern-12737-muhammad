import React from 'react';
import { Link } from 'react-router-dom';
import { SignedIn, SignedOut } from '@clerk/clerk-react';
import { Search, Type, RefreshCw, Mic, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="flex-1 bg-[#FCFBF7] text-[#1A1C21]">
      
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 pt-20 pb-16 text-center">
        <h1 className="font-display text-5xl md:text-[64px] tracking-tight font-extrabold text-[#1A1C21] leading-[1.1] mt-6 max-w-4xl mx-auto">
          Organize your thoughts,<br />beautifully.
        </h1>
        
        <p className="font-body text-base md:text-[18px] text-[#6B8B90] max-w-2xl mx-auto mt-6 leading-[1.6]">
          The simplest way to capture notes, transcribe audio, and stay productive in a clutter-free environment. Designed for clarity.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4 items-center">
          <SignedIn>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-full bg-[#285CCC] px-8 py-4 font-display text-sm font-bold text-white hover:bg-[#285CCC]/95 transition-all shadow-md shadow-[#285CCC]/10"
            >
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          </SignedIn>
          
          <SignedOut>
            <Link
              to="/sign-up"
              className="rounded-full bg-[#285CCC] px-8 py-4 font-display text-sm font-bold text-white hover:bg-[#285CCC]/95 transition-all shadow-md shadow-[#285CCC]/10"
            >
              Start Writing for Free
            </Link>
            <Link
              to="/sign-in"
              className="rounded-full border border-[#D1D5DB] px-8 py-4 font-display text-sm font-bold text-[#1A1C21] hover:bg-[#FFF2BD]/30 hover:border-[#1A1C21]/20 transition-all"
            >
              Sign In
            </Link>
          </SignedOut>
        </div>

        {/* Hero Mockup Frame */}
        <div className="mt-16 max-w-5xl mx-auto px-4">
          <div className="relative rounded-3xl bg-[#FAF8F2] p-4 shadow-sm border border-[#E5E7EB]/50">
            <img 
              src="/landing_hero.png" 
              alt="Noteful Dashboard Mockup" 
              className="w-full h-auto rounded-2xl shadow-md border border-[#E5E7EB]/30 hover:scale-[1.005] transition-transform duration-500"
            />
          </div>
        </div>
      </section>

      {/* Features Section (Curved Cream backdrop) */}
      <section className="bg-[#FAF8F2] rounded-t-[40px] md:rounded-t-[64px] border-t border-[#E5E7EB]/40 pt-24 pb-28 px-6">
        <div className="mx-auto max-w-7xl">
          
          {/* Header */}
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-[38px] font-bold text-[#1A1C21] tracking-tight">
              Everything you need, nothing you don't.
            </h2>
            <p className="font-body text-sm md:text-base text-[#6B8B90] mt-3">
              A focused toolset to enhance your thinking process.
            </p>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            
            {/* Card 1: Search */}
            <div className="group bg-white rounded-3xl p-8 border border-[#E5E7EB]/60 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgba(40,92,204,0.05)] hover:translate-y-[-2px] transition-all duration-300">
              <div className="w-12 h-12 rounded-full bg-[#EBF5F6] flex items-center justify-center mb-6">
                <Search className="w-5 h-5 text-[#285CCC]" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#1A1C21] mb-2 group-hover:text-[#285CCC] transition-colors">
                Real-time Search
              </h3>
              <p className="font-body text-sm text-[#6B8B90] leading-[1.6]">
                Find exactly what you're looking for instantly. Our powerful search indexes as you type, cutting through the noise.
              </p>
            </div>

            {/* Card 2: Editor (with decorative buttermilk circle) */}
            <div className="group relative overflow-hidden bg-white rounded-3xl p-8 border border-[#E5E7EB]/60 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgba(40,92,204,0.05)] hover:translate-y-[-2px] transition-all duration-300">
              {/* Decorative Circle bottom right */}
              <div className="absolute -bottom-10 -right-10 w-28 h-28 rounded-full bg-[#FFF2BD]/60 pointer-events-none group-hover:scale-110 transition-transform duration-500" />
              
              <div className="w-12 h-12 rounded-full bg-[#EBF5F6] flex items-center justify-center mb-6">
                <Type className="w-5 h-5 text-[#285CCC]" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#1A1C21] mb-2 group-hover:text-[#285CCC] transition-colors relative z-10">
                Rich Text Editor
              </h3>
              <p className="font-body text-sm text-[#6B8B90] leading-[1.6] relative z-10">
                Format with ease. Headings, lists, code blocks, and more, all available without breaking your flow.
              </p>
            </div>

            {/* Card 3: Auto-save */}
            <div className="group bg-white rounded-3xl p-8 border border-[#E5E7EB]/60 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgba(40,92,204,0.05)] hover:translate-y-[-2px] transition-all duration-300">
              <div className="w-12 h-12 rounded-full bg-[#EBF5F6] flex items-center justify-center mb-6">
                <RefreshCw className="w-5 h-5 text-[#285CCC]" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#1A1C21] mb-2 group-hover:text-[#285CCC] transition-colors">
                Seamless Auto-save
              </h3>
              <p className="font-body text-sm text-[#6B8B90] leading-[1.6]">
                Never lose a thought. Every keystroke is saved instantly and synced across all your devices securely.
              </p>
            </div>

            {/* Card 4: Audio Transcription */}
            <div className="group bg-white rounded-3xl p-8 border border-[#E5E7EB]/60 shadow-[0_4px_20px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgba(40,92,204,0.05)] hover:translate-y-[-2px] transition-all duration-300">
              <div className="w-12 h-12 rounded-full bg-[#EBF5F6] flex items-center justify-center mb-6">
                <Mic className="w-5 h-5 text-[#285CCC]" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#1A1C21] mb-2 group-hover:text-[#285CCC] transition-colors">
                Audio Transcription
              </h3>
              <p className="font-body text-sm text-[#6B8B90] leading-[1.6]">
                Convert voice memos to text automatically. Perfect for quick captures on the go or meeting notes.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Footer Call to Action */}
      <section className="bg-[#FCFBF7] py-24 text-center px-6">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-4xl md:text-[42px] font-extrabold text-[#1A1C21] tracking-tight">
            Ready to clear your mind?
          </h2>
          <p className="font-body text-sm md:text-base text-[#6B8B90] mt-4 max-w-md mx-auto">
            Join thousands of professionals organizing their workspace with Noteful.
          </p>
          
          <div className="mt-10">
            <Link
              to="/sign-up"
              className="rounded-full bg-[#285CCC] px-8 py-4 font-display text-sm font-bold text-white hover:bg-[#285CCC]/95 transition-all shadow-md shadow-[#285CCC]/10"
            >
              Start Writing for Free
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default LandingPage;
