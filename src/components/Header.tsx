import React from 'react';
import { MessageCircle, Phone, Ticket } from 'lucide-react';

interface HeaderProps {
  bookingsCount: number;
  onOpenBookings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ bookingsCount, onOpenBookings }) => {
  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0A] text-white border-b border-red-900/40">
      <div className="max-w-5xl mx-auto px-3.5 sm:px-6 h-13 sm:h-15 flex items-center justify-between gap-3">
        {/* Brand */}
        <a href="#top" className="flex items-center gap-2 shrink-0">
          <img src="/logo.jpg" alt="Journey Car Rentals" className="w-8 h-8 rounded-lg object-cover border border-red-500/40" />
          <div className="leading-none">
            <span className="font-display font-bold text-sm sm:text-base tracking-tight text-white block">
              JOURNEY
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#EF4444]">
              Car Rentals
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-neutral-300">
          <a href="#search-cabs" className="text-white font-semibold">
            Book
          </a>
          <a href="#results" className="hover:text-red-400 transition-colors">
            Cabs
          </a>
          <a href="#routes" className="hover:text-red-400 transition-colors">
            Routes
          </a>
          <a href="#tariffs" className="hover:text-red-400 transition-colors">
            Tariffs
          </a>
          <a href="#faq" className="hover:text-red-400 transition-colors">
            FAQ
          </a>
        </nav>

        {/* Compact Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenBookings}
            className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Ticket className="w-3.5 h-3.5 text-[#EF4444]" />
            <span>Trips</span>
            {bookingsCount > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#DC2626] text-white leading-none">
                {bookingsCount}
              </span>
            )}
          </button>

          <a
            href="https://wa.me/919566667165?text=Hello%20Journey%20Car%20Rentals%2C%20I%20would%20like%20to%20book%20a%20cab."
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp"
            className="px-2.5 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-semibold transition-colors flex items-center gap-1"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>

          <a
            href="tel:+919566667165"
            className="px-3 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <Phone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">95666 67165</span>
            <span className="sm:hidden">Call</span>
          </a>
        </div>
      </div>
    </header>
  );
};
