import React from 'react';
import { ArrowRight, Check, Clock, FileCheck2 } from 'lucide-react';
import { PRICING_SCOPE_CHECKLIST, VALUE_PILLARS } from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import { RouteKey } from './Header';

interface PricingValueSectionProps {
  onNavigate: (route: RouteKey) => void;
}

export const PricingValueSection: React.FC<PricingValueSectionProps> = ({
  onNavigate,
}) => {
  const { pricingConfig, guaranteeConfig, serviceCommitmentConfig } = useCms();

  const commitmentItems =
    guaranteeConfig.items && guaranteeConfig.items.length > 0
      ? guaranteeConfig.items
      : [];

  // Six-hour service commitment renders publicly ONLY after Founder enables & publishes it!
  const showServiceCommitment =
    serviceCommitmentConfig.enabled && serviceCommitmentConfig.status === 'published';

  return (
    <>
      {/* Premium Pricing & Value Positioning (Light Theme) */}
      {pricingConfig.enabled && (
        <section id="pricing" className="py-20 lg:py-28 bg-white border-b border-[#DFE8EF]">
          <div className="max-w-7xl mx-auto px-6 space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center rounded-3xl border border-[#DFE8EF] bg-[#F4F8FC] p-8 sm:p-12">
              <div className="lg:col-span-7 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
                  Transparent Starting Investment
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#020B2D]">
                  {pricingConfig.headline || 'Premium hospital software. Serious implementation.'}
                </h2>
                <p className="text-base text-[#536579] leading-relaxed max-w-2xl">
                  {pricingConfig.subheading ||
                    'TAQVION HMS is positioned as a specialized hospital management software solution. Final project pricing depends on hospital requirements, agreed implementation scope and selected services.'}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('demo')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#102746] transition-colors cursor-pointer"
                  >
                    Request a Personalized Quotation
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('pricing')}
                    className="px-5 py-3.5 rounded-lg border border-[#DFE8EF] bg-white text-[#020B2D] text-sm font-semibold hover:border-[#087EA4] transition-colors cursor-pointer"
                  >
                    View Pricing Details
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#020B2D] text-white p-8 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#12D9FF]">
                  Starting Project Price
                </p>
                <p className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">
                  {pricingConfig.accentLabel || '₹1,50,000'}
                  <span className="block text-base font-medium text-[#EAF5FB]/75 mt-1">
                    onwards
                  </span>
                </p>
                <p className="text-sm text-[#EAF5FB]/75 leading-relaxed pt-2 border-t border-white/15">
                  {pricingConfig.body ||
                    'Final project cost is confirmed in a written quotation based on agreed modules, hospital requirements, and selected services.'}
                </p>
              </div>
            </div>

            {/* Scope Clarification Checklist (Zero invented inclusions!) */}
            <div className="space-y-6">
              <div className="max-w-3xl">
                <h3 className="text-xl sm:text-2xl font-bold text-[#020B2D]">
                  Items confirmed explicitly in your written quotation
                </h3>
                <p className="mt-2 text-sm text-[#536579]">
                  To keep commercial expectations accurate, the items below are confirmed individually for each project rather than assumed automatically included.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {PRICING_SCOPE_CHECKLIST.map((item) => (
                  <div
                    key={item}
                    className="p-4 rounded-xl border border-[#DFE8EF] bg-white text-sm text-[#102746] flex items-start gap-2.5"
                  >
                    <FileCheck2 className="w-4 h-4 mt-0.5 text-[#087EA4] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#536579]">
                {pricingConfig.disclaimer ||
                  'No discount, artificial scarcity, or unconfirmed inclusion is advertised on this page.'}
              </p>
            </div>

            {/* Why TAQVION HMS is a Premium Investment */}
            <div className="pt-8 border-t border-[#DFE8EF] space-y-8">
              <div className="max-w-3xl space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
                  Value Positioning
                </p>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#020B2D]">
                  Why TAQVION HMS is a premium investment
                </h3>
                <p className="text-sm sm:text-base text-[#536579] leading-relaxed">
                  The value of hospital software is not only the interface. It is the agreed product scope, implementation process and support commitment behind it.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {VALUE_PILLARS.map((pillar, idx) => (
                  <div
                    key={pillar.title}
                    className="p-6 rounded-2xl border border-[#DFE8EF] bg-[#F4F8FC]/65 space-y-2.5"
                  >
                    <p className="text-xs font-mono tabular-nums text-[#087EA4]">
                      {String(idx + 1).padStart(2, '0')}
                    </p>
                    <h4 className="text-base font-bold text-[#020B2D]">
                      {pillar.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#536579] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* The TAQVION Commitment & Guarantee */}
      {guaranteeConfig.enabled && (
        <section className="py-20 bg-[#EAF5FB]/55 border-b border-[#DFE8EF]">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
                Commitment &amp; Terms
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#020B2D]">
                {guaranteeConfig.headline || 'A premium commitment, clearly defined.'}
              </h2>
              <p className="text-sm sm:text-base text-[#536579] leading-relaxed">
                {guaranteeConfig.subheading ||
                  'Clear scope, documented deliverables, and structured project accountability agreed in writing.'}
              </p>
              <p className="text-xs text-[#536579] leading-relaxed pt-3 border-t border-[#DFE8EF]">
                {guaranteeConfig.disclaimer}
              </p>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#DFE8EF] rounded-2xl p-6 sm:p-8">
              <ul className="divide-y divide-[#DFE8EF]">
                {commitmentItems.map((item) => (
                  <li key={item} className="py-3.5 flex items-start gap-3 text-sm text-[#102746]">
                    <Check className="w-4 h-4 mt-0.5 text-[#087EA4] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Optional Six-Hour Service Commitment (ONLY shown publicly when Founder confirms & publishes!) */}
      {showServiceCommitment && (
        <section className="py-16 bg-[#020B2D] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#12D9FF]">
                <Clock className="w-4 h-4" />
                Service Response Policy
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold">
                {serviceCommitmentConfig.headline}
              </h2>
              <p className="text-sm sm:text-base text-[#EAF5FB]/80 leading-relaxed">
                {serviceCommitmentConfig.body || serviceCommitmentConfig.subheading}
              </p>
              {serviceCommitmentConfig.disclaimer && (
                <p className="text-xs text-[#EAF5FB]/60">
                  {serviceCommitmentConfig.disclaimer}
                </p>
              )}
            </div>
            <div className="shrink-0 space-y-3 text-left lg:text-right">
              <p className="text-3xl sm:text-4xl font-bold text-[#12D9FF]">
                {serviceCommitmentConfig.accentLabel || 'Within 6 Hours*'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-6 py-3 rounded-lg bg-[#12D9FF] text-[#020B2D] text-sm font-semibold hover:bg-[#3CE1FF] transition-colors cursor-pointer"
              >
                Send Implementation Enquiry
              </button>
            </div>
          </div>
        </section>
      )}
    </>
  );
};
