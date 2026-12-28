import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, FileText, Scale } from 'lucide-react';
import {
  REGULATION_CATEGORIES,
  REGULATION_DISCLAIMER,
  RegulationDefault,
} from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import { RouteKey } from '../components/Header';

interface RegulationsHighlightProps {
  onNavigate: (route: RouteKey) => void;
}

const RegulationCard: React.FC<{ item: RegulationDefault }> = ({ item }) => (
  <article className="rounded-2xl border border-[#DFE8EF] bg-white p-6 sm:p-8 space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-1.5 max-w-3xl">
        <p className="text-xs text-[#536579]">
          {item.jurisdiction} · {item.category} · Status:{' '}
          <span className="font-semibold text-[#087EA4]">{item.legalStatus}</span>
        </p>
        <h3 className="text-xl sm:text-2xl font-bold text-[#020B2D] tracking-tight">
          {item.title}
        </h3>
        {item.documentType && (
          <p className="text-xs font-medium text-[#102746]">{item.documentType}</p>
        )}
      </div>
      <Scale className="w-6 h-6 text-[#087EA4] shrink-0" />
    </div>

    <p className="text-sm sm:text-base text-[#536579] leading-relaxed">
      {item.summary}
    </p>

    {item.applicability && (
      <div className="p-4 rounded-xl bg-[#F4F8FC] border border-[#DFE8EF] text-sm text-[#102746] leading-relaxed">
        <span className="font-semibold">Applicability note: </span>
        {item.applicability}
      </div>
    )}

    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#536579] pt-2 border-t border-[#DFE8EF]">
      {item.publicationDate && <span>Published: {item.publicationDate}</span>}
      {item.lastReviewedDate && <span>Last reviewed: {item.lastReviewedDate}</span>}
      {item.relatedPanels && item.relatedPanels.length > 0 && (
        <span>Related panels: {item.relatedPanels.join(', ')}</span>
      )}
    </div>

    <div className="flex flex-wrap items-center gap-3">
      {item.sourceUrl && (
        <a
          href={item.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#020B2D] text-white text-xs font-semibold hover:bg-[#102746] transition-colors"
        >
          <FileText className="w-3.5 h-3.5" />
          Official Legislature Bill (PDF)
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      )}
      {item.secondarySourceUrl && (
        <a
          href={item.secondarySourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#DFE8EF] bg-white text-[#020B2D] text-xs font-semibold hover:border-[#087EA4] transition-colors"
        >
          Joint Committee Report (PDF)
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      )}
    </div>

    <p className="text-xs text-[#536579] leading-relaxed pt-2 border-t border-[#DFE8EF]">
      <span className="font-semibold text-[#102746]">Disclaimer: </span>
      {item.disclaimer || REGULATION_DISCLAIMER}
    </p>
  </article>
);

export const RegulationsHighlight: React.FC<RegulationsHighlightProps> = ({
  onNavigate,
}) => {
  const { regulations } = useCms();
  const primary = regulations.find((r) => r.status === 'published');
  if (!primary) return null;

  return (
    <section
      id="regulations"
      className="py-20 lg:py-24 bg-[#F4F8FC] border-b border-[#DFE8EF]"
    >
      <div className="max-w-7xl mx-auto px-6 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
              Educational Resource
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#020B2D]">
              Healthcare Regulations &amp; Updates
            </h2>
            <p className="text-sm sm:text-base text-[#536579] leading-relaxed">
              Verified legislative references curated for hospital owners and administrators. Educational information only — not legal advice or a compliance guarantee.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('regulations')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#020B2D] hover:text-[#087EA4] transition-colors shrink-0 cursor-pointer"
          >
            Open Regulations Hub
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <RegulationCard item={primary} />
      </div>
    </section>
  );
};

export const RegulationsPage: React.FC<{ onNavigate: (route: RouteKey) => void }> = ({
  onNavigate,
}) => {
  const { regulations } = useCms();
  const [selectedCat, setSelectedCat] = useState<string>('All');

  const published = regulations.filter((r) => r.status === 'published');
  const filtered =
    selectedCat === 'All'
      ? published
      : published.filter((r) => r.category === selectedCat);

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#F4F8FC] border-b border-[#DFE8EF] py-16">
        <div className="max-w-7xl mx-auto px-6 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
            Educational Legislative Briefing
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#020B2D] max-w-4xl">
            Healthcare Regulations &amp; Updates
          </h1>
          <p className="text-base text-[#536579] max-w-3xl leading-relaxed">
            Reference summaries of published healthcare legislation and regulatory categories. All entries undergo manual review before publication and link directly to official source documents.
          </p>

          <div className="pt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Filter regulatory categories">
            {['All', ...REGULATION_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCat === cat}
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCat === cat
                    ? 'bg-[#020B2D] text-white'
                    : 'bg-white border border-[#DFE8EF] text-[#536579] hover:text-[#020B2D]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-6 space-y-8">
        {filtered.length > 0 ? (
          filtered.map((item) => <RegulationCard key={item.id} item={item} />)
        ) : (
          <div className="rounded-2xl border border-[#DFE8EF] bg-[#F4F8FC] p-10 text-center space-y-2">
            <h2 className="text-lg font-bold text-[#020B2D]">
              No published updates in this category yet
            </h2>
            <p className="text-sm text-[#536579] max-w-xl mx-auto">
              Additional regulatory updates remain in draft status until official source documents are verified and approved by the Founder.
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-[#DFE8EF] bg-[#EAF5FB]/60 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-lg font-bold text-[#020B2D]">
              Important Regulatory Disclaimer
            </h2>
            <p className="text-sm text-[#536579] leading-relaxed">
              {REGULATION_DISCLAIMER}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="px-5 py-3 rounded-lg bg-[#020B2D] text-white text-xs font-semibold hover:bg-[#102746] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Discuss Requirements
          </button>
        </div>
      </section>
    </div>
  );
};
