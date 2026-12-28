import React, { useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';

export type RouteKey =
  | 'home'
  | 'modules'
  | 'workflows'
  | 'platform'
  | 'regulations'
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

const PANEL_DROPDOWN_ITEMS: { label: string; desc: string; route: RouteKey }[] = [
  {
    label: 'All HMS Panels',
    desc: 'Browse verified department software views & features',
    route: 'modules',
  },
  {
    label: 'Department Workflows',
    desc: 'Follow clinical handoffs & role permissions matrix',
    route: 'workflows',
  },
  {
    label: 'Platform & Architecture',
    desc: 'Technical architecture, AI drafting limits & readiness',
    route: 'platform',
  },
];

const PRIMARY_LINKS: { label: string; route: RouteKey }[] = [
  { label: 'Regulations', route: 'regulations' },
  { label: 'Pricing', route: 'pricing' },
  { label: 'About', route: 'about' },
  { label: 'Contact', route: 'contact' },
];

export const Header: React.FC<HeaderProps> = ({ currentRoute, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [panelsMenuOpen, setPanelsMenuOpen] = useState(false);

  const handleLink = (route: RouteKey) => {
    setMobileOpen(false);
    setPanelsMenuOpen(false);
    onNavigate(route);
  };

  const panelsActive =
    currentRoute === 'modules' ||
    currentRoute === 'workflows' ||
    currentRoute === 'platform';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#DFE8EF] text-[#102746]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Original TAQVION logo & single-line wordmark */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#020B2D] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <img
            src="/assets/aistudio/logo_9b419a5f.jpeg"
            alt="TAQVION HMS logo"
            className="w-8 h-8 rounded-lg object-cover shrink-0 border border-[#DFE8EF]"
          />
          <span>TAQVION HMS</span>
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          <div
            className="relative"
            onMouseEnter={() => setPanelsMenuOpen(true)}
            onMouseLeave={() => setPanelsMenuOpen(false)}
          >
            <button
              type="button"
              aria-expanded={panelsMenuOpen}
              onClick={() => setPanelsMenuOpen((prev) => !prev)}
              className={`relative inline-flex items-center gap-1 py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                panelsActive
                  ? 'text-[#020B2D]'
                  : 'text-[#536579] hover:text-[#020B2D]'
              }`}
            >
              <span>HMS Panels</span>
              <ChevronDown className="w-3.5 h-3.5" />
              {panelsActive && (
                <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#087EA4]" />
              )}
            </button>

            {panelsMenuOpen && (
              <div className="absolute left-0 top-full pt-2 w-80 z-50">
                <div className="rounded-xl bg-white border border-[#DFE8EF] shadow-xl p-2 space-y-1">
                  {PANEL_DROPDOWN_ITEMS.map((item) => (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => handleLink(item.route)}
                      className="w-full text-left px-3.5 py-2.5 rounded-lg hover:bg-[#EAF5FB] transition-colors cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-[#020B2D]">
                        {item.label}
                      </p>
                      <p className="text-xs text-[#536579] mt-0.5">
                        {item.desc}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {PRIMARY_LINKS.map((link) => {
            const active =
              currentRoute === link.route ||
              (link.route === 'about' && currentRoute === 'case-studies');
            return (
              <button
                key={link.route}
                type="button"
                onClick={() => handleLink(link.route)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#020B2D]'
                    : 'text-[#536579] hover:text-[#020B2D]'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#087EA4]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('demo')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold rounded-lg bg-[#020B2D] text-white hover:bg-[#102746] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Request Demo
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#020B2D] hover:bg-[#F4F8FC] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#DFE8EF] bg-white px-6 py-5 space-y-1 text-[#102746]">
          {[
            { label: 'Home', route: 'home' as RouteKey },
            { label: 'HMS Panels & Features', route: 'modules' as RouteKey },
            { label: 'Department Workflows', route: 'workflows' as RouteKey },
            { label: 'Platform & Architecture', route: 'platform' as RouteKey },
            { label: 'Healthcare Regulations', route: 'regulations' as RouteKey },
            { label: 'Pricing (₹1,50,000+)', route: 'pricing' as RouteKey },
            { label: 'Case Studies', route: 'case-studies' as RouteKey },
            { label: 'About TAQVION', route: 'about' as RouteKey },
            { label: 'Contact', route: 'contact' as RouteKey },
            { label: 'Founder Admin CMS', route: 'admin' as RouteKey },
          ].map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleLink(item.route)}
              className={`block w-full text-left py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentRoute === item.route
                  ? 'bg-[#EAF5FB] text-[#020B2D]'
                  : 'text-[#536579] hover:bg-[#F4F8FC]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-3">
            <button
              type="button"
              onClick={() => handleLink('demo')}
              className="w-full py-3 px-4 rounded-lg text-sm font-semibold bg-[#020B2D] text-white cursor-pointer"
            >
              Request a Personal Demo
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
