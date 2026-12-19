import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

export type RouteKey =
  | 'home'
  | 'modules'
  | 'workflows'
  | 'platform'
  | 'demo'
  | 'pricing'
  | 'case-studies'
  | 'about'
  | 'contact'
  | 'admin';

interface HeaderProps {
  currentRoute: RouteKey;
  onNavigate: (route: RouteKey) => void;
}

const PRIMARY_LINKS: { label: string; route: RouteKey }[] = [
  { label: 'Modules', route: 'modules' },
  { label: 'Workflows', route: 'workflows' },
  { label: 'Platform', route: 'platform' },
  { label: 'Pricing', route: 'pricing' },
  { label: 'Company', route: 'about' },
];

export const Header: React.FC<HeaderProps> = ({ currentRoute, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDarkHeroTop = currentRoute === 'home';

  const handleLink = (route: RouteKey) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-200 ${
        isDarkHeroTop
          ? 'bg-[#020B2D]/95 border-white/10 text-white backdrop-blur-md'
          : 'bg-white/95 border-slate-200 text-[#020B2D] backdrop-blur-md'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark and wordmark */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className={`inline-flex items-center gap-2.5 text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer font-[var(--font-display)] ${
            isDarkHeroTop ? 'text-white' : 'text-[#020B2D]'
          }`}
        >
          <img
            src="/assets/aistudio/logo_9b419a5f.jpeg"
            alt="TAQVION logo"
            className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/10"
          />
          <span>TAQVION HMS</span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {PRIMARY_LINKS.map((link) => {
            const active =
              currentRoute === link.route ||
              (link.route === 'about' &&
                (currentRoute === 'case-studies' || currentRoute === 'contact'));
            return (
              <button
                key={link.route}
                type="button"
                onClick={() => handleLink(link.route)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isDarkHeroTop
                    ? active
                      ? 'text-[#12D9FF]'
                      : 'text-slate-200 hover:text-white'
                    : active
                    ? 'text-[#020B2D]'
                    : 'text-slate-600 hover:text-[#020B2D]'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] ${
                      isDarkHeroTop ? 'bg-[#12D9FF]' : 'bg-[#020B2D]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('demo')}
            className={`hidden sm:inline-flex items-center justify-center px-5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isDarkHeroTop
                ? 'bg-[#12D9FF] text-[#020B2D] hover:bg-[#3CE1FF]'
                : 'bg-[#020B2D] text-white hover:bg-[#0A1B52]'
            }`}
          >
            Book Live Demo
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg transition-colors cursor-pointer ${
              isDarkHeroTop
                ? 'text-white hover:bg-white/10'
                : 'text-[#020B2D] hover:bg-slate-100'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          className={`md:hidden border-t px-6 py-5 space-y-1 ${
            isDarkHeroTop
              ? 'bg-[#020B2D] border-white/10 text-white'
              : 'bg-white border-slate-200 text-[#020B2D]'
          }`}
        >
          {[
            { label: 'Home', route: 'home' as RouteKey },
            { label: 'Modules (30)', route: 'modules' as RouteKey },
            { label: 'Workflows', route: 'workflows' as RouteKey },
            { label: 'Platform & Security', route: 'platform' as RouteKey },
            { label: 'Pricing', route: 'pricing' as RouteKey },
            { label: 'Case Studies', route: 'case-studies' as RouteKey },
            { label: 'About TAQVION', route: 'about' as RouteKey },
            { label: 'Contact & Partnerships', route: 'contact' as RouteKey },
            { label: 'Admin CMS', route: 'admin' as RouteKey },
          ].map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleLink(item.route)}
              className={`block w-full text-left py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentRoute === item.route
                  ? isDarkHeroTop
                    ? 'bg-white/10 text-[#12D9FF]'
                    : 'bg-[#F5F7FA] text-[#020B2D]'
                  : isDarkHeroTop
                  ? 'text-slate-200 hover:bg-white/5'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3">
            <button
              type="button"
              onClick={() => handleLink('demo')}
              className={`w-full py-3 px-4 rounded-lg text-sm font-semibold cursor-pointer ${
                isDarkHeroTop
                  ? 'bg-[#12D9FF] text-[#020B2D]'
                  : 'bg-[#020B2D] text-white'
              }`}
            >
              Book a Live Demo
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
