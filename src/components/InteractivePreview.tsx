import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { HmsModule } from '../data/hmsData';

const ILLUSTRATIVE_OPD_SERIES = [
  { label: 'Mon', opd: 142, ipd: 34 },
  { label: 'Tue', opd: 168, ipd: 38 },
  { label: 'Wed', opd: 156, ipd: 41 },
  { label: 'Thu', opd: 184, ipd: 39 },
  { label: 'Fri', opd: 175, ipd: 44 },
  { label: 'Sat', opd: 132, ipd: 36 },
];

const ILLUSTRATIVE_DEPT_LOAD = [
  { dept: 'General', load: 82 },
  { dept: 'Ortho', load: 64 },
  { dept: 'Peds', load: 58 },
  { dept: 'Cardio', load: 74 },
  { dept: 'OBG', load: 69 },
];

interface InteractivePreviewProps {
  kind: HmsModule['previewKind'];
  dark?: boolean;
  title?: string;
  screenshotUrl?: string;
}

export const InteractivePreview: React.FC<InteractivePreviewProps> = ({
  kind,
  dark = false,
  title,
  screenshotUrl,
}) => {
  if (screenshotUrl) {
    return (
      <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
        <img
          src={screenshotUrl}
          alt={title || 'TAQVION HMS module screenshot'}
          referrerPolicy="no-referrer"
          className="w-full h-auto object-cover"
        />
        <div className="px-4 py-2 text-xs text-slate-500 border-t border-slate-200 bg-white">
          Uploaded Product Screenshot · {title || 'TAQVION HMS'}
        </div>
      </div>
    );
  }

  const shell = dark
    ? 'bg-[#05113D] border-white/12 text-white'
    : 'bg-white border-slate-200 text-[#020B2D]';
  const muted = dark ? 'text-slate-400' : 'text-slate-500';
  const rowBorder = dark ? 'border-white/10' : 'border-slate-100';
  const subSurface = dark ? 'bg-[#020B2D]/70 border-white/10' : 'bg-[#F5F7FA] border-slate-200/70';

  return (
    <div className={`rounded-xl border overflow-hidden ${shell}`}>
      {/* Preview Chrome */}
      <div
        className={`flex items-center justify-between px-4 py-2.5 border-b text-xs ${rowBorder} ${
          dark ? 'bg-[#020B2D]/60' : 'bg-[#F5F7FA]'
        }`}
      >
        <span className="font-medium truncate">
          {title || 'TAQVION HMS Workspace'}
        </span>
        <span className={`${muted} whitespace-nowrap shrink-0`}>
          Illustrative Preview
        </span>
      </div>

      {/* Preview Body */}
      <div className="p-4 sm:p-5">
        {(kind === 'dashboard' || kind === 'analytics') && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className={`p-3 rounded-lg border ${subSurface}`}>
                <p className={`text-xs ${muted}`}>OPD Visits</p>
                <p className="mt-1 text-lg font-semibold font-mono tabular-nums">957</p>
              </div>
              <div className={`p-3 rounded-lg border ${subSurface}`}>
                <p className={`text-xs ${muted}`}>IPD Active</p>
                <p className="mt-1 text-lg font-semibold font-mono tabular-nums">44</p>
              </div>
              <div className={`p-3 rounded-lg border ${subSurface}`}>
                <p className={`text-xs ${muted}`}>Bed Share</p>
                <p className="mt-1 text-lg font-semibold font-mono tabular-nums">76%</p>
              </div>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {kind === 'analytics' ? (
                  <BarChart data={ILLUSTRATIVE_DEPT_LOAD} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={dark ? 'rgba(255,255,255,0.08)' : '#E2E8F0'} vertical={false} />
                    <XAxis dataKey="dept" tick={{ fontSize: 11, fill: dark ? '#94A3B8' : '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: dark ? '#94A3B8' : '#64748B' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: dark ? '#020B2D' : '#FFFFFF',
                        borderColor: dark ? 'rgba(255,255,255,0.15)' : '#E2E8F0',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="load" name="Illustrative Units" fill={dark ? '#12D9FF' : '#020B2D'} radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : (
                  <AreaChart data={ILLUSTRATIVE_OPD_SERIES} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <defs>
                      <linearGradient id={dark ? 'opdDark' : 'opdLight'} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#12D9FF" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#12D9FF" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={dark ? 'rgba(255,255,255,0.08)' : '#E2E8F0'} vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: dark ? '#94A3B8' : '#64748B' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: dark ? '#94A3B8' : '#64748B' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: dark ? '#020B2D' : '#FFFFFF',
                        borderColor: dark ? 'rgba(255,255,255,0.15)' : '#E2E8F0',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="opd"
                      name="OPD Sample"
                      stroke={dark ? '#12D9FF' : '#007799'}
                      strokeWidth={2}
                      fill={`url(#${dark ? 'opdDark' : 'opdLight'})`}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {kind === 'patients' && (
          <div className="space-y-2 text-xs">
            <div className={`grid grid-cols-12 pb-2 border-b font-semibold ${rowBorder} ${muted}`}>
              <span className="col-span-3">Patient ID</span>
              <span className="col-span-4">Visit Type</span>
              <span className="col-span-3">Department</span>
              <span className="col-span-2 text-right">Stage</span>
            </div>
            {[
              ['PT-1041', 'New Consultation', 'General Medicine', 'Checked In'],
              ['PT-1042', 'Follow-up', 'Orthopedics', 'In Queue'],
              ['PT-1043', 'Walk-in OPD', 'Pediatrics', 'Completed'],
              ['PT-1044', 'Scheduled', 'Cardiology', 'Booked'],
            ].map(([id, visit, dept, stage]) => (
              <div key={id} className={`grid grid-cols-12 py-2.5 border-b last:border-b-0 ${rowBorder}`}>
                <span className="col-span-3 font-mono tabular-nums font-medium">{id}</span>
                <span className={`col-span-4 ${muted}`}>{visit}</span>
                <span className="col-span-3 truncate">{dept}</span>
                <span className="col-span-2 text-right font-medium text-[#007799]">{stage}</span>
              </div>
            ))}
          </div>
        )}

        {kind === 'clinical' && (
          <div className="space-y-3 text-xs">
            <div className={`p-3 rounded-lg border ${subSurface}`}>
              <p className={`font-medium ${muted}`}>Encounter Summary Structure</p>
              <p className="mt-1 leading-relaxed">
                Presenting complaint, vitals entry, clinical impression, diagnostic orders, and structured e-prescription draft linked to patient timeline.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className={`p-3 rounded-lg border ${subSurface}`}>
                <p className={muted}>Medication Order</p>
                <p className="mt-1 font-medium">Dosage · Frequency · Duration</p>
              </div>
              <div className={`p-3 rounded-lg border ${subSurface}`}>
                <p className={muted}>AI Assistance Mode</p>
                <p className="mt-1 font-medium">Draft only · Clinician review</p>
              </div>
            </div>
          </div>
        )}

        {kind === 'lab' && (
          <div className="space-y-2 text-xs">
            <div className={`grid grid-cols-12 pb-2 border-b font-semibold ${rowBorder} ${muted}`}>
              <span className="col-span-3">Barcode</span>
              <span className="col-span-5">Order Panel</span>
              <span className="col-span-4 text-right">Workflow Step</span>
            </div>
            {[
              ['LAB-8821', 'Complete Blood Count', 'Pathologist Review'],
              ['LAB-8822', 'Lipid Profile', 'Report Released'],
              ['LAB-8823', 'HbA1c Analysis', 'Technician Entry'],
              ['RAD-4109', 'Chest X-Ray Study', 'Radiologist Draft'],
            ].map(([code, panel, step]) => (
              <div key={code} className={`grid grid-cols-12 py-2.5 border-b last:border-b-0 ${rowBorder}`}>
                <span className="col-span-3 font-mono tabular-nums font-medium">{code}</span>
                <span className="col-span-5 truncate">{panel}</span>
                <span className="col-span-4 text-right text-[#007799] font-medium">{step}</span>
              </div>
            ))}
          </div>
        )}

        {kind === 'pharmacy' && (
          <div className="space-y-2 text-xs">
            <div className={`grid grid-cols-12 pb-2 border-b font-semibold ${rowBorder} ${muted}`}>
              <span className="col-span-4">Batch Reference</span>
              <span className="col-span-4">Category</span>
              <span className="col-span-4 text-right">Stock State</span>
            </div>
            {[
              ['BCH-2409A', 'Dispensing Queue', 'Verified'],
              ['BCH-2412C', 'Ward Indent', 'Pending Issue'],
              ['BCH-2401F', 'Consumables', 'Review Expiry'],
              ['BCH-2418B', 'Central Store', 'In Stock'],
            ].map(([batch, cat, state]) => (
              <div key={batch} className={`grid grid-cols-12 py-2.5 border-b last:border-b-0 ${rowBorder}`}>
                <span className="col-span-4 font-mono tabular-nums font-medium">{batch}</span>
                <span className={`col-span-4 ${muted}`}>{cat}</span>
                <span className="col-span-4 text-right font-medium text-[#007799]">{state}</span>
              </div>
            ))}
          </div>
        )}

        {kind === 'billing' && (
          <div className="space-y-3 text-xs">
            <div className={`p-3 rounded-lg border ${subSurface} space-y-2`}>
              <div className="flex justify-between">
                <span className={muted}>Consultation Line</span>
                <span className="font-mono tabular-nums">Captured from OPD</span>
              </div>
              <div className="flex justify-between">
                <span className={muted}>Diagnostics &amp; Lab</span>
                <span className="font-mono tabular-nums">Captured from LIS</span>
              </div>
              <div className="flex justify-between">
                <span className={muted}>Pharmacy Dispensing</span>
                <span className="font-mono tabular-nums">Captured from Store</span>
              </div>
              <div className={`flex justify-between pt-2 border-t ${rowBorder} font-semibold`}>
                <span>Consolidated Invoice</span>
                <span>Draft → Paid Receipt</span>
              </div>
            </div>
          </div>
        )}

        {kind === 'ipd' && (
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            {[
              ['Ward A-01', 'Occupied', 'Monitoring'],
              ['Ward A-02', 'Available', 'Ready'],
              ['Ward A-03', 'Occupied', 'Nursing Care'],
              ['ICU-01', 'Occupied', 'High Acuity'],
              ['ICU-02', 'Turnaround', 'Sanitizing'],
              ['OT-Suite 1', 'Scheduled', 'Pre-Op Check'],
            ].map(([bed, status, note]) => (
              <div key={bed} className={`p-3 rounded-lg border ${subSurface}`}>
                <p className="font-mono tabular-nums font-semibold">{bed}</p>
                <p className="mt-1 text-[#007799] font-medium">{status}</p>
                <p className={`mt-0.5 ${muted}`}>{note}</p>
              </div>
            ))}
          </div>
        )}

        {kind === 'portal' && (
          <div className="space-y-2.5 text-xs">
            <div className={`p-3 rounded-lg border ${subSurface}`}>
              <p className="font-semibold">Patient Portal Flow</p>
              <p className={`mt-1 ${muted}`}>
                Appointments · Released Reports · Prescriptions · Consent History · Teleconsultation Prep
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className={`p-3 rounded-lg border ${subSurface}`}>
                <p className="font-medium">Privacy Notice</p>
                <p className={`mt-0.5 ${muted}`}>Multilingual ready</p>
              </div>
              <div className={`p-3 rounded-lg border ${subSurface}`}>
                <p className="font-medium">Data Rights</p>
                <p className={`mt-0.5 ${muted}`}>Request workflow</p>
              </div>
            </div>
          </div>
        )}

        {kind === 'compliance' && (
          <div className="space-y-2 text-xs">
            {[
              ['DPDP Workflow Tooling', 'Readiness screens'],
              ['Consent Management', 'Captured per visit'],
              ['FHIR R4 Export Check', 'Structural validation'],
              ['ABDM Readiness UI', 'Pending certification'],
            ].map(([label, note]) => (
              <div key={label} className={`flex items-center justify-between py-2 border-b last:border-b-0 ${rowBorder}`}>
                <span className="font-medium">{label}</span>
                <span className={muted}>{note}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
