import React, { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { WORKFLOW_JOURNEYS, WorkflowJourney } from '../data/hmsData';

export const WorkflowExplorer: React.FC = () => {
  const [journeyId, setJourneyId] = useState<WorkflowJourney['id']>('patient');
  const [stageIdx, setStageIdx] = useState(0);

  const currentJourney =
    WORKFLOW_JOURNEYS.find((j) => j.id === journeyId) || WORKFLOW_JOURNEYS[0];
  const currentStage = currentJourney.stages[stageIdx] || currentJourney.stages[0];

  const switchJourney = (id: WorkflowJourney['id']) => {
    setJourneyId(id);
    setStageIdx(0);
  };

  return (
    <div className="space-y-8">
      {/* Segmented Journey Selector */}
      <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F5F7FA] border border-slate-200 rounded-xl">
        {WORKFLOW_JOURNEYS.map((j) => (
          <button
            key={j.id}
            type="button"
            onClick={() => switchJourney(j.id)}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              journeyId === j.id
                ? 'bg-[#020B2D] text-white'
                : 'text-slate-600 hover:text-[#020B2D]'
            }`}
          >
            {j.title}
          </button>
        ))}
      </div>

      <div>
        <p className="text-sm text-slate-600">{currentJourney.subtitle}</p>
      </div>

      {/* Connected Interactive Stage Track */}
      <div className="relative overflow-x-auto pb-4">
        <div className="flex items-stretch gap-3 min-w-max">
          {currentJourney.stages.map((stage, idx) => {
            const active = idx === stageIdx;
            const completed = idx < stageIdx;
            return (
              <React.Fragment key={stage.id}>
                <button
                  type="button"
                  onClick={() => setStageIdx(idx)}
                  className={`w-44 text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#020B2D] text-white border-[#020B2D]'
                      : completed
                      ? 'bg-[#E8FCFF]/60 text-[#020B2D] border-[#12D9FF]/60 hover:border-[#007799]'
                      : 'bg-white text-[#020B2D] border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      active ? 'text-[#12D9FF]' : 'text-slate-400'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="mt-2 text-sm font-semibold leading-snug">
                    {stage.label}
                  </p>
                  <p
                    className={`mt-1 text-xs truncate ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {stage.role}
                  </p>
                </button>
                {idx < currentJourney.stages.length - 1 && (
                  <div className="flex items-center shrink-0">
                    <ArrowRight
                      className={`w-4 h-4 transition-colors ${
                        idx < stageIdx ? 'text-[#007799]' : 'text-slate-300'
                      }`}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Selected Stage Detail Panel */}
      <div className="bg-[#F5F7FA] border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="max-w-2xl space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono tabular-nums font-medium text-[#007799]">
              Stage {stageIdx + 1} of {currentJourney.stages.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>Primary Role: {currentStage.role}</span>
            <span aria-hidden="true">·</span>
            <span>{currentStage.moduleRef}</span>
          </div>
          <h3 className="text-2xl font-semibold text-[#020B2D]">
            {currentStage.label}
          </h3>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {currentStage.summary}
          </p>
          <p className="pt-2 text-xs font-medium text-[#020B2D]">
            Data handoff: <span className="text-slate-600 font-normal">{currentStage.dataHandoff}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={stageIdx === 0}
            onClick={() => setStageIdx((p) => Math.max(0, p - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 bg-white text-[#020B2D] disabled:opacity-40 hover:bg-slate-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <button
            type="button"
            disabled={stageIdx === currentJourney.stages.length - 1}
            onClick={() =>
              setStageIdx((p) => Math.min(currentJourney.stages.length - 1, p + 1))
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#020B2D] text-white disabled:opacity-40 hover:bg-[#0A1B52] transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            Next Stage
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
