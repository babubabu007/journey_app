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

  useEffect(() => {
    if (!visible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Unmount cleanly right after the 4.2s motion intro finishes
    const hideTimer = window.setTimeout(() => setVisible(false), 4300);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-label="Loading Journey Car Rentals"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-hidden animate-splash-overlay select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 48%, #EF4444 0%, #DC2626 52%, #B91C1C 100%)',
      }}
    >
      {/* Pure-white circular iris blooming smoothly from behind the shrinking J */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-white animate-splash-iris"
      />

      {/* Subtle crimson expanding ring accent when J settles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 w-28 h-28 sm:w-36 sm:h-36 rounded-full border-2 border-[#DC2626]/40 animate-splash-ring"
      />

      {/* Center Lockup Stage — mathematically aligned on both mobile & desktop */}
      <div className="splash-lockup relative z-10 flex items-center justify-center gap-3.5 sm:gap-[18px]">
        {/* J-arrow emblem: starts full-screen in white on red, slowly shrinks, glides left, morphs to brand colors */}
        <div className="relative w-[74px] h-[64px] sm:w-[96px] sm:h-[83px] shrink-0 animate-splash-mark-motion">
          <img
            src="/splash-j-white.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-contain animate-splash-white-mark"
          />
          <img
            src="/splash-j-brand.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-contain animate-splash-brand-mark"
          />
        </div>

        {/* Wordmark mask-wipes smoothly outward beside the settled J-arrow */}
        <div className="relative w-[174px] sm:w-[230px] shrink-0 flex flex-col justify-center">
          <img
            src="/splash-wordmark-dark.webp"
            alt="Journey Car Rentals"
            className="w-full h-auto object-contain animate-splash-wordmark-wipe"
          />
          <div
            aria-hidden="true"
            className="mt-1.5 h-[2px] w-full rounded-full bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-transparent animate-splash-accent"
          />
        </div>
      </div>
    </div>
  );
};
