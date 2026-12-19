import React from 'react';
import { FileCheck2 } from 'lucide-react';
import { useCms } from '../lib/cmsContext';
import { RouteKey } from '../components/Header';

interface CaseStudiesPageProps {
  onNavigate: (route: RouteKey) => void;
}

export const CaseStudiesPage: React.FC<CaseStudiesPageProps> = ({ onNavigate }) => {
  const { caseStudies } = useCms();

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#F5F7FA] border-b border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-sm font-medium text-[#007799]">Hospital Case Studies</p>
          <h1 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-[#020B2D] max-w-3xl">
            Verified implementation outcomes only
          </h1>
          <p className="mt-4 text-base text-slate-600 max-w-2xl leading-relaxed">
            TAQVION does not publish fictional hospitals, synthetic metrics, or fabricated testimonials. This archive displays only verified, authorized hospital implementations published via our CMS.
          </p>
        </div>
      </section>

      <section className="py-20 max-w-7xl mx-auto px-6">
        {caseStudies.length === 0 ? (
          <div className="max-w-3xl mx-auto p-10 rounded-2xl border border-slate-200 bg-[#F5F7FA] text-center space-y-5">
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mx-auto text-[#007799]">
              <FileCheck2 className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-semibold text-[#020B2D]">
              Verified Case Studies Coming Soon
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto">
              Each published study will transparently document the hospital’s baseline workflow, implemented digital modules, measured operational shifts, and real feedback from staff, patients, and management.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left pt-4">
              {[
                ['Before Workflow', 'Documented paper or legacy bottlenecks prior to deployment.'],
                ['Implemented Scope', 'Exact TAQVION HMS modules configured and adopted.'],
                ['Measured Changes', 'Verified before-and-after observations approved by leadership.'],
              ].map(([title, desc]) => (
                <div key={title} className="p-4 rounded-xl bg-white border border-slate-200">
                  <h3 className="text-sm font-semibold text-[#020B2D]">{title}</h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
            <div className="pt-4">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="px-6 py-3 rounded-lg bg-[#020B2D] text-white text-sm font-semibold hover:bg-[#0A1B52] transition-colors cursor-pointer"
              >
                Partner on a Pilot Implementation
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {caseStudies.map((study) => (
              <article
                key={study.id}
                className="p-8 sm:p-10 rounded-2xl border border-slate-200 bg-white space-y-6"
              >
                <div className="border-b border-slate-100 pb-5">
                  <p className="text-xs font-medium text-[#007799]">
                    Verified Case Study{study.location ? ` · ${study.location}` : ''}
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-[#020B2D]">
                    {study.hospitalName}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div>
                    <h3 className="font-semibold text-[#020B2D]">Before Workflow</h3>
                    <p className="mt-2 text-slate-600 leading-relaxed">{study.beforeWorkflow}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#020B2D]">Implemented Digital Workflows</h3>
                    <p className="mt-2 text-slate-600 leading-relaxed">{study.implementedWorkflows}</p>
                  </div>
                  {study.measuredChanges && (
                    <div>
                      <h3 className="font-semibold text-[#020B2D]">Measured Operational Changes</h3>
                      <p className="mt-2 text-slate-600 leading-relaxed">{study.measuredChanges}</p>
                    </div>
                  )}
                  {study.managementInsights && (
                    <div>
                      <h3 className="font-semibold text-[#020B2D]">Management Insights</h3>
                      <p className="mt-2 text-slate-600 leading-relaxed">{study.managementInsights}</p>
                    </div>
                  )}
                </div>

                {study.verificationNote && (
                  <p className="pt-4 border-t border-slate-100 text-xs text-slate-500">
                    {study.verificationNote}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
