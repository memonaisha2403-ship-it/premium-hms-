import React from 'react';
import { MEDIA_ASSETS } from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import { SafeImage } from '../components/SafeImage';
import { PitchVideoSection } from '../components/PitchVideoSection';
import { RouteKey } from '../components/Header';

interface AboutPageProps {
  onNavigate: (route: RouteKey) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { blogArticles } = useCms();

  return (
    <div className="bg-white min-h-screen">
      {/* Hero */}
      <section className="bg-[#020B2D] text-white py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-sm font-medium text-[#12D9FF]">
              About TAQVION AI &amp; Technology Agency
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight leading-tight">
              Building disciplined software for modern healthcare operations.
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">
              TAQVION HMS is created to bring clarity, coordination, and long-term architectural discipline to hospitals and clinics transitioning from fragmented paperwork to connected digital workflows.
            </p>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-white/15">
              <SafeImage
                src={MEDIA_ASSETS.leadershipCampus}
                alt="Architectural twilight view of a healthcare technology center"
                className="w-full aspect-[16/10] object-cover"
                fallbackTitle="TAQVION Headquarters Direction"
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
        eyebrow="Vision Overview"
        heading="Why we are building TAQVION HMS"
        description="From disconnected hospital registers to a unified digital platform built around clinical, diagnostic, and operational clarity."
        onBookDemo={() => onNavigate('contact')}
      />

      {/* Leadership */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#007799]">Leadership</p>
          <h2 className="mt-2 text-3xl font-semibold text-[#020B2D]">
            Founding leadership driving TAQVION HMS
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 rounded-2xl border border-slate-200 bg-[#F5F7FA] space-y-3">
            <p className="text-xs font-medium text-[#007799]">Founder &amp; CEO</p>
            <h3 className="text-2xl font-semibold text-[#020B2D]">Aisha J Memon</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Leads TAQVION AI &amp; Technology Agency’s healthcare technology vision, product strategy, and commitment to building practical, trustworthy platforms aligned with real hospital operations.
            </p>
          </div>

          <div className="p-8 rounded-2xl border border-slate-200 bg-[#F5F7FA] space-y-3">
            <p className="text-xs font-medium text-[#007799]">Co-founder</p>
            <h3 className="text-2xl font-semibold text-[#020B2D]">Aynul Memon</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Directs product execution, systems architecture thinking, and cross-functional engineering delivery across TAQVION HMS modules, workflows, and future healthcare integrations.
            </p>
          </div>
        </div>

        {/* Vision, Mission, Philosophy */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-7 rounded-2xl border border-slate-200 space-y-3">
            <p className="text-xs font-mono text-slate-400">01</p>
            <h3 className="text-lg font-semibold text-[#020B2D]">Vision &amp; Mission</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              To replace disconnected registers and siloed departmental software with one cohesive, human-centered hospital management ecosystem accessible to facilities of varying scale.
            </p>
          </div>
          <div className="p-7 rounded-2xl border border-slate-200 space-y-3">
            <p className="text-xs font-mono text-slate-400">02</p>
            <h3 className="text-lg font-semibold text-[#020B2D]">Product Philosophy</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Clear honesty over inflated claims. Every screen is designed around real hospital roles, readable typography, low cognitive friction, and transparent prototype-to-production readiness.
            </p>
          </div>
          <div className="p-7 rounded-2xl border border-slate-200 space-y-3">
            <p className="text-xs font-mono text-slate-400">03</p>
            <h3 className="text-lg font-semibold text-[#020B2D]">Long-Term Roadmap</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Progressing toward hardened multi-tenant cloud infrastructure, deeper interoperability validation, assistive documentation tooling, and expanded specialty modules such as Blood Bank and TPA workflows.
            </p>
          </div>
        </div>

        {/* Published Insights / Blog Articles from CMS */}
        {blogArticles.length > 0 && (
          <div className="mt-20 pt-16 border-t border-slate-200 space-y-8">
            <h2 className="text-2xl font-semibold text-[#020B2D]">
              Perspectives &amp; Updates
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogArticles.map((art) => (
                <article
                  key={art.id}
                  className="p-6 rounded-2xl border border-slate-200 bg-white space-y-3"
                >
                  <p className="text-xs text-slate-500">
                    {art.category || 'Healthcare Tech'}
                    {art.authorName ? ` · ${art.authorName}` : ''}
                  </p>
                  <h3 className="text-lg font-semibold text-[#020B2D]">{art.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{art.excerpt}</p>
                </article>
              ))}
            </div>
          </div>
        )}

        <div className="mt-16 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-6 py-3 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#0A1B52] transition-colors cursor-pointer"
          >
            Contact TAQVION
          </button>
          <button
            type="button"
            onClick={() => onNavigate('case-studies')}
            className="px-6 py-3 rounded-lg border border-slate-300 text-[#020B2D] text-sm font-semibold hover:bg-[#F5F7FA] transition-colors cursor-pointer"
          >
            View Case Studies Archive
          </button>
        </div>
      </section>
    </div>
  );
};
