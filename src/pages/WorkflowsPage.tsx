import React from 'react';
import { WorkflowExplorer } from '../components/WorkflowExplorer';
import { RolesMatrix } from '../components/RolesMatrix';
import { RouteKey } from '../components/Header';

interface WorkflowsPageProps {
  onNavigate: (route: RouteKey) => void;
}

export const WorkflowsPage: React.FC<WorkflowsPageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#F5F7FA] border-b border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-sm font-medium text-[#007799]">
            Department Workflows &amp; Role Access
          </p>
          <h1 className="mt-3 text-3xl sm:text-5xl font-semibold tracking-tight text-[#020B2D] max-w-3xl">
            How every team collaborates across the patient lifecycle
          </h1>
          <p className="mt-4 text-base text-slate-600 max-w-2xl leading-relaxed">
            Explore step-by-step OPD, IPD, and Laboratory journeys alongside TAQVION HMS’s departmental role-based access model.
          </p>
        </div>
      </section>

      <section className="py-20 max-w-7xl mx-auto px-6 space-y-24">
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#020B2D]">
              01. Interactive Hospital Journeys
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Select a journey below and click any stage to review primary role ownership and data handoffs.
            </p>
          </div>
          <WorkflowExplorer />
        </div>

        <div className="pt-16 border-t border-slate-200 space-y-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#020B2D]">
              02. User Roles &amp; Access Management
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-3xl leading-relaxed">
              Role-based permissions isolate clinical documentation, diagnostics, pharmacy, billing, HR, and administration across authorized departments and hospital branches.
            </p>
          </div>
          <RolesMatrix />
        </div>

        <div className="p-8 sm:p-10 rounded-2xl bg-[#020B2D] text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h3 className="text-xl sm:text-2xl font-semibold">
              Need custom role configurations for multiple branches?
            </h3>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              Walk through your hospital’s departmental structure and approval chains during a personalized demonstration.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('demo')}
            className="px-6 py-3 rounded-lg bg-[#12D9FF] text-[#020B2D] text-sm font-semibold hover:bg-[#3CE1FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Schedule Workflow Demo
          </button>
        </div>
      </section>
    </div>
  );
};
