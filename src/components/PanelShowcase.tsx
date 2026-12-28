import React, { useMemo, useState } from 'react';
import { ArrowRight, Maximize2, Search, X } from 'lucide-react';
import { HmsModule } from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import { InteractivePreview } from './InteractivePreview';
import { RouteKey } from './Header';

interface PanelShowcaseProps {
  onNavigate: (route: RouteKey) => void;
}

const FEATURED_PANEL_IDS = [
  'hospital-administration',
  'patient-management',
  'opd-appointment-management',
  'doctor-dashboard',
  'laboratory-information-system',
  'pharmacy-management',
  'billing-finance',
  'ipd-ward-management',
  'patient-portal',
];

const PANEL_AUDIENCE: Record<string, string> = {
  'hospital-administration': 'Hospital owners, medical directors, and system administrators',
  'patient-management': 'Front-desk receptionists and patient registration desks',
  'opd-appointment-management': 'Reception staff, outpatient coordinators, and doctors',
  'doctor-dashboard': 'Consulting physicians, specialists, and resident doctors',
  'emr-clinical-documentation': 'Doctors, surgeons, and authorized clinical staff',
  'e-prescription': 'Doctors and dispensing pharmacists',
  'laboratory-information-system': 'Lab technicians, phlebotomists, and pathologists',
  'pharmacy-management': 'Pharmacists and central store managers',
  'billing-finance': 'Billing executives, accounts officers, and hospital owners',
  'ipd-ward-management': 'Nursing supervisors, ward coordinators, and admitting doctors',
  'patient-portal': 'Registered patients and authorized family contacts',
};

export const PanelShowcase: React.FC<PanelShowcaseProps> = ({ onNavigate }) => {
  const { modules } = useCms();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [activePanelId, setActivePanelId] = useState<string>(modules[0]?.id || 'hospital-administration');
  const [fullscreenPanel, setFullscreenPanel] = useState<HmsModule | null>(null);

  const visibleModules = useMemo(
    () => modules.filter((m) => m.visible !== false),
    [modules]
  );

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    visibleModules.forEach((m) => set.add(m.category));
    return Array.from(set);
  }, [visibleModules]);

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleModules.filter((m) => {
      if (selectedCategory !== 'All' && m.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.shortDescription.toLowerCase().includes(q) ||
        m.features.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [visibleModules, selectedCategory, search]);

  const activePanel =
    filteredModules.find((m) => m.id === activePanelId) ||
    filteredModules[0] ||
    visibleModules[0];

  const featuredPanels = useMemo(() => {
    const picked = FEATURED_PANEL_IDS.map((id) =>
      visibleModules.find((m) => m.id === id)
    ).filter((m): m is HmsModule => Boolean(m));
    return picked.slice(0, 6);
  }, [visibleModules]);

  const relatedPanels = useMemo(() => {
    if (!activePanel) return [];
    return visibleModules
      .filter((m) => m.id !== activePanel.id && m.category === activePanel.category)
      .slice(0, 3);
  }, [visibleModules, activePanel]);

  return (
    <section id="panels" className="py-20 lg:py-28 bg-white border-b border-[#DFE8EF]">
      <div className="max-w-7xl mx-auto px-6 space-y-16">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
              Complete Panel-Wise Software Catalogue
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#020B2D]">
              Explore every department workspace inside TAQVION HMS.
            </h2>
            <p className="text-base text-[#536579] leading-relaxed">
              Select a panel to review who uses it, its verified features, workflow summary, and software interface preview. Availability is transparently distinguished between current prototype panels and planned roadmap items.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('modules')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#DFE8EF] bg-[#F4F8FC] text-[#020B2D] text-sm font-semibold hover:border-[#087EA4] transition-colors shrink-0 whitespace-nowrap cursor-pointer"
          >
            View All {visibleModules.length} Modules
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Zoho-Inspired Interactive Feature Explorer */}
        <div className="rounded-2xl border border-[#DFE8EF] bg-[#F4F8FC] p-5 sm:p-8 space-y-6">
          {/* Controls bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter HMS panels by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#020B2D] text-white'
                      : 'bg-white text-[#536579] border border-[#DFE8EF] hover:text-[#020B2D]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#536579] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search panels or features..."
                aria-label="Search HMS panels"
                className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-[#DFE8EF] bg-white text-[#102746] focus:border-[#087EA4] focus:outline-none"
              />
            </div>
          </div>

          {activePanel ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left panel selector list */}
              <div className="lg:col-span-4 max-h-[440px] overflow-y-auto space-y-1.5 pr-1">
                {filteredModules.map((mod) => {
                  const isActive = mod.id === activePanel.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setActivePanelId(mod.id)}
                      className={`w-full text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#020B2D] border-[#020B2D] text-white'
                          : 'bg-white border-[#DFE8EF] text-[#102746] hover:border-[#087EA4]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className={isActive ? 'text-[#12D9FF]' : 'text-[#536579]'}>
                          {mod.category}
                        </span>
                        <span className={`font-mono tabular-nums ${isActive ? 'text-white/70' : 'text-[#536579]'}`}>
                          {String(mod.index).padStart(2, '0')}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold truncate">{mod.name}</p>
                      <p className={`mt-0.5 text-[11px] ${isActive ? 'text-[#EAF5FB]/75' : 'text-[#536579]'}`}>
                        {mod.availability === 'available_prototype'
                          ? 'Prototype available'
                          : 'Planned roadmap'}
                      </p>
                    </button>
                  );
                })}
                {filteredModules.length === 0 && (
                  <div className="p-6 text-center rounded-xl bg-white border border-[#DFE8EF] text-sm text-[#536579]">
                    No panels match your search.
                  </div>
                )}
              </div>

              {/* Right active panel software view + verified details */}
              <div className="lg:col-span-8 bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-7 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#536579]">
                      {activePanel.category} ·{' '}
                      <span className={activePanel.availability === 'available_prototype' ? 'text-[#087EA4] font-medium' : 'text-[#102746] font-medium'}>
                        {activePanel.availability === 'available_prototype'
                          ? 'Prototype available'
                          : 'Planned roadmap — verify in demo'}
                      </span>
                    </p>
                    <h3 className="text-2xl font-bold text-[#020B2D]">
                      {activePanel.name}
                    </h3>
                    <p className="text-xs text-[#536579]">
                      Primary users: {PANEL_AUDIENCE[activePanel.id] || 'Authorized hospital staff by assigned role'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFullscreenPanel(activePanel)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DFE8EF] text-xs font-semibold text-[#020B2D] hover:bg-[#EAF5FB] transition-colors shrink-0 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Fullscreen Preview
                  </button>
                </div>

                {/* Monitor Frame Preview */}
                <div className="rounded-xl bg-[#020B2D] p-2.5 border border-[#102746]">
                  <InteractivePreview
                    kind={activePanel.previewKind}
                    title={activePanel.name}
                    screenshotUrl={activePanel.screenshotUrl}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="space-y-2.5">
                    <h4 className="text-sm font-semibold text-[#020B2D]">
                      Verified functions
                    </h4>
                    <ul className="space-y-2 text-sm text-[#536579]">
                      {activePanel.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#087EA4] shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-[#020B2D]">
                      Workflow explanation
                    </h4>
                    <p className="text-sm text-[#536579] leading-relaxed">
                      {activePanel.workflowSummary}
                    </p>
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate('demo')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#020B2D] text-white text-xs font-semibold hover:bg-[#102746] transition-colors cursor-pointer"
                      >
                        Request Panel Demo
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {relatedPanels.length > 0 && (
                  <div className="pt-5 border-t border-[#DFE8EF] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                    <span className="text-[#536579] font-medium">Related panels:</span>
                    {relatedPanels.map((rp) => (
                      <button
                        key={rp.id}
                        type="button"
                        onClick={() => setActivePanelId(rp.id)}
                        className="font-semibold text-[#087EA4] hover:text-[#020B2D] transition-colors cursor-pointer"
                      >
                        {rp.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Alternating Enterprise Spotlight Rows */}
        <div className="space-y-16 pt-4">
          {featuredPanels.slice(0, 4).map((panel, idx) => {
            const imageLeft = idx % 2 === 0;
            return (
              <div
                key={panel.id}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-10 items-center p-6 sm:p-10 rounded-2xl border border-[#DFE8EF] ${
                  idx % 2 === 1 ? 'bg-[#EAF5FB]/45' : 'bg-white'
                }`}
              >
                <div className={`lg:col-span-6 ${imageLeft ? 'lg:order-1' : 'lg:order-2'}`}>
                  <div className="rounded-xl bg-[#020B2D] p-2.5 shadow-lg">
                    <InteractivePreview
                      kind={panel.previewKind}
                      title={panel.name}
                      screenshotUrl={panel.screenshotUrl}
                    />
                  </div>
                </div>

                <div className={`lg:col-span-6 space-y-4 ${imageLeft ? 'lg:order-2' : 'lg:order-1'}`}>
                  <p className="text-xs font-medium text-[#087EA4]">
                    {String(idx + 1).padStart(2, '0')} · {panel.category}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#020B2D]">
                    {panel.name}
                  </h3>
                  <p className="text-sm sm:text-base text-[#536579] leading-relaxed">
                    {panel.shortDescription}
                  </p>
                  <ul className="space-y-2 text-sm text-[#102746] pt-1">
                    {panel.features.slice(0, 4).map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#087EA4] shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-3 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setFullscreenPanel(panel)}
                      className="text-xs font-semibold text-[#087EA4] hover:text-[#020B2D] transition-colors cursor-pointer"
                    >
                      Inspect Fullscreen
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('demo')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#020B2D] hover:text-[#087EA4] transition-colors cursor-pointer"
                    >
                      Request Panel Demo
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Screenshot Preview Modal */}
      {fullscreenPanel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={fullscreenPanel.name}
          onClick={() => setFullscreenPanel(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#020B2D]/85 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl rounded-2xl overflow-hidden bg-white border border-[#DFE8EF] shadow-2xl"
          >
            <div className="px-6 py-4 bg-[#F4F8FC] border-b border-[#DFE8EF] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#087EA4] font-medium">
                  {fullscreenPanel.category} · Fullscreen Software Preview
                </p>
                <h3 className="text-lg font-bold text-[#020B2D]">
                  {fullscreenPanel.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close fullscreen preview"
                onClick={() => setFullscreenPanel(null)}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#DFE8EF] bg-white text-[#020B2D] hover:bg-[#EAF5FB] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 sm:p-8 bg-[#F4F8FC]">
              <InteractivePreview
                kind={fullscreenPanel.previewKind}
                title={fullscreenPanel.name}
                screenshotUrl={fullscreenPanel.screenshotUrl}
              />
              <p className="mt-4 text-xs text-[#536579]">
                {fullscreenPanel.screenshotUrl
                  ? 'Uploaded product screenshot from Founder Admin CMS.'
                  : 'Illustrative interface preview. Upload live panel captures anytime from the Founder Admin Panel.'}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
