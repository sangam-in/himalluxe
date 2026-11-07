import React from 'react';

export const PhilosophySection: React.FC = () => {
  return (
    <section id="philosophy" className="py-16 sm:py-20 lg:py-24 bg-[#F6F4EE] border-b border-[#EAE6DF]/60">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
        
        {/* Section Header */}
        <div className="max-w-xl space-y-4">
          <span className="text-[11px] tracking-[0.3em] uppercase text-[#7A8074] font-medium block">
            THE HIMALLUXE COLLECTION
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#1C3F30] font-normal leading-tight text-balance">
            Product Details, Clearly Presented
          </h2>
          <p className="text-sm text-[#52574E] font-light leading-relaxed">
            Browse Shilajit resin, Bee Pollen, Hibiscus Flower Tea, and Honey Bee Soap. Check each product package for complete ingredient, origin, and use information.
          </p>
        </div>

        {/* 3 Pillars - Minimal, Unboxed, Airy */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 lg:gap-16 pt-4 border-t border-[#EAE6DF]/80">
          
          <div className="space-y-3">
            <span className="font-mono text-xs text-[#7A8074] block">
              01
            </span>
            <h3 className="font-serif text-lg font-normal text-[#1C3F30]">
              Premium Shilajit
            </h3>
            <p className="text-xs text-[#52574E] leading-relaxed font-light">
              The product image shows a 25 g jar. Other size options and current prices are listed in the product details.
            </p>
          </div>

          <div className="space-y-3">
            <span className="font-mono text-xs text-[#7A8074] block">
              02
            </span>
            <h3 className="font-serif text-lg font-normal text-[#1C3F30]">
              Bee Pollen
            </h3>
            <p className="text-xs text-[#52574E] leading-relaxed font-light">
              The jar shown lists a net weight of 100 g. Refer to the product packaging for complete ingredient and serving information.
            </p>
          </div>

          <div className="space-y-3">
            <span className="font-mono text-xs text-[#7A8074] block">
              03
            </span>
            <h3 className="font-serif text-lg font-normal text-[#1C3F30]">
              Tea &amp; Soap
            </h3>
            <p className="text-xs text-[#52574E] leading-relaxed font-light">
              Hibiscus Flower Tea and Honey Bee Soap are shown with their product photos. Check each package for full ingredients and use instructions.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
};
