import React from 'react';
import heroImg from '../assets/images/hero_himalayan_peaks.jpg';

interface HeroProps {
  onExploreClick: () => void;
  onPhilosophyClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreClick, onPhilosophyClick }) => {
  return (
    <section id="hero" className="relative bg-[#FBF9F5] border-b border-[#EAE6DF]/60">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-center">
          
          {/* Typography side */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-7">
            <span className="text-[11px] tracking-[0.3em] uppercase text-[#7A8074] font-medium block">
              Nepal Himalayas · 16,500 Feet
            </span>

            <h1             className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#1C3F30] font-normal leading-[1.08] tracking-tight text-balance">
              Pure Botanicals &amp; Sacred Mountain Resins
            </h1>

            <p className="text-sm sm:text-base text-[#52574E] font-light leading-relaxed max-w-md">
              Himalluxe offers solar-purified Gold Grade Shilajit resin, raw cliff honey, and hand-foraged alpine botanicals directly from high-altitude Nepal.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3 sm:gap-5">
              <button
                onClick={onExploreClick}
                className="px-5 sm:px-7 py-3 text-[10px] sm:text-xs tracking-widest uppercase font-medium text-[#FBF9F5] bg-[#1C3F30] hover:bg-[#142C22] transition-colors whitespace-nowrap"
              >
                View Collection
              </button>
              <button
                onClick={onPhilosophyClick}
                className="px-5 sm:px-7 py-3 text-[10px] sm:text-xs tracking-widest uppercase font-medium text-[#1C3F30] hover:text-[#12281F] border border-[#1C3F30]/25 hover:border-[#1C3F30] transition-colors whitespace-nowrap"
              >
                Our Origin
              </button>
            </div>
          </div>

          {/* Minimalist image showcase */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] sm:aspect-[16/11] overflow-hidden bg-[#F4F1EA]">
              <img
                src={heroImg}
                alt="High-altitude Himalayan peaks in Nepal"
                loading="eager"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
