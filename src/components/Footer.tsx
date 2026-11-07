import React from 'react';

interface FooterProps {
  onScrollToSection: (sectionId: string) => void;
  onOpenTracker: () => void;
  onOpenContact: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onScrollToSection,
  onOpenTracker,
  onOpenContact
}) => {
  return (
    <footer className="bg-[#1C3F30] text-[#FBF9F5] py-14 sm:py-16 lg:py-20">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-10 lg:gap-12">
          
          {/* Brand Col */}
          <div className="md:col-span-6 space-y-4">
            <span className="font-serif text-2xl tracking-[0.25em] uppercase text-white block font-normal">
              HIMALLUXE
            </span>
            <p className="text-xs sm:text-sm text-white/70 font-light leading-relaxed max-w-sm">
              Explore Himalluxe Shilajit Resin, Bee Pollen, Hibiscus Flower Tea, and Honey Bee Soap. Refer to product packaging for complete ingredients and use instructions.
            </p>
            <div className="text-xs text-white/50 font-mono pt-2">
              Patan, Lalitpur · Kathmandu Valley, Nepal
            </div>
          </div>

          {/* Links Col 1 */}
          <div className="md:col-span-3 space-y-3">
            <span className="text-[10px] tracking-[0.25em] uppercase font-medium text-white/60 block">
              Navigation
            </span>
            <ul className="space-y-2.5 text-xs text-white/80">
              <li>
                <button
                  onClick={() => onScrollToSection('hero')}
                  className="hover:text-white transition-colors"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => onScrollToSection('products')}
                  className="hover:text-white transition-colors"
                >
                  Shop
                </button>
              </li>
              <li>
                <button
                  onClick={() => onScrollToSection('faqs')}
                  className="hover:text-white transition-colors"
                >
                  FAQ
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenContact}
                  className="hover:text-white transition-colors"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* Links Col 2 */}
          <div className="md:col-span-3 space-y-3">
            <span className="text-[10px] tracking-[0.25em] uppercase font-medium text-white/60 block">
              Inquiries
            </span>
            <ul className="space-y-2.5 text-xs text-white/80">
              <li>
                <button
                  onClick={onOpenContact}
                  className="hover:text-white transition-colors"
                >
                  Direct Dispensary Contact
                </button>
              </li>
              <li className="text-white/60 text-xs">
                Kathmandu &amp; Nationwide Delivery
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Line */}
        <div className="pt-6 sm:pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between text-[11px] text-white/50 gap-4">
          <p>© {new Date().getFullYear()} Himalluxe Natural Products Pvt. Ltd.</p>
          <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2">
            <span>Shilajit</span>
            <span>·</span>
            <span>Bee Pollen</span>
            <span>·</span>
            <span>Hibiscus Tea</span>
            <span>·</span>
            <span>Honey Bee Soap</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
