import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Layers,
  Play,
} from 'lucide-react';
import { LIVE_HMS_URL, MEDIA_ASSETS } from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import { RouteKey } from '../components/Header';
import { SafeImage } from '../components/SafeImage';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { GrowthSimulator } from '../components/GrowthSimulator';
import { InteractivePreview } from '../components/InteractivePreview';
import { WorkflowExplorer } from '../components/WorkflowExplorer';
import { PitchVideoSection } from '../components/PitchVideoSection';

interface HomePageProps {
  onNavigate: (route: RouteKey) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { homepageContent, modules, faqs, testimonials } = useCms();
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0]?.id ?? null);

  const featuredModules = modules.filter((m) => m.visible !== false).slice(0, 6);

  return (
    <div className="bg-white">
      {/* 1. Full-Screen Deep Navy Hero Section */}
      <section className="relative bg-[#020B2D] text-white overflow-hidden navy-grid-pattern">
        {/* Subtle atmospheric cyan ambient glow behind visual */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[680px] h-[520px] rounded-full bg-[#12D9FF]/12 blur-[120px]"
        />

        <div className="relative max-w-7xl mx-auto px-6 pt-16 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left copy column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-sm font-medium text-[#12D9FF]">
                Intelligent Hospital Management. Connected Healthcare.
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight text-white">
                {homepageContent.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                {homepageContent.subtitle}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href={homepageContent.liveAppUrl || LIVE_HMS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#12D9FF] text-[#020B2D] text-sm font-semibold hover:bg-[#3CE1FF] transition-colors whitespace-nowrap"
                >
                  {homepageContent.ctaPrimaryLabel || 'Explore TAQVION HMS'}
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() => onNavigate('demo')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {homepageContent.ctaSecondaryLabel || 'Book a Live Demo'}
                </button>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('pitch-video')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#12D9FF]/12 border border-[#12D9FF]/45 text-sm font-semibold text-[#12D9FF] hover:bg-[#12D9FF] hover:text-[#020B2D] transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Watch Pitch Video · 1:53
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('modules')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 hover:text-[#12D9FF] transition-colors cursor-pointer"
                >
                  Explore All Features
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>

            {/* Right visual centerpiece */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-4"
            >
              <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#05113D] shadow-2xl">
                <SafeImage
                  src={MEDIA_ASSETS.heroEcosystem}
                  alt="3D architectural visualization of the connected TAQVION HMS hospital ecosystem"
                  className="w-full aspect-[16/10] object-cover"
                  fallbackTitle="TAQVION HMS Ecosystem"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#020B2D]/90 via-[#020B2D]/15 to-transparent pointer-events-none" />
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('pitch-video')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="group absolute bottom-4 left-5 right-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-[#12D9FF] text-[#020B2D] flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(18,217,255,0.55)] group-hover:scale-105 transition-transform">
                      <Play className="w-4 h-4 ml-0.5 fill-current" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#12D9FF]">
                        Watch Official Pitch Film
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-white truncate">
                        Every Hospital Department. Connected.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-white bg-[#020B2D]/70 border border-white/20 px-2.5 py-1 rounded-md shrink-0">
                    1:53
                  </span>
                </button>
              </div>

              {/* Grounded live product preview panel */}
              <InteractivePreview
                kind="dashboard"
                dark
                title="Hospital Operations Overview"
              />
            </motion.div>
          </div>

          {/* Grounded bottom capability strip */}
          <div className="mt-16 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <p className="text-2xl font-semibold font-mono tabular-nums text-white">30</p>
              <p className="mt-1 text-xs text-slate-400">Mapped Hospital Modules</p>
            </div>
            <div>
              <p className="text-2xl font-semibold font-mono tabular-nums text-white">14+</p>
              <p className="mt-1 text-xs text-slate-400">Department User Roles</p>
            </div>
            <div>
              <p className="text-2xl font-semibold font-mono tabular-nums text-white">3</p>
              <p className="mt-1 text-xs text-slate-400">Core Care Journeys</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-white">PWA</p>
              <p className="mt-1 text-xs text-slate-400">Responsive Web Architecture</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Official TAQVION HMS Pitch Video Spotlight */}
      <PitchVideoSection
        variant="dark"
        featured
        onBookDemo={() => onNavigate('demo')}
      />

      {/* 3. Before vs After Interactive Hospital Transformation */}
      <BeforeAfterSlider />

      {/* 3. Hospital Growth & Business Value + Simulator */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 space-y-16">
          <div className="max-w-3xl">
            <p className="text-sm font-medium text-[#007799]">
              Operational Visibility
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#020B2D]">
              More Visibility. Better Coordination. Smarter Hospital Operations.
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Structured workflows give hospital owners, administrators, and clinical leads clearer operational data across outpatient volume, doctor workloads, beds, diagnostics, and billing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-7 rounded-2xl border border-slate-200 bg-white space-y-4">
              <p className="text-xs font-mono tabular-nums text-slate-400">01</p>
              <h3 className="text-xl font-semibold text-[#020B2D]">Patient Management</h3>
              <ul className="space-y-2.5 text-sm text-slate-600 border-t border-slate-100 pt-4">
                <li>Patient registrations</li>
                <li>New vs returning patients</li>
                <li>Appointment trends</li>
                <li>OPD patient volume</li>
                <li>IPD admissions</li>
                <li>Discharge trends</li>
              </ul>
            </div>

            <div className="p-7 rounded-2xl border border-slate-200 bg-white space-y-4">
              <p className="text-xs font-mono tabular-nums text-slate-400">02</p>
              <h3 className="text-xl font-semibold text-[#020B2D]">Doctor Management</h3>
              <ul className="space-y-2.5 text-sm text-slate-600 border-t border-slate-100 pt-4">
                <li>Doctor directory</li>
                <li>Doctor availability</li>
                <li>Appointment allocation</li>
                <li>Department-wise doctor info</li>
                <li>Consultation workload</li>
                <li>Schedule management</li>
              </ul>
            </div>

            <div className="p-7 rounded-2xl border border-slate-200 bg-white space-y-4">
              <p className="text-xs font-mono tabular-nums text-slate-400">03</p>
              <h3 className="text-xl font-semibold text-[#020B2D]">Hospital Operations</h3>
              <ul className="space-y-2.5 text-sm text-slate-600 border-t border-slate-100 pt-4">
                <li>Bed occupancy tracking</li>
                <li>Department activity</li>
                <li>Laboratory workflow</li>
                <li>Pharmacy inventory</li>
                <li>Billing performance</li>
                <li>Revenue monitoring</li>
              </ul>
            </div>
          </div>

          <GrowthSimulator />
        </div>
      </section>

      {/* 4. Featured Modules Snapshot */}
      <section className="py-24 bg-[#F5F7FA] border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#007799]">
                Modular Product Suite
              </p>
              <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#020B2D]">
                Every core hospital workflow organized in one system
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('modules')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#0A1B52] transition-colors shrink-0 cursor-pointer"
            >
              Explore All 30 Modules
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredModules.map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate('modules')}
                className="text-left p-6 rounded-2xl bg-white border border-slate-200 hover:border-[#007799]/50 transition-colors cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{mod.category}</span>
                    <span className="font-mono tabular-nums">
                      {String(mod.index).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-[#020B2D]">
                    {mod.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {mod.shortDescription}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#007799]">
                  Inspect module
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Interactive Hospital Journey */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#007799]">
                Department-Wise Workflows
              </p>
              <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#020B2D]">
                Follow every clinical handoff from intake to discharge
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('workflows')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#020B2D] hover:text-[#007799] transition-colors shrink-0 cursor-pointer"
            >
              View Roles &amp; Permissions Matrix
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <WorkflowExplorer />
        </div>
      </section>

      {/* 6. Patient Experience Spotlight */}
      <section className="py-24 bg-[#020B2D] text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-white/10">
                <SafeImage
                  src={MEDIA_ASSETS.patientMobile}
                  alt="Minimalist smartphone showcasing TAQVION HMS patient portal direction"
                  className="w-full aspect-[4/3] object-cover"
                  fallbackTitle="Patient Experience Portal"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <p className="text-sm font-medium text-[#12D9FF]">
                Patient Experience
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                Connecting Hospitals With Their Patients.
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                Offer patients an organized, transparent experience covering appointments, released diagnostic reports, prescriptions, consent workflows, teleconsultation readiness, and multilingual support.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  ['Patient Portal', 'Central access to visit details and records.'],
                  ['Appointments', 'Clear upcoming schedule and follow-up visibility.'],
                  ['Released Reports', 'Pathologist-validated lab and imaging reports.'],
                  ['Consent Workflows', 'Structured privacy notices and patient data rights.'],
                ].map(([title, desc]) => (
                  <div key={title} className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <h3 className="text-sm font-semibold text-white">{title}</h3>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onNavigate('platform')}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#12D9FF] hover:text-white transition-colors cursor-pointer"
              >
                Explore Architecture, AI &amp; Compliance
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Architecture, AI & Compliance Summary */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-7 rounded-2xl border border-slate-200 space-y-3">
              <Layers className="w-6 h-6 text-[#007799]" />
              <h3 className="text-lg font-semibold text-[#020B2D]">
                Modern Web Architecture
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Verified prototype built with React, TypeScript, Vite, Tailwind CSS, Zustand, Progressive Web App support, and Workbox. Planned production infrastructure scales into managed multi-tenant cloud services.
              </p>
            </div>

            <div className="p-7 rounded-2xl border border-slate-200 space-y-3">
              <Sparkles className="w-6 h-6 text-[#007799]" />
              <h3 className="text-lg font-semibold text-[#020B2D]">
                Assistive AI Workflows
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                AI capabilities focus strictly on structured documentation drafting and administrative assistance under clinician review—never autonomous diagnosis or unreviewed treatment recommendations.
              </p>
            </div>

            <div className="p-7 rounded-2xl border border-slate-200 space-y-3">
              <ShieldCheck className="w-6 h-6 text-[#007799]" />
              <h3 className="text-lg font-semibold text-[#020B2D]">
                Compliance Readiness
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Includes DPDP privacy notice tooling, consent workflows, FHIR R4 structural export checks, and ABDM readiness screens. Formal certifications remain subject to external validation.
              </p>
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('platform')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#020B2D] hover:text-[#007799] transition-colors cursor-pointer"
            >
              Read full technical &amp; compliance transparency
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 8. Optional Verified Testimonials (only rendered if published in CMS) */}
      {testimonials.length > 0 && (
        <section className="py-20 bg-[#F5F7FA] border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#020B2D]">
              Verified Healthcare Voices
            </h2>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <article
                  key={t.id}
                  className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4"
                >
                  <p className="text-sm text-slate-700 leading-relaxed">
                    “{t.outcomeStatement}”
                  </p>
                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-sm font-semibold text-[#020B2D]">{t.fullName}</p>
                    <p className="text-xs text-slate-500">
                      {t.role} · {t.organization}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. FAQs */}
      <section className="py-24 bg-[#F5F7FA] border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#007799]">Questions</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#020B2D]">
              Frequently asked questions
            </h2>
          </div>

          <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
            {faqs.map((item) => {
              const isOpen = openFaq === item.id;
              return (
                <div key={item.id} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : item.id)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-base font-medium text-[#020B2D]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-3xl">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Final Conversion Banner */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="rounded-3xl bg-[#020B2D] text-white p-10 sm:p-16 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#12D9FF]">
                <Smartphone className="w-4 h-4" />
                <span>Personalized Product Walkthrough</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                See how TAQVION HMS fits your hospital’s departments.
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                Explore the live preview immediately or schedule a personal demonstration with TAQVION AI &amp; Technology Agency to review modules, rollout planning, and pricing requirements.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('demo')}
                className="px-6 py-3.5 rounded-lg bg-[#12D9FF] text-[#020B2D] text-sm font-semibold hover:bg-[#3CE1FF] transition-colors whitespace-nowrap cursor-pointer"
              >
                Request a Personal Demo
              </button>
              <a
                href={homepageContent.liveAppUrl || LIVE_HMS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-6 py-3.5 rounded-lg border border-white/25 text-white text-sm font-semibold hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                Open Live App
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
