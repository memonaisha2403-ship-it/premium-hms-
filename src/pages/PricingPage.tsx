import React from 'react';
import { PRICING_TIERS } from '../data/hmsData';
import { RouteKey } from '../components/Header';

interface PricingPageProps {
  onNavigate: (route: RouteKey) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#F5F7FA] border-b border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-sm font-medium text-[#007799]">Business &amp; Pricing</p>
          <h1 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-[#020B2D] max-w-3xl">
            Tailored licensing structured around your hospital
          </h1>
          <p className="mt-4 text-base text-slate-600 max-w-2xl leading-relaxed">
            TAQVION HMS proposals are scoped transparently after reviewing facility size, required modules, integrations, and training needs. No arbitrary public price tags are published before scoping.
          </p>
        </div>
      </section>

      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PRICING_TIERS.map((tier) => (
            <article
              key={tier.id}
              className={`flex flex-col justify-between p-7 rounded-2xl border ${
                tier.featured
                  ? 'bg-[#020B2D] text-white border-[#020B2D]'
                  : 'bg-white text-[#020B2D] border-slate-200'
              }`}
            >
              <div>
                <p
                  className={`text-xs font-medium ${
                    tier.featured ? 'text-[#12D9FF]' : 'text-[#007799]'
                  }`}
                >
                  {tier.audience}
                </p>
                <h2 className="mt-2 text-2xl font-semibold">{tier.name}</h2>
                <p
                  className={`mt-3 text-sm leading-relaxed ${
                    tier.featured ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  {tier.summary}
                </p>

                <div
                  className={`mt-6 pt-5 border-t ${
                    tier.featured ? 'border-white/15' : 'border-slate-100'
                  }`}
                >
                  <p className="text-lg font-semibold">Custom Proposal</p>
                  <p
                    className={`mt-1 text-xs ${
                      tier.featured ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    Scoped per hospital deployment
                  </p>
                </div>

                <ul
                  className={`mt-6 space-y-2.5 text-sm ${
                    tier.featured ? 'text-slate-200' : 'text-slate-700'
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
                    : 'bg-[#020B2D] text-white hover:bg-[#0A1B52]'
                }`}
              >
                Request Pricing
              </button>
            </article>
          ))}
        </div>

        {/* Subscription Components Table */}
        <div className="mt-20 space-y-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold text-[#020B2D]">
              What shapes your subscription proposal
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Every commercial quote is built directly from the operational scope your facility needs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              ['Hospital Size', 'Active bed count, daily outpatient volume, and facility classification.'],
              ['Branch Count', 'Single clinic vs. multi-hospital group with separate branch administration.'],
              ['Number of Users', 'Active role seats across doctors, nursing, reception, lab, pharmacy, and billing.'],
              ['Required Modules', 'Core OPD/EMR setup vs. full diagnostic, ward, OT, ICU, and analytics suites.'],
              ['Implementation', 'Configuration, workflow mapping, and optional legacy data migration scoping.'],
              ['Training', 'On-site or remote onboarding programs tailored per hospital role group.'],
              ['Support', 'Standard support window vs. dedicated enterprise escalation channels.'],
              ['Integrations', 'Optional diagnostic device, accounting, payment, or standards-based exports.'],
            ].map(([title, desc]) => (
              <div key={title} className="p-5 rounded-xl bg-[#F5F7FA] border border-slate-200">
                <h3 className="text-sm font-semibold text-[#020B2D]">{title}</h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
