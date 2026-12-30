import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Monitor } from 'lucide-react';
import { HmsModule, LIVE_HMS_URL } from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import { InteractivePreview } from './InteractivePreview';
import { RouteKey } from './Header';

interface SoftwareHero3DProps {
  onNavigate: (route: RouteKey) => void;
  onExplorePanels: () => void;
}

const HERO_TABS: { id: HmsModule['previewKind']; label: string; title: string }[] = [
  { id: 'dashboard', label: 'Administration', title: 'Hospital Administration Workspace' },
  { id: 'patients', label: 'Reception', title: 'Reception & OPD Scheduling' },
  { id: 'clinical', label: 'Doctor EMR', title: 'Doctor Consultation Workspace' },
  { id: 'lab', label: 'Laboratory', title: 'Laboratory Information System' },
  { id: 'billing', label: 'Billing', title: 'Unified Hospital Billing' },
];

export const SoftwareHero3D: React.FC<SoftwareHero3DProps> = ({
  onNavigate,
  onExplorePanels,
}) => {
  const { homepageContent, heroMediaConfig } = useCms();
  const [activeTab, setActiveTab] = useState<HmsModule['previewKind']>('dashboard');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const uploadedHeroShot = heroMediaConfig.primaryUrl?.trim() || '';
  const uploadedSecondaryShot = heroMediaConfig.secondaryUrl?.trim() || '';
  const currentTab = HERO_TABS.find((t) => t.id === activeTab) || HERO_TABS[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: -ny * 3.5, y: nx * 4.5 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <section
      aria-label="TAQVION HMS Software Overview"
      className="relative overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#F4F8FC] to-[#EAF5FB]/75 border-b border-[#DFE8EF]"
    >
      {/* Subtle light architectural software grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 software-grid-light opacity-70"
      />
      {/* Restrained soft blue light wash behind device */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-6%] w-[640px] h-[520px] rounded-full bg-[#12D9FF]/12 blur-[120px]"
      />

      <div className="relative max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* LEFT: Enterprise Software Positioning */}
          <div className="lg:col-span-5 space-y-6">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#087EA4]">
              TAQVION HMS · Specialized Hospital Software
            </p>

            <h1 className="text-[clamp(2.15rem,4vw,3.5rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#020B2D]">
              {homepageContent.title || 'Your hospital deserves more than ordinary software.'}
            </h1>

            <p className="text-lg font-semibold text-[#102746]">
              {homepageContent.body || 'Meet TAQVION HMS.'}
            </p>

            <p className="text-base text-[#536579] leading-relaxed max-w-xl">
              {homepageContent.subtitle ||
                'Specialized hospital management software designed to bring departments, workflows and everyday hospital operations together.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onExplorePanels}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#102746] transition-colors whitespace-nowrap cursor-pointer"
              >
                {homepageContent.ctaPrimaryLabel || 'Explore TAQVION HMS'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('demo')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white border border-[#DFE8EF] text-[#020B2D] text-sm font-semibold hover:border-[#087EA4] hover:bg-[#EAF5FB]/50 transition-colors whitespace-nowrap cursor-pointer"
              >
                {homepageContent.ctaSecondaryLabel || 'Request a Personal Demo'}
              </button>
            </div>

            <div className="pt-4 border-t border-[#DFE8EF] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#536579]">
              <a
                href={homepageContent.liveAppUrl || LIVE_HMS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#087EA4] hover:text-[#020B2D] transition-colors"
              >
                Open Live Hosted Preview
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('video-showcase')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex items-center gap-1 font-semibold text-[#020B2D] hover:text-[#087EA4] transition-colors cursor-pointer"
              >
                Watch Before &amp; After Video
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#102746]">
                Projects from ₹1,50,000 onwards
              </span>
            </div>
          </div>

          {/* RIGHT: Realistic 3D Perspective Software Device Showcase */}
          <div
            className="lg:col-span-7"
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
          >
            {/* Interactive panel switcher tabs */}
            <div
              role="tablist"
              aria-label="Preview TAQVION HMS software views"
              className="flex flex-wrap items-center gap-1.5 mb-4"
            >
              {HERO_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'bg-[#020B2D] text-white'
                        : 'bg-white text-[#536579] border border-[#DFE8EF] hover:text-[#020B2D] hover:border-[#087EA4]/50'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* CSS 3D Perspective Stage */}
            <div style={{ perspective: '1600px' }} className="relative">
              {/* Secondary offset perspective card (desktop only) */}
              {uploadedSecondaryShot && (
                <div
                  aria-hidden="true"
                  className="hidden xl:block absolute -right-5 -bottom-5 w-60 rounded-xl overflow-hidden border border-[#DFE8EF] bg-white shadow-xl z-20"
                  style={{
                    transform: `translate3d(0, 0, 40px) rotateX(${tilt.x * 0.6}deg) rotateY(${tilt.y * 0.6 - 4}deg)`,
                    transition: 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <img
                    src={uploadedSecondaryShot}
                    alt="Secondary TAQVION HMS interface screenshot"
                    referrerPolicy="no-referrer"
                    className="w-full h-36 object-cover"
                  />
                </div>
              )}

              {/* Realistic Laptop / Monitor Chassis */}
              <div
                className="relative z-10 rounded-2xl bg-[#020B2D] p-2.5 sm:p-3.5 shadow-[0_32px_70px_-24px_rgba(2,11,45,0.34),0_8px_20px_-8px_rgba(8,126,164,0.18)] border border-[#102746] motion-reduce:transform-none"
                style={{
                  transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                  transition: 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {/* Device Top Bezel / Browser Chrome */}
                <div className="flex items-center justify-between px-3 py-2 mb-2 rounded-lg bg-[#102746]/80 text-[11px] text-[#EAF5FB]/85">
                  <div className="flex items-center gap-2 min-w-0">
                    <Monitor className="w-3.5 h-3.5 text-[#12D9FF] shrink-0" />
                    <span className="truncate font-medium">
                      {uploadedHeroShot && activeTab === 'dashboard'
                        ? 'TAQVION HMS · Uploaded Dashboard Screenshot'
                        : `TAQVION HMS · ${currentTab.title}`}
                    </span>
                  </div>
                  <span className="font-mono text-[#12D9FF]/90 whitespace-nowrap shrink-0 ml-3">
                    taqvionhms.site
                  </span>
                </div>

                {/* Screen Viewport */}
                <div className="rounded-xl overflow-hidden bg-white border border-white/10">
                  {uploadedHeroShot && activeTab === 'dashboard' ? (
                    <img
                      src={uploadedHeroShot}
                      alt="Actual TAQVION HMS dashboard screenshot"
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[16/10] object-cover object-top"
                    />
                  ) : (
                    <div className="bg-[#F4F8FC] p-2 sm:p-3">
                      <InteractivePreview
                        kind={activeTab}
                        title={currentTab.title}
                      />
                    </div>
                  )}
                </div>

                {/* Laptop Base Lip */}
                <div
                  aria-hidden="true"
                  className="mx-auto mt-2.5 h-1.5 w-28 rounded-full bg-white/18"
                />
              </div>
            </div>

            <p className="mt-3 text-xs text-[#536579] flex flex-wrap items-center justify-between gap-2">
              <span>
                {uploadedHeroShot && activeTab === 'dashboard'
                  ? 'Displaying Founder-uploaded TAQVION HMS screenshot.'
                  : 'Illustrative interface preview — replace with live screenshots in Founder Admin.'}
              </span>
              <span className="text-[#102746] font-medium">
                Desktop &amp; tablet ready
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
