import React, { useState } from 'react';
import { ArrowRight, Check, FileSpreadsheet, Minus } from 'lucide-react';
import {
  DEFAULT_AFTER_POINTS,
  DEFAULT_BEFORE_POINTS,
} from '../data/hmsData';
import { useCms } from '../lib/cmsContext';
import { InteractivePreview } from './InteractivePreview';

export const BeforeAfterSlider: React.FC = () => {
  const { beforeAfterConfig } = useCms();
  const [viewMode, setViewMode] = useState<'split' | 'before' | 'after'>('split');

  if (!beforeAfterConfig.enabled) return null;

  const beforePoints =
    beforeAfterConfig.items && beforeAfterConfig.items.length > 0
      ? beforeAfterConfig.items
      : DEFAULT_BEFORE_POINTS;

  const afterPoints =
    beforeAfterConfig.secondaryItems && beforeAfterConfig.secondaryItems.length > 0
      ? beforeAfterConfig.secondaryItems
      : DEFAULT_AFTER_POINTS;

  const uploadedAfterUrl = beforeAfterConfig.secondaryUrl?.trim() || '';
  const uploadedBeforeUrl = beforeAfterConfig.primaryUrl?.trim() || '';

  return (
    <section
      id="transformation"
      className="py-20 lg:py-28 bg-[#F4F8FC] border-b border-[#DFE8EF]"
    >
      <div className="max-w-7xl mx-auto px-6 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-4xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#087EA4]">
              Before HMS vs After TAQVION HMS
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#020B2D] leading-tight">
              {beforeAfterConfig.headline ||
                'Before TAQVION HMS, hospital teams work around disconnected processes. After TAQVION HMS, the platform is designed around hospital workflows.'}
            </h2>
            <p className="text-sm sm:text-base text-[#536579] leading-relaxed max-w-3xl">
              {beforeAfterConfig.subheading ||
                'Illustrative workflow comparison contrasting manual, fragmented administration with structured software workflows. Actual outcomes depend on facility adoption, training, and configuration.'}
            </p>
          </div>

          <div
            role="group"
            aria-label="Comparison view mode"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#DFE8EF] shrink-0 self-start lg:self-end"
          >
            {[
              { id: 'split', label: 'Split View' },
              { id: 'before', label: 'Before HMS' },
              { id: 'after', label: 'After TAQVION' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setViewMode(opt.id as 'split' | 'before' | 'after')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === opt.id
                    ? 'bg-[#020B2D] text-white'
                    : 'text-[#536579] hover:text-[#020B2D]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Split-Screen / Stacked Software Comparison */}
        <div
          className={`grid gap-8 items-stretch ${
            viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-4xl mx-auto'
          }`}
        >
          {/* BEFORE SIDE: Muted light grey administrative paperwork presentation */}
          {(viewMode === 'split' || viewMode === 'before') && (
            <div className="rounded-2xl border border-[#DFE8EF] bg-[#EEF2F6] p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-300/70">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#536579]">
                      Before TAQVION HMS
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-[#102746]">
                      Disconnected manual processes
                    </h3>
                  </div>
                  <FileSpreadsheet className="w-6 h-6 text-[#536579] shrink-0" />
                </div>

                {uploadedBeforeUrl ? (
                  <img
                    src={uploadedBeforeUrl}
                    alt="Legacy manual administrative workflow representation"
                    referrerPolicy="no-referrer"
                    className="w-full h-56 object-cover rounded-xl border border-slate-300/70"
                  />
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[11px] text-[#536579]">
                    {[
                      'OPD Paper Register',
                      'Handwritten Slips',
                      'Loose Lab Sheets',
                      'Separate Bill Book',
                      'Manual Stock Ledger',
                      'Phone Follow-Ups',
                    ].map((sheet) => (
                      <div
                        key={sheet}
                        className="p-2.5 rounded-lg border border-slate-200 bg-[#F4F8FC]"
                      >
                        <p className="font-medium text-[#102746]">{sheet}</p>
                        <p className="mt-0.5 text-[10px] text-[#536579]">
                          Siloed record
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <ul className="space-y-2.5 text-sm text-[#536579]">
                  {beforePoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <Minus className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="pt-4 border-t border-slate-300/60 text-xs text-[#536579]">
                Illustrative fragmented administrative workflow before digital coordination.
              </p>
            </div>
          )}

          {/* AFTER SIDE: Crisp white/blue TAQVION HMS software frame */}
          {(viewMode === 'split' || viewMode === 'after') && (
            <div className="rounded-2xl border border-[#087EA4]/35 bg-white p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-[0_20px_50px_-28px_rgba(2,11,45,0.22)]">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#DFE8EF]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#087EA4]">
                      After TAQVION HMS
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-[#020B2D]">
                      Structured hospital software workflows
                    </h3>
                  </div>
                  <ArrowRight className="w-5 h-5 text-[#087EA4] shrink-0" />
                </div>

                {uploadedAfterUrl ? (
                  <div className="rounded-xl bg-[#020B2D] p-2">
                    <img
                      src={uploadedAfterUrl}
                      alt="Actual TAQVION HMS software interface"
                      referrerPolicy="no-referrer"
                      className="w-full h-56 object-cover object-top rounded-lg"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl bg-[#020B2D] p-2">
                    <InteractivePreview
                      kind="dashboard"
                      title="TAQVION HMS Unified Workspace"
                    />
                  </div>
                )}

                <ul className="space-y-2.5 text-sm text-[#102746]">
                  {afterPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 mt-0.5 text-[#087EA4] shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="pt-4 border-t border-[#DFE8EF] text-xs text-[#536579]">
                {uploadedAfterUrl
                  ? 'Displaying Founder-uploaded TAQVION HMS screenshot.'
                  : 'Illustrative software preview — upload actual HMS screenshots in Founder Admin.'}
              </p>
            </div>
          )}
        </div>

        {/* Disclaimer & Video Jump Link */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#536579] max-w-3xl leading-relaxed">
            {beforeAfterConfig.disclaimer ||
              'These are illustrative workflow comparisons — not published as proven customer results, percentage improvements, hours saved, or guaranteed financial outcomes.'}
          </p>
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('video-showcase')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#087EA4] hover:text-[#020B2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Watch Before &amp; After Video
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
