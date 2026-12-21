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
    const fadeTimer = window.setTimeout(() => setFading(true), 1400);
    const hideTimer = window.setTimeout(() => setVisible(false), 1850);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-label="Loading Journey Car Rentals"
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center bg-gradient-to-br from-[#161616] via-[#0A0A0A] to-[#240707] text-white transition-opacity duration-450 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-5 px-6 animate-splash-drive">
        <img
          src="/brand-logo.webp"
          alt="Journey Car Rentals"
          className="h-14 sm:h-16 w-auto object-contain"
        />

        {/* Smooth red highway sweep bar (replaces blinking pulse) */}
        <div className="w-40 h-1 rounded-full bg-white/10 overflow-hidden">
          <div className="w-1/2 h-full rounded-full bg-gradient-to-r from-transparent via-[#DC2626] to-[#EF4444] animate-splash-road" />
        </div>
      </div>
    </div>
  );
};
