import React, { useEffect, useState } from 'react';

function isPwaStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true ||
    window.location.search.includes('source=pwa')
  );
}

export const SplashScreen: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => isPwaStandalone());
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const fadeTimer = window.setTimeout(() => setFading(true), 1650);
    const hideTimer = window.setTimeout(() => setVisible(false), 2150);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-label="Loading Journey Car Rentals"
      className={`fixed inset-0 z-[60] flex items-center justify-center bg-[#0A0A0A] overflow-hidden transition-all duration-500 ease-out ${
        fading ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle crimson ambient glow behind center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-72 h-72 rounded-full bg-[#DC2626]/15 blur-3xl"
      />

      <div className="relative flex items-center justify-center w-full max-w-sm px-6 h-32">
        {/* Stage 1: Full-screen J mark that compresses smoothly into center */}
        <img
          src="/app-icon.webp"
          alt=""
          aria-hidden="true"
          className="absolute w-28 h-28 sm:w-32 sm:h-32 object-contain animate-splash-j-compress"
        />

        {/* Stage 2: Adapts seamlessly into the full horizontal brand logo */}
        <img
          src="/brand-logo.webp"
          alt="Journey Car Rentals"
          className="relative h-14 sm:h-16 w-auto object-contain animate-splash-wordmark"
        />
      </div>
    </div>
  );
};
