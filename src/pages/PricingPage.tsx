import React from 'react';
import { PRICING_TIERS } from '../data/hmsData';
import { PricingValueSection } from '../components/PricingValueSection';
import { RouteKey } from '../components/Header';

interface PricingPageProps {
  onNavigate: (route: RouteKey) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#F4F8FC] border-b border-[#DFE8EF] py-16">
        <div className="max-w-7xl mx-auto px-6 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
            Project Pricing &amp; Implementation Value
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#020B2D] max-w-4xl">
            Starting from ₹1,50,000 onwards
          </h1>
          <p className="text-base text-[#536579] max-w-3xl leading-relaxed">
            TAQVION HMS is positioned as specialized hospital management software. Final project pricing depends on hospital requirements, agreed implementation scope, and selected services — confirmed clearly in a written quotation.
          </p>
        </div>
      </section>

      <PricingValueSection onNavigate={onNavigate} />

      <section className="py-20 max-w-7xl mx-auto px-6 space-y-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
            Implementation Profiles
          </p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#020B2D]">
            Typical deployment scopes tailored per hospital
          </h2>
          <p className="mt-2 text-sm text-[#536579]">
            Exact inclusions, GST, hosting, training, migration, and support terms are confirmed in writing for every quotation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRICING_TIERS.map((tier) => (
            <article
              key={tier.id}
              className={`flex flex-col justify-between p-7 rounded-2xl border ${
                tier.featured
                  ? 'bg-[#020B2D] text-white border-[#020B2D]'
                  : 'bg-white text-[#102746] border-[#DFE8EF]'
              }`}
            >
              <div>
                <p
                  className={`text-xs font-medium ${
                    tier.featured ? 'text-[#12D9FF]' : 'text-[#087EA4]'
                  }`}
                >
                  {tier.audience}
                </p>
                <h3 className="mt-2 text-xl font-bold">{tier.name}</h3>
                <p
                  className={`mt-3 text-sm leading-relaxed ${
                    tier.featured ? 'text-[#EAF5FB]/80' : 'text-[#536579]'
                  }`}
                >
                  {tier.summary}
                </p>

                <div
                  className={`mt-6 pt-5 border-t ${
                    tier.featured ? 'border-white/15' : 'border-[#DFE8EF]'
                  }`}
                >
                  <p className="text-base font-bold">Written Quotation</p>
                  <p
                    className={`mt-1 text-xs ${
                      tier.featured ? 'text-[#EAF5FB]/65' : 'text-[#536579]'
                    }`}
                  >
                    Scoped from ₹1,50,000 onwards
                  </p>
                </div>

                <ul
                  className={`mt-6 space-y-2.5 text-sm ${
                    tier.featured ? 'text-[#EAF5FB]/90' : 'text-[#536579]'
                  }`}
                >
                  {tier.components.map((item) => (
                    <li key={item}>— {item}</li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('demo')}
                className={`mt-8 w-full py-3 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  tier.featured
                    ? 'bg-[#12D9FF] text-[#020B2D] hover:bg-[#3CE1FF]'
                    : 'bg-[#020B2D] text-white hover:bg-[#102746]'
                }`}
              >
                Request Quotation
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
