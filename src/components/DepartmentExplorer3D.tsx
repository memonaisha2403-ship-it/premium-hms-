import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { HmsModule } from '../data/hmsData';
import { InteractivePreview } from './InteractivePreview';
import { RouteKey } from './Header';

interface DepartmentExplorer3DProps {
  onNavigate: (route: RouteKey) => void;
}

interface DepartmentItem {
  id: string;
  label: string;
  headline: string;
  description: string;
  highlights: string[];
  previewKind: HmsModule['previewKind'];
  previewTitle: string;
}

const DEPARTMENTS: DepartmentItem[] = [
  {
    id: 'admin',
    label: 'Admin',
    headline: 'Hospital Administration Command',
    description:
      'Oversee department directories, shift rosters, role permissions, branch settings, and operational throughput from one unified workspace.',
    highlights: [
      'Department & branch configuration',
      'Role-based access controls',
      'Live OPD, IPD, and bed utilization summaries',
    ],
    previewKind: 'dashboard',
    previewTitle: 'Admin Control Center',
  },
  {
    id: 'doctor',
    label: 'Doctor',
    headline: 'Smart Doctor Consultation Workspace',
    description:
      'Give clinicians immediate context with today’s queue, structured encounter notes, diagnostic order history, and digital e-prescriptions.',
    highlights: [
      'Focused daily consultation queue',
      'Structured SOAP notes and vitals',
      'Assistive AI drafts reviewed by clinicians',
    ],
    previewKind: 'clinical',
    previewTitle: 'Doctor EMR Workspace',
  },
  {
    id: 'reception',
    label: 'Reception',
    headline: 'Patient Intake & OPD Scheduling',
    description:
      'Register new or returning patients once, manage walk-in tokens, allocate doctor slots, and keep check-in queues moving calmly.',
    highlights: [
      'Unique patient ID registration',
      'Doctor slot & token queue routing',
      'Visit consent capture at intake',
    ],
    previewKind: 'patients',
    previewTitle: 'Reception & OPD Desk',
  },
  {
    id: 'laboratory',
    label: 'Laboratory',
    headline: 'Laboratory & Diagnostic Workflow',
    description:
      'Track every diagnostic order from doctor request through specimen barcoding, technician result entry, pathologist validation, and release.',
    highlights: [
      'Barcode sample reference tracking',
      'Pathologist verification workflow',
      'Structured diagnostic report release',
    ],
    previewKind: 'lab',
    previewTitle: 'Laboratory Information System',
  },
  {
    id: 'pharmacy',
    label: 'Pharmacy',
    headline: 'Pharmacy & Inventory Control',
    description:
      'Receive issued e-prescriptions directly, verify available batches, monitor expiry dates, and sync dispensed lines cleanly with billing.',
    highlights: [
      'Rx-linked dispensing queue',
      'Batch and expiry awareness',
      'Ward indents & central store sync',
    ],
    previewKind: 'pharmacy',
    previewTitle: 'Pharmacy Dispensing Desk',
  },
  {
    id: 'billing',
    label: 'Billing',
    headline: 'Unified Hospital Billing',
    description:
      'Consolidate OPD consultations, diagnostics, pharmacy dispensing, and ward charges into transparent invoices and audit-ready receipts.',
    highlights: [
      'Auto-captured department charge lines',
      'Draft invoice to receipt tracking',
      'Department-wise financial summaries',
    ],
    previewKind: 'billing',
    previewTitle: 'Hospital Billing Ledger',
  },
  {
    id: 'patient-portal',
    label: 'Patient Portal',
    headline: 'Connected Patient Portal',
    description:
      'Help patients view upcoming appointments, released laboratory reports, prescriptions, privacy notices, and consent history in one place.',
    highlights: [
      'Upcoming visit & follow-up timeline',
      'Released reports & digital prescriptions',
      'Multilingual privacy notice readiness',
    ],
    previewKind: 'portal',
    previewTitle: 'Patient Experience Portal',
  },
  {
    id: 'telemedicine',
    label: 'Telemedicine',
    headline: 'Remote Consultation Readiness',
    description:
      'Coordinate scheduled remote follow-ups alongside in-person encounters, keeping visit summaries and prescriptions inside the same record.',
    highlights: [
      'Pre-visit preparation checklist',
      'Unified encounter documentation',
      'Digital prescription & follow-up handoff',
    ],
    previewKind: 'analytics',
    previewTitle: 'Telemedicine Coordination',
  },
  {
    id: 'inpatient',
    label: 'Inpatient',
    headline: 'IPD, Wards & Nursing Care',
    description:
      'Monitor bed availability across general wards, private rooms, and ICU units while supporting nursing vitals and discharge checklists.',
    highlights: [
      'Real-time ward & bed status board',
      'Nursing handoff & vitals continuity',
      'Turnaround and discharge readiness',
    ],
    previewKind: 'ipd',
    previewTitle: 'Inpatient Bed & Ward Board',
  },
  {
    id: 'operation-theatre',
    label: 'Operation Theatre',
    headline: 'Operation Theatre Scheduling',
    description:
      'Align pre-operative checklists, theatre room allocation, surgical team rosters, and post-operative recovery handoffs seamlessly.',
    highlights: [
      'Pre-op checklist and suite booking',
      'Team and equipment coordination',
      'Compliance & consent verification',
    ],
    previewKind: 'compliance',
    previewTitle: 'OT Readiness & Governance',
  },
];

export const DepartmentExplorer3D: React.FC<DepartmentExplorer3DProps> = ({
  onNavigate,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const count = DEPARTMENTS.length;
  const activeDept = DEPARTMENTS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % count);
  };

  const getRelativeOffset = (idx: number): number => {
    let diff = idx - activeIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  return (
    <section
      id="departments"
      className="relative py-24 sm:py-32 bg-[#020B2D] text-white overflow-hidden border-t border-white/10"
    >
      {/* Subtle architectural gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 42%, rgba(18, 217, 255, 0.10) 0%, rgba(2, 11, 45, 0) 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#12D9FF]">
              Interactive Department Explorer
            </p>
            <h2 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-white">
              Ten connected workspaces. One patient record.
            </h2>
            <p className="mt-4 text-base text-[#E8FCFF]/75 leading-relaxed">
              Select any department to inspect how workflows connect across TAQVION HMS. Screens show illustrative, non-clinical sample data.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous department"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/15 bg-white/5 text-white hover:border-[#12D9FF]/60 hover:text-[#12D9FF] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-xs font-mono tabular-nums text-[#E8FCFF]/70 min-w-[3.5rem] text-center">
              {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next department"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/15 bg-white/5 text-white hover:border-[#12D9FF]/60 hover:text-[#12D9FF] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Department Selector Bar */}
        <div
          role="tablist"
          aria-label="Hospital departments"
          className="mt-10 flex flex-wrap gap-2 border-b border-white/10 pb-4"
        >
          {DEPARTMENTS.map((dept, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={dept.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`relative px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#12D9FF] text-[#020B2D] font-semibold'
                    : 'text-[#E8FCFF]/70 hover:text-white hover:bg-white/6 border border-white/10'
                }`}
              >
                {dept.label}
              </button>
            );
          })}
        </div>

        {/* 3D Perspective Stage */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Active department editorial copy */}
          <div className="lg:col-span-5 space-y-6">
            <div
              key={activeDept.id}
              className="space-y-5 transition-opacity duration-500"
            >
              <p className="text-xs font-mono tabular-nums text-[#12D9FF]">
                WORKSPACE {String(activeIndex + 1).padStart(2, '0')} · {activeDept.label.toUpperCase()}
              </p>
              <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                {activeDept.headline}
              </h3>
              <p className="text-sm sm:text-base text-[#E8FCFF]/75 leading-relaxed">
                {activeDept.description}
              </p>
              <ul className="space-y-2.5 pt-2 border-t border-white/10">
                {activeDept.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#E8FCFF]/85"
                  >
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#12D9FF] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('workflows')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#12D9FF] hover:text-white transition-colors cursor-pointer"
                >
                  Explore full workflow matrix
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* CSS 3D Depth Stack */}
          <div
            className="lg:col-span-7 relative min-h-[360px] sm:min-h-[390px] flex items-center justify-center"
            style={{ perspective: '1400px' }}
          >
            {DEPARTMENTS.map((dept, idx) => {
              const offset = getRelativeOffset(idx);
              const absOffset = Math.abs(offset);
              if (absOffset > 2) return null;

              const isCenter = offset === 0;
              const translateX = offset * 18;
              const translateZ = isCenter ? 0 : absOffset === 1 ? -150 : -280;
              const rotateY = isCenter ? 0 : offset > 0 ? -12 : 12;
              const scale = isCenter ? 1 : absOffset === 1 ? 0.9 : 0.82;
              const opacity = isCenter ? 1 : absOffset === 1 ? 0.34 : 0;
              const blur = isCenter ? 0 : absOffset === 1 ? 3 : 6;

              return (
                <div
                  key={dept.id}
                  onClick={() => !isCenter && setActiveIndex(idx)}
                  aria-hidden={!isCenter}
                  className={`w-full max-w-[580px] motion-reduce:transition-none ${
                    isCenter
                      ? 'relative z-30'
                      : 'absolute inset-0 m-auto flex items-center justify-center z-10 cursor-pointer'
                  }`}
                  style={{
                    transform: `translate3d(${translateX}%, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    filter: blur > 0 ? `blur(${blur}px)` : 'none',
                    transition:
                      'transform 720ms cubic-bezier(0.16, 1, 0.3, 1), opacity 620ms cubic-bezier(0.16, 1, 0.3, 1), filter 620ms cubic-bezier(0.16, 1, 0.3, 1)',
                    pointerEvents: absOffset <= 1 ? 'auto' : 'none',
                  }}
                >
                  <div
                    className={`w-full rounded-2xl p-[1px] ${
                      isCenter
                        ? 'bg-gradient-to-br from-[#12D9FF]/55 via-white/15 to-[#00E5FF]/30 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85),0_0_40px_-10px_rgba(18,217,255,0.22)]'
                        : 'bg-white/10'
                    }`}
                  >
                    <div className="rounded-2xl overflow-hidden bg-[#041038]">
                      <InteractivePreview
                        kind={dept.previewKind}
                        dark
                        title={dept.previewTitle}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
