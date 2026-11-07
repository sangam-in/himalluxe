import React, { useState } from 'react';
import { ShoppingBag, ShieldCheck, Menu, X } from 'lucide-react';
import { CartItem } from '../types';
import logo from '../assets/images/himalluxe_logo.png';

interface NavbarProps {
  cart: CartItem[];
  onOpenCart: () => void;
  onOpenTracker: () => void;
  onOpenContact: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  cart,
  onOpenCart,
  onOpenTracker,
  onOpenContact,
  onScrollToSection
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-[#f7f5eb]/90 backdrop-blur-md border-b border-[#EAE6DF]/60 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
        
        {/* Brand logo */}
        <button 
          onClick={() => onScrollToSection('hero')} 
          className="text-left group focus:outline-none"
          aria-label="Himalluxe home"
        >
          <img
            src={logo}
            alt="Himalluxe"
            className="w-36 sm:w-48 h-auto object-contain group-hover:opacity-80 transition-opacity"
          />
        </button>

        {/* Quiet Editorial Navigation Links: Home, Shop, FAQ, Contact */}
        <nav className="hidden md:flex items-center gap-10 text-xs tracking-widest uppercase font-medium text-[#4A4E46]">
          <button 
            onClick={() => onScrollToSection('hero')} 
            className="hover:text-[#1C3F30] transition-colors"
          >
            Home
          </button>
          <button 
            onClick={() => onScrollToSection('products')} 
            className="hover:text-[#1C3F30] transition-colors"
          >
            Shop
          </button>
          <button 
            onClick={() => onScrollToSection('faqs')} 
            className="hover:text-[#1C3F30] transition-colors"
          >
            FAQ
          </button>
          <button 
            onClick={onOpenContact} 
            className="hover:text-[#1C3F30] transition-colors"
          >
            Contact
          </button>
        </nav>

        {/* Minimal Action Controls */}
        <div className="flex items-center gap-5">
          {/* Cart Icon & Count */}
          <button
            onClick={onOpenCart}
            aria-label="Open shopping bag"
            className="flex items-center gap-2 text-xs tracking-wider uppercase font-medium text-[#1C3F30] hover:opacity-75 transition-opacity"
          >
            <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
            <span className="font-mono text-xs tabular-nums">
              ({totalCartCount})
            </span>
          </button>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1 text-[#1C1E1B]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 stroke-[1.5]" /> : <Menu className="w-5 h-5 stroke-[1.5]" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#EAE6DF] bg-[#f7f5eb] px-6 py-6 space-y-4">
          <div className="flex flex-col space-y-4 text-xs tracking-widest uppercase font-medium text-[#1C1E1B]">
            <button
              onClick={() => {
                onScrollToSection('hero');
                setMobileMenuOpen(false);
              }}
              className="text-left py-1 hover:text-[#1C3F30]"
            >
              Home
            </button>
            <button
              onClick={() => {
                onScrollToSection('products');
                setMobileMenuOpen(false);
              }}
              className="text-left py-1 hover:text-[#1C3F30]"
            >
              Shop
            </button>
            <button
              onClick={() => {
                onScrollToSection('faqs');
                setMobileMenuOpen(false);
              }}
              className="text-left py-1 hover:text-[#1C3F30]"
            >
              FAQ
            </button>
            <button
              onClick={() => {
                onOpenContact();
                setMobileMenuOpen(false);
              }}
              className="text-left py-1 hover:text-[#1C3F30]"
            >
              Contact
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
