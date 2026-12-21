import React from 'react';
import { MessageCircle, Phone, Ticket } from 'lucide-react';

interface HeaderProps {
  bookingsCount: number;
  onOpenBookings: () => void;
  onNavigateSection?: (sectionId: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  bookingsCount,
  onOpenBookings,
  onNavigateSection,
}) => {
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (onNavigateSection) {
      e.preventDefault();
      onNavigateSection(sectionId);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0A] text-white border-b border-red-900/40 pt-safe">
      <div className="max-w-5xl mx-auto px-3.5 sm:px-6 h-14 sm:h-15 flex items-center justify-between gap-3">
        {/* Brand */}
        <a
          href="#top"
          onClick={(e) => handleNavClick(e, 'top')}
          className="flex items-center gap-2 shrink-0"
        >
          <img
            src="/brand-logo.webp"
            alt="Journey Car Rentals"
            className="h-9 sm:h-10 w-auto rounded-md object-contain"
          />
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-neutral-300">
          <a
            href="#search-cabs"
            onClick={(e) => handleNavClick(e, 'search-cabs')}
            className="text-white font-semibold"
          >
            Book
          </a>
          <a
            href="#results"
            onClick={(e) => handleNavClick(e, 'results')}
            className="hover:text-red-400 transition-colors"
          >
            Cabs
          </a>
          <a
            href="#routes"
            onClick={(e) => handleNavClick(e, 'routes')}
            className="hover:text-red-400 transition-colors"
          >
            Routes
          </a>
          <a
            href="#tariffs"
            onClick={(e) => handleNavClick(e, 'tariffs')}
            className="hover:text-red-400 transition-colors"
          >
            Tariffs
          </a>
          <a
            href="#faq"
            onClick={(e) => handleNavClick(e, 'faq')}
            className="hover:text-red-400 transition-colors"
          >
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
