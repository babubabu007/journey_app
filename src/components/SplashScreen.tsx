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
      className={`fixed inset-0 z-[60] flex flex-col items-center justify-center bg-gradient-to-br from-[#0068B5] via-[#004E8C] to-[#002D54] text-white transition-opacity duration-450 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Flicker / pulse shortcut launch logo */}
      <div className="flex flex-col items-center gap-5 animate-[pulse_0.9s_ease-in-out_infinite]">
        <div className="w-24 h-24 rounded-3xl bg-white/15 backdrop-blur-md p-1.5 shadow-2xl border border-white/30 flex items-center justify-center overflow-hidden">
          <img
            src="/app-icon.jpg"
            alt="Journey Car Rentals"
            className="w-full h-full object-cover rounded-2xl"
          />
        </div>
        <img
          src="/brand-logo.png"
          alt="Journey Car Rentals"
          className="h-10 w-auto object-contain rounded-md shadow-lg"
        />
      </div>
    </div>
  );
};
