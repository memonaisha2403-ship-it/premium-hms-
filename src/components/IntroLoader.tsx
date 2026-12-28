import React, { useEffect, useState } from 'react';

const INTRO_SESSION_KEY = 'taqvion_3d_intro_seen';

export const IntroLoader: React.FC = () => {
  const [phase, setPhase] = useState<'visible' | 'collapsing' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = window.sessionStorage.getItem(INTRO_SESSION_KEY) === '1';
    return reduced || seen ? 'done' : 'visible';
  });

  useEffect(() => {
    if (phase === 'done') return;

    const collapseTimer = window.setTimeout(() => {
      setPhase('collapsing');
    }, 800);

    const doneTimer = window.setTimeout(() => {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
      setPhase('done');
    }, 1450);

    return () => {
      window.clearTimeout(collapseTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#020B2D] select-none pointer-events-none"
      style={{
        clipPath:
          phase === 'collapsing' ? 'inset(100% 0 0 0)' : 'inset(0 0 0 0)',
        transition: 'clip-path 600ms cubic-bezier(0.65, 0, 0.35, 1)',
      }}
    >
      <div
        className="flex flex-col items-center gap-6"
        style={{
          opacity: phase === 'collapsing' ? 0 : 1,
          transform:
            phase === 'collapsing' ? 'translateY(18px)' : 'translateY(0)',
          transition: 'opacity 360ms ease, transform 420ms ease',
        }}
      >
        <div className="relative p-1 rounded-2xl border border-[#12D9FF]/40 shadow-[0_0_60px_-8px_rgba(18,217,255,0.45)]">
          <img
            src="/assets/aistudio/logo_9b419a5f.jpeg"
            alt="TAQVION logo"
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover"
          />
        </div>
        <div className="text-center space-y-1.5">
          <p className="text-lg sm:text-xl font-semibold tracking-[0.28em] text-white">
            TAQVION HMS
          </p>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#12D9FF]/80">
            Digital Hospital Ecosystem
          </p>
        </div>
      </div>
    </div>
  );
};
