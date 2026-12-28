import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { LIVE_HMS_URL, VERIFIED_CONTACT } from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import { RouteKey } from '../components/Header';
import { SoftwareHero3D } from '../components/SoftwareHero3D';
import { PanelShowcase } from '../components/PanelShowcase';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { RegulationsHighlight } from './RegulationsPage';
import { PricingValueSection } from '../components/PricingValueSection';
import { VideoShowcaseGallery } from '../components/VideoShowcaseGallery';
import { WorkflowExplorer } from '../components/WorkflowExplorer';

interface HomePageProps {
  onNavigate: (route: RouteKey) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { homepageContent, faqs, testimonials } = useCms();
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="bg-white">
      {/* 1. Light Enterprise 3D Software Hero (THE SOFTWARE IS THE PRODUCT) */}
      <SoftwareHero3D
        onNavigate={onNavigate}
        onExplorePanels={() =>
          document
            .getElementById('panels')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      />

      {/* 2. Panel-Wise Verified Software Catalogue & Interactive Feature Explorer */}
      <PanelShowcase onNavigate={onNavigate} />

      {/* 3. Before HMS vs After TAQVION HMS (Clean Paperwork vs Software Split) */}
      <BeforeAfterSlider />

      {/* 4. Selected Dark-Navy Section: Video Showcase Gallery */}
      <VideoShowcaseGallery />

      {/* 5. Pricing (₹1,50,000+), Value Pillars, Defined Commitment & Optional 6-Hr Policy */}
      <PricingValueSection onNavigate={onNavigate} />

      {/* 6. Educational Healthcare Regulations & Updates (Maharashtra Bill 2026) */}
      <RegulationsHighlight onNavigate={onNavigate} />

      {/* 7. Department Handoff Workflow Explorer */}
      <section className="py-20 lg:py-24 bg-white border-b border-[#DFE8EF]">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
                Cross-Department Workflows
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#020B2D]">
                Follow clinical handoffs from intake to discharge
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('workflows')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#020B2D] hover:text-[#087EA4] transition-colors shrink-0 cursor-pointer"
            >
              View Roles &amp; Permissions Matrix
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <WorkflowExplorer />
        </div>
      </section>

      {/* 8. Optional Verified Testimonials (only if published in CMS) */}
      {testimonials.length > 0 && (
        <section className="py-20 bg-[#F4F8FC] border-b border-[#DFE8EF]">
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#020B2D]">
              Verified Healthcare Voices
            </h2>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <article
                  key={t.id}
                  className="p-6 rounded-2xl bg-white border border-[#DFE8EF] space-y-4"
                >
                  <p className="text-sm text-[#102746] leading-relaxed">
                    “{t.outcomeStatement}”
                  </p>
                  <div className="pt-3 border-t border-[#DFE8EF]">
                    <p className="text-sm font-semibold text-[#020B2D]">{t.fullName}</p>
                    <p className="text-xs text-[#536579]">
                      {t.role} · {t.organization}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. FAQs (Light Theme) */}
      <section className="py-20 lg:py-24 bg-[#F4F8FC] border-b border-[#DFE8EF]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
              Questions
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#020B2D]">
              Frequently asked questions
            </h2>
          </div>

          <div className="mt-10 divide-y divide-[#DFE8EF] border-y border-[#DFE8EF]">
            {faqs.map((item) => {
              const isOpen = openFaq === item.id;
              return (
                <div key={item.id} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : item.id)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-base font-semibold text-[#020B2D]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#536579] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm text-[#536579] leading-relaxed max-w-3xl">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Selected Dark-Navy Conversion CTA Banner */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="rounded-3xl bg-[#020B2D] text-white p-10 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#12D9FF]">
                Personalized Product Demonstration
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Discuss your hospital’s workflow requirements with TAQVION.
              </h2>
              <p className="text-sm sm:text-base text-[#EAF5FB]/75 leading-relaxed">
                Projects start from ₹1,50,000 onwards. Schedule a personal walkthrough to review verified modules, scope, and quotation terms. Phone: {VERIFIED_CONTACT.phoneNumber} · Email: {VERIFIED_CONTACT.email}.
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
                Live Preview
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
