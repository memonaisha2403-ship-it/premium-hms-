import React from 'react';
import {
  Cpu,
  ShieldAlert,
  Lock,
  Sparkles,
  Smartphone,
  FileCheck2,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../data/hmsData';
import { SafeImage } from '../components/SafeImage';
import { RouteKey } from '../components/Header';

interface PlatformPageProps {
  onNavigate: (route: RouteKey) => void;
}

export const PlatformPage: React.FC<PlatformPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <section className="bg-[#020B2D] text-white py-20 navy-grid-pattern">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm font-medium text-[#12D9FF]">
              Platform Architecture, AI &amp; Governance
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-tight">
              Transparent engineering built for healthcare readiness.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              We clearly separate verified current prototype capabilities from planned production infrastructure, assistive AI features, and future compliance certifications.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-white/15">
              <SafeImage
                src={MEDIA_ASSETS.architectureNetwork}
                alt="Isometric architectural rendering of multi-branch hospital campus network"
                className="w-full aspect-[16/10] object-cover"
                fallbackTitle="Multi-Branch Architecture"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Technology & Security Architecture */}
      <section className="py-20 max-w-7xl mx-auto px-6 space-y-12">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[#007799]">Technology &amp; Security</p>
          <h2 className="mt-2 text-3xl font-semibold text-[#020B2D]">
            Verified stack and prototype vs. production boundaries
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            ['React & TypeScript', 'Modular UI components with strict static typing for clinical forms and workspaces.'],
            ['Vite & Tailwind CSS', 'Fast build pipeline and responsive utility-first styling across desktop and tablets.'],
            ['Zustand State', 'Lightweight client state architecture coordinating cross-module UI workflows.'],
            ['PWA & Workbox', 'Installable web experience with offline queue prototype patterns for intermittent networks.'],
          ].map(([title, desc]) => (
            <div key={title} className="p-6 rounded-2xl border border-slate-200 bg-[#F5F7FA]/60">
              <Cpu className="w-5 h-5 text-[#007799]" />
              <h3 className="mt-4 text-base font-semibold text-[#020B2D]">{title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="p-8 rounded-2xl border border-slate-200 bg-white space-y-4">
            <h3 className="text-lg font-semibold text-[#020B2D]">
              Current Prototype Architecture
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
              <li>— Browser-side prototype data architecture for rapid UI evaluation.</li>
              <li>— Client-demonstrated role-based access control and branch views.</li>
              <li>— Tenant isolation logic modeling multi-hospital separation.</li>
              <li>— Offline queue prototype for workflow continuity testing.</li>
              <li>— Audit workflow logs and session management prototypes.</li>
            </ul>
          </div>

          <div className="p-8 rounded-2xl border border-[#12D9FF]/50 bg-[#E8FCFF]/35 space-y-4">
            <h3 className="text-lg font-semibold text-[#020B2D]">
              Planned Production Infrastructure
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
              <li>— Hardened server-side APIs and encrypted cloud database persistence.</li>
              <li>— Enterprise identity federation, MFA, and verified session revocation.</li>
              <li>— Automated backup retention, disaster recovery, and monitoring.</li>
              <li>— Independent third-party security assessments and penetration testing.</li>
              <li>— No independent security certification is claimed at this stage.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* AI in Healthcare */}
      <section className="py-20 bg-[#F5F7FA] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-[#007799]">AI in Healthcare</p>
            <h2 className="mt-2 text-3xl font-semibold text-[#020B2D]">
              Building the Next Generation of Intelligent Hospital Workflows.
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              TAQVION HMS positions AI strictly as assistive technology for human clinicians and administrators. It does not perform autonomous medical diagnosis or replace qualified clinical judgment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: 'AI-Assisted Clinical Documentation',
                status: 'Prototype Direction',
                desc: 'Helps structure rough encounter notes into clean sections for physician editing and approval.',
              },
              {
                title: 'Structured Drafting',
                status: 'Prototype Direction',
                desc: 'Formats administrative summaries and discharge checklists consistently.',
              },
              {
                title: 'Administrative Assistance',
                status: 'Planned Integration',
                desc: 'Future helpers to summarize queue volumes, inventory alerts, and schedule load.',
              },
              {
                title: 'Workflow Intelligence',
                status: 'Planned Integration',
                desc: 'Future analytics enhancements surfacing operational bottlenecks for management review.',
              },
            ].map((item) => (
              <div key={item.title} className="p-6 rounded-2xl bg-white border border-slate-200">
                <Sparkles className="w-5 h-5 text-[#007799]" />
                <p className="mt-3 text-xs text-slate-500">{item.status}</p>
                <h3 className="mt-1 text-base font-semibold text-[#020B2D]">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Patient Experience */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm font-medium text-[#007799]">Patient Experience</p>
            <h2 className="text-3xl font-semibold text-[#020B2D]">
              Connecting Hospitals With Their Patients.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Designed for clarity on mobile browsers and tablets so patients can manage appointments, inspect released diagnostics, view prescriptions, and control privacy consent.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700 pt-2">
              <li className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 text-[#007799] shrink-0" />
                Patient Portal Access
              </li>
              <li className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 flex items-center gap-2.5">
                <FileCheck2 className="w-4 h-4 text-[#007799] shrink-0" />
                Released Lab Reports
              </li>
              <li className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-[#007799] shrink-0" />
                Consent Workflows
              </li>
              <li className="p-3.5 rounded-xl bg-[#F5F7FA] border border-slate-200 flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 text-[#007799] shrink-0" />
                Multilingual Experience
              </li>
            </ul>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-slate-200">
              <SafeImage
                src={MEDIA_ASSETS.patientMobile}
                alt="Mobile device representing TAQVION HMS patient portal experience"
                className="w-full aspect-[4/3] object-cover"
                fallbackTitle="Patient Mobile Portal"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Compliance & Interoperability */}
      <section className="py-20 bg-[#F5F7FA] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-[#007799]">
              Compliance &amp; Interoperability
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-[#020B2D]">
              Readiness direction aligned with healthcare data governance
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              ['DPDP Workflow Tooling', 'Screens supporting data processing documentation and governance review.'],
              ['Patient Privacy Notices', 'Clear patient-facing notices outlining purpose and scope of record handling.'],
              ['Patient Data Rights Workflows', 'Structured intake for access, correction, or withdrawal requests.'],
              ['Consent Workflows', 'Visit-level and portal-level consent tracking patterns.'],
              ['FHIR R4 Export Validation', 'Structural export validation prototypes oriented around interoperable schemas.'],
              ['ABDM Readiness Screens', 'Preparatory workflow interfaces oriented toward future ecosystem integration.'],
            ].map(([title, desc]) => (
              <div key={title} className="p-6 rounded-2xl bg-white border border-slate-200">
                <h3 className="text-base font-semibold text-[#020B2D]">{title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          {/* Mandatory Transparency Callout */}
          <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-300 flex flex-col sm:flex-row gap-4 items-start">
            <ShieldAlert className="w-6 h-6 text-[#020B2D] shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-[#020B2D]">
                Mandatory Regulatory Transparency Notice
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                TAQVION HMS does <strong>not</strong> claim ABDM certification, DPDP certification, ISO certification, or full legal compliance. The features described above represent readiness-oriented workflow tooling and structural prototypes. External regulatory integrations, legal audits, and formal certifications remain subject to completion prior to regulated production deployment.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('demo')}
              className="px-6 py-3 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#0A1B52] transition-colors cursor-pointer"
            >
              Discuss Technical &amp; Deployment Scope
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
