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
    const fadeTimer = window.setTimeout(() => setFading(true), 1100);
    const hideTimer = window.setTimeout(() => setVisible(false), 1500);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-label="Loading Journey Car Rentals"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#0A0A0A] via-[#1C0A0A] to-[#7F1D1D] text-white transition-opacity duration-400 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-4 animate-pulse">
        <div className="w-24 h-24 rounded-3xl bg-black/60 backdrop-blur-md p-1.5 shadow-2xl border border-red-500/40 flex items-center justify-center overflow-hidden">
          <img src="/logo.jpg" alt="Journey Car Rentals" className="w-full h-full object-cover rounded-2xl" />
        </div>
        <div className="text-center">
          <div className="font-display font-bold text-xl tracking-wider text-white">
            JOURNEY
          </div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.24em] text-red-400 mt-0.5">
            Car Rentals
          </div>
        </div>
      </div>
    </div>
  );
};
