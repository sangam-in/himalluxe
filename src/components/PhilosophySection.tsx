import React from 'react';

export const PhilosophySection: React.FC = () => {
  return (
    <section id="philosophy" className="py-16 sm:py-20 lg:py-24 bg-[#F6F4EE] border-b border-[#EAE6DF]/60">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        
        {/* Section Header */}
        <div className="max-w-xl space-y-4">
          <span className="text-[11px] tracking-[0.3em] uppercase text-[#7A8074] font-medium block">
            Origin &amp; Discipline
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#1C3F30] font-normal leading-tight text-balance">
            Rooted in Himalayan Altitudes, Verified by Science
          </h2>
          <p className="text-sm text-[#52574E] font-light leading-relaxed">
            We harvest only at high elevations where glacier melt, soil minerals, and air remain uncontaminated. Every batch is solar-cured and independently tested for purity.
          </p>
        </div>

        {/* 3 Pillars - Minimal, Unboxed, Airy */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 lg:gap-16 pt-4 border-t border-[#EAE6DF]/80">
          
          <div className="space-y-3">
            <span className="font-mono text-xs text-[#7A8074] block">
              01
            </span>
            <h3 className="font-serif text-lg font-normal text-[#1C3F30]">
              Terroir Above 16,000 Feet
            </h3>
            <p className="text-xs text-[#52574E] leading-relaxed font-light">
              Our Shilajit resin and mountain botanicals are foraged from Upper Dolpo and Mustang—isolated alpine rock faces untouched by industrial runoff.
            </p>
          </div>

          <div className="space-y-3">
            <span className="font-mono text-xs text-[#7A8074] block">
              02
            </span>
            <h3 className="font-serif text-lg font-normal text-[#1C3F30]">
              Surya Tapi Solar Purification
            </h3>
            <p className="text-xs text-[#52574E] leading-relaxed font-light">
              No industrial boiling or chemicals. Pure spring water and Triphala are solar-infused over 45 days under Himalayan sunlight, preserving &gt;84% fulvic acid.
            </p>
          </div>

          <div className="space-y-3">
            <span className="font-mono text-xs text-[#7A8074] block">
              03
            </span>
            <h3 className="font-serif text-lg font-normal text-[#1C3F30]">
              Indigenous Honey Hunters
            </h3>
            <p className="text-xs text-[#52574E] leading-relaxed font-light">
              We collaborate with traditional Gurung cliff honey hunters in the Annapurnas, adhering to regenerative seasonal limits that sustain the hives.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
};
