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
          'radial-gradient(circle at 50% 48%, #1E40B8 0%, #04115C 52%, #020A38 100%)',
      }}
    >
      {/* Warm Bone circular iris blooming smoothly from behind the shrinking Crown-J */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#ECE7DC] animate-splash-iris"
      />

      {/* Subtle Glacier Blue expanding ring accent as Crown-J settles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 w-28 h-28 sm:w-36 sm:h-36 rounded-full border-2 border-[#1E40B8]/35 animate-splash-ring"
      />

      <div className="splash-v2-stage relative z-10 flex items-center justify-center w-full max-w-md px-6 h-40">
        {/* Stage 1: Giant Warm Bone Crown-J fills Royal Cobalt screen, shrinks smoothly, turns Royal Cobalt */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 animate-splash-mark">
          <img
            src="/symbol-j-bone-v2.svg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-contain animate-splash-bone-mark"
          />
          <img
            src="/symbol-j-royal-v2.svg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-contain animate-splash-royal-mark"
          />
        </div>

        {/* Stage 2: Crisp vector v2 wordmark lockup reveals cleanly at center */}
        <div className="absolute flex flex-col items-center justify-center animate-splash-lockup">
          <img
            src="/brand-logo-light-v2.svg"
            alt="Journey Car Rentals"
            className="h-20 sm:h-24 w-auto object-contain"
          />
          <div
            aria-hidden="true"
            className="mt-1.5 h-[2px] w-44 sm:w-52 rounded-full bg-gradient-to-r from-transparent via-[#1E40B8] to-transparent animate-splash-accent"
          />
        </div>
      </div>
    </div>
  );
};
