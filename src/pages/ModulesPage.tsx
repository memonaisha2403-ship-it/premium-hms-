import React, { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  BedDouble,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  ClipboardList,
  Droplets,
  FileSearch,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  GitBranch,
  HeartPulse,
  Package,
  Pill,
  Receipt,
  Scale,
  Scan,
  Scissors,
  Search,
  ShieldCheck,
  Siren,
  Smartphone,
  Sparkles,
  Stethoscope,
  UserCheck,
  Users,
  Utensils,
  Video,
  Wrench,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { HmsModule, LIVE_HMS_URL, ModuleCategory } from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import { InteractivePreview } from '../components/InteractivePreview';
import { RouteKey } from '../components/Header';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Activity,
  BarChart3,
  BedDouble,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  ClipboardList,
  Droplets,
  FileSearch,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  GitBranch,
  HeartPulse,
  Package,
  Pill,
  Receipt,
  Scale,
  Scan,
  Scissors,
  ShieldCheck,
  Siren,
  Smartphone,
  Sparkles,
  Stethoscope,
  UserCheck,
  Users,
  Utensils,
  Video,
  Wrench,
};

const CATEGORIES: ModuleCategory[] = [
  'All',
  'Core & Admin',
  'Clinical Care',
  'Diagnostics & Support',
  'Finance & Operations',
  'Intelligence & Compliance',
];

interface ModulesPageProps {
  onNavigate: (route: RouteKey) => void;
}

export const ModulesPage: React.FC<ModulesPageProps> = ({ onNavigate }) => {
  const { modules } = useCms();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ModuleCategory>('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'all' | 'available_prototype' | 'planned_roadmap'
  >('all');
  const [selected, setSelected] = useState<HmsModule | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return modules.filter((m) => {
      if (m.visible === false) return false;
      if (category !== 'All' && m.category !== category) return false;
      if (availabilityFilter !== 'all' && m.availability !== availabilityFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.shortDescription.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.features.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [modules, search, category, availabilityFilter]);

  const prototypeCount = modules.filter(
    (m) => m.visible !== false && m.availability === 'available_prototype'
  ).length;
  const roadmapCount = modules.filter(
    (m) => m.visible !== false && m.availability === 'planned_roadmap'
  ).length;

  return (
    <div className="bg-white min-h-screen">
      {/* Page Header */}
      <section className="bg-[#F5F7FA] border-b border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-sm font-medium text-[#007799]">
            Complete HMS Modules Explorer
          </p>
          <h1 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-[#020B2D] max-w-3xl">
            Explore all 30 TAQVION HMS capabilities
          </h1>
          <p className="mt-4 text-base text-slate-600 max-w-2xl leading-relaxed">
            Every module is transparently classified so hospital teams can distinguish current prototype workflows ({prototypeCount}) from planned roadmap expansions ({roadmapCount}).
          </p>

          {/* Search & Segmented Filters */}
          <div className="mt-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search modules, workflows, or features..."
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:border-[#007799] focus:outline-none"
              />
            </div>

            <div className="inline-flex flex-wrap gap-1 p-1 bg-white border border-slate-200 rounded-xl">
              {[
                { id: 'all', label: 'All Status' },
                { id: 'available_prototype', label: 'Prototype Available' },
                { id: 'planned_roadmap', label: 'Planned Roadmap' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setAvailabilityFilter(
                      opt.id as 'all' | 'available_prototype' | 'planned_roadmap'
                    )
                  }
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    availabilityFilter === opt.id
                      ? 'bg-[#020B2D] text-white'
                      : 'text-slate-600 hover:text-[#020B2D]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  category === cat
                    ? 'bg-[#E8FCFF] border-[#12D9FF] text-[#020B2D]'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="py-16 max-w-7xl mx-auto px-6">
        <div className="mb-6 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong className="text-[#020B2D] font-mono tabular-nums">{filtered.length}</strong> modules
          </span>
          <span>Click any module for workflow details &amp; preview</span>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center border border-slate-200 rounded-2xl bg-[#F5F7FA]">
            <p className="text-base font-medium text-[#020B2D]">No matching modules found</p>
            <p className="mt-2 text-sm text-slate-600">
              Try clearing your search or selecting another category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setAvailabilityFilter('all');
              }}
              className="mt-4 px-4 py-2 text-sm font-medium rounded-lg bg-[#020B2D] text-white cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((mod) => {
              const Icon = ICON_MAP[mod.iconName] || Building2;
              return (
                <article
                  key={mod.id}
                  className="flex flex-col justify-between p-6 rounded-2xl border border-slate-200 bg-white hover:border-[#007799]/50 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F5F7FA] border border-slate-200 flex items-center justify-center text-[#020B2D]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-400">
                        {String(mod.index).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="mt-4 text-xs text-slate-500">
                      <span>{mod.category}</span>
                      <span aria-hidden="true"> · </span>
                      <span
                        className={
                          mod.availability === 'available_prototype'
                            ? 'text-[#007799] font-medium'
                            : 'text-slate-600'
                        }
                      >
                        {mod.availability === 'available_prototype'
                          ? 'Prototype Scope'
                          : 'Future Roadmap'}
                      </span>
                    </div>

                    <h2 className="mt-1.5 text-lg font-semibold text-[#020B2D]">
                      {mod.name}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {mod.shortDescription}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                      {mod.features.map((feat) => (
                        <li key={feat}>— {feat}</li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelected(mod)}
                    className="mt-6 w-full py-2.5 px-4 text-xs font-semibold rounded-lg border border-slate-200 bg-[#F5F7FA] text-[#020B2D] hover:bg-[#020B2D] hover:text-white hover:border-[#020B2D] transition-colors cursor-pointer"
                  >
                    Learn More &amp; Preview
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Module Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-[#020B2D]/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 border border-slate-200 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs text-slate-500">
                  Module {String(selected.index).padStart(2, '0')} · {selected.category} ·{' '}
                  {selected.availability === 'available_prototype'
                    ? 'Current Prototype Scope'
                    : 'Planned Roadmap Expansion'}
                </p>
                <h2 className="mt-1.5 text-2xl font-semibold text-[#020B2D]">
                  {selected.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close module details"
                onClick={() => setSelected(null)}
                className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {selected.shortDescription}
              </p>

              <InteractivePreview
                kind={selected.previewKind}
                title={selected.name}
                screenshotUrl={selected.screenshotUrl}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#020B2D]">
                    Key Functional Items
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-600">
                    {selected.features.map((f) => (
                      <li key={f}>— {f}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#020B2D]">
                    Workflow Explanation
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {selected.workflowSummary}
                  </p>
                </div>
              </div>

              <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={LIVE_HMS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#007799] hover:text-[#020B2D]"
                >
                  Open Live HMS Preview
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSelected(null);
                    onNavigate('demo');
                  }}
                  className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#020B2D] text-white hover:bg-[#0A1B52] cursor-pointer"
                >
                  Request Demo for This Module
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
