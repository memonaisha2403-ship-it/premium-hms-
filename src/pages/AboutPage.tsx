import React from 'react';
import { useCms } from '../lib/cmsContext';
import { InteractivePreview } from '../components/InteractivePreview';
import { PitchVideoSection } from '../components/PitchVideoSection';
import { RouteKey } from '../components/Header';

interface AboutPageProps {
  onNavigate: (route: RouteKey) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { blogArticles, heroMediaConfig } = useCms();

  return (
    <div className="bg-white min-h-screen">
      {/* Light Enterprise About Hero (software visual, no hospital building photo) */}
      <section className="bg-[#F4F8FC] border-b border-[#DFE8EF] py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
              About TAQVION AI &amp; Technology Agency
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-tight text-[#020B2D]">
              Building disciplined software for modern hospital operations.
            </h1>
            <p className="text-base text-[#536579] leading-relaxed">
              TAQVION HMS is created to bring clarity, coordination, and long-term architectural discipline to hospitals and clinics transitioning from fragmented paperwork to connected digital workflows.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-[#020B2D] p-3 border border-[#102746] shadow-xl">
              <InteractivePreview
                kind="dashboard"
                title="TAQVION HMS Software Platform"
                screenshotUrl={heroMediaConfig.primaryUrl || undefined}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Vision Film */}
      <PitchVideoSection
        id="about-pitch-video"
        variant="light"
        compact
        eyebrow="Product Introduction"
        heading="Why we are building TAQVION HMS"
        description="From disconnected hospital registers to a unified digital platform built around clinical, diagnostic, and operational clarity."
        onBookDemo={() => onNavigate('contact')}
      />

      {/* Leadership */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
            Leadership
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[#020B2D]">
            Founding leadership driving TAQVION HMS
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 rounded-2xl border border-[#DFE8EF] bg-[#F4F8FC] space-y-3">
            <p className="text-xs font-semibold text-[#087EA4]">Founder &amp; CEO</p>
            <h3 className="text-2xl font-bold text-[#020B2D]">Aisha J Memon</h3>
            <p className="text-sm text-[#536579] leading-relaxed">
              Leads TAQVION AI &amp; Technology Agency’s healthcare technology vision, product strategy, and commitment to building practical, trustworthy platforms aligned with real hospital operations.
            </p>
          </div>

          <div className="p-8 rounded-2xl border border-[#DFE8EF] bg-[#F4F8FC] space-y-3">
            <p className="text-xs font-semibold text-[#087EA4]">Co-founder</p>
            <h3 className="text-2xl font-bold text-[#020B2D]">Aynul Memon</h3>
            <p className="text-sm text-[#536579] leading-relaxed">
              Directs product execution, systems architecture thinking, and cross-functional engineering delivery across TAQVION HMS modules, workflows, and future healthcare integrations.
            </p>
          </div>
        </div>

        {/* Vision, Mission, Philosophy */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-7 rounded-2xl border border-[#DFE8EF] space-y-3">
            <p className="text-xs font-mono text-[#087EA4]">01</p>
            <h3 className="text-lg font-bold text-[#020B2D]">Vision &amp; Mission</h3>
            <p className="text-sm text-[#536579] leading-relaxed">
              To replace disconnected registers and siloed departmental software with one cohesive, human-centered hospital management ecosystem tailored to facilities of varying scale.
            </p>
          </div>
          <div className="p-7 rounded-2xl border border-[#DFE8EF] space-y-3">
            <p className="text-xs font-mono text-[#087EA4]">02</p>
            <h3 className="text-lg font-bold text-[#020B2D]">Product Philosophy</h3>
            <p className="text-sm text-[#536579] leading-relaxed">
              Clear honesty over inflated claims. Every screen is designed around real hospital roles, readable typography, low cognitive friction, and transparent prototype-to-production readiness.
            </p>
          </div>
          <div className="p-7 rounded-2xl border border-[#DFE8EF] space-y-3">
            <p className="text-xs font-mono text-[#087EA4]">03</p>
            <h3 className="text-lg font-bold text-[#020B2D]">Development Direction</h3>
            <p className="text-sm text-[#536579] leading-relaxed">
              Progressing toward hardened multi-tenant cloud infrastructure, deeper interoperability validation, assistive documentation tooling, and expanded specialty modules.
            </p>
          </div>
        </div>

        {/* Published Articles from CMS */}
        {blogArticles.length > 0 && (
          <div className="mt-20 pt-16 border-t border-[#DFE8EF] space-y-8">
            <h2 className="text-2xl font-bold text-[#020B2D]">
              Perspectives &amp; Updates
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogArticles.map((art) => (
                <article
                  key={art.id}
                  className="p-6 rounded-2xl border border-[#DFE8EF] bg-white space-y-3"
                >
                  <p className="text-xs text-[#536579]">
                    {art.category || 'Healthcare Software'}
                    {art.authorName ? ` · ${art.authorName}` : ''}
                  </p>
                  <h3 className="text-lg font-bold text-[#020B2D]">{art.title}</h3>
                  <p className="text-sm text-[#536579] leading-relaxed">{art.excerpt}</p>
                </article>
              ))}
            </div>
          </div>
        )}

        <div className="mt-16 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-6 py-3 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#102746] transition-colors cursor-pointer"
          >
            Contact TAQVION
          </button>
          <button
            type="button"
            onClick={() => onNavigate('case-studies')}
            className="px-6 py-3 rounded-lg border border-[#DFE8EF] text-[#020B2D] text-sm font-semibold hover:bg-[#F4F8FC] transition-colors cursor-pointer"
          >
            View Case Studies Archive
          </button>
        </div>
      </section>
    </div>
  );
};
