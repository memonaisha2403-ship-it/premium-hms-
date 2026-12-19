import React, { useState } from 'react';
import { HOSPITAL_ROLES, RoleDefinition } from '../data/hmsData';

type RoleFilter = 'All' | RoleDefinition['group'];

const PERMISSION_KEYS: { key: keyof RoleDefinition['permissions']; label: string }[] = [
  { key: 'patients', label: 'Patients' },
  { key: 'clinicalNotes', label: 'Clinical / EMR' },
  { key: 'diagnostics', label: 'Lab / Radiology' },
  { key: 'pharmacy', label: 'Pharmacy' },
  { key: 'billing', label: 'Billing' },
  { key: 'analytics', label: 'Analytics' },
  { key: 'adminConfig', label: 'Admin Config' },
];

export const RolesMatrix: React.FC = () => {
  const [group, setGroup] = useState<RoleFilter>('All');
  const [selectedId, setSelectedId] = useState<string>(HOSPITAL_ROLES[0].id);

  const visibleRoles =
    group === 'All'
      ? HOSPITAL_ROLES
      : HOSPITAL_ROLES.filter((r) => r.group === group);

  const activeRole =
    HOSPITAL_ROLES.find((r) => r.id === selectedId) || HOSPITAL_ROLES[0];

  const accessClass = (level: string) => {
    if (level === 'Full') return 'text-[#020B2D] font-semibold';
    if (level === 'Scoped') return 'text-[#007799] font-medium';
    if (level === 'Read') return 'text-slate-600';
    return 'text-slate-300';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap gap-1 p-1 bg-[#F5F7FA] border border-slate-200 rounded-xl">
          {(['All', 'Leadership', 'Clinical', 'Diagnostics', 'Operations'] as RoleFilter[]).map(
            (g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroup(g)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  group === g
                    ? 'bg-[#020B2D] text-white'
                    : 'text-slate-600 hover:text-[#020B2D]'
                }`}
              >
                {g}
              </button>
            )
          )}
        </div>
        <p className="text-xs text-slate-500">
          Least-privilege departmental scope · Click any role to inspect access
        </p>
      </div>

      {/* Role Selector Cards + Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleRoles.map((role) => {
            const active = role.id === selectedId;
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => setSelectedId(role.id)}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#020B2D] text-white border-[#020B2D]'
                    : 'bg-white text-[#020B2D] border-slate-200 hover:border-slate-400'
                }`}
              >
                <p
                  className={`text-xs ${
                    active ? 'text-[#12D9FF]' : 'text-slate-500'
                  }`}
                >
                  {role.group}
                </p>
                <p className="mt-1 text-sm font-semibold">{role.role}</p>
                <p
                  className={`mt-1 text-xs line-clamp-2 ${
                    active ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {role.summary}
                </p>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-5 bg-[#F5F7FA] border border-slate-200 rounded-2xl p-6 space-y-5 lg:sticky lg:top-24">
          <div className="border-b border-slate-200 pb-4">
            <p className="text-xs text-[#007799] font-medium">
              {activeRole.group} · {activeRole.branchScope}
            </p>
            <h4 className="mt-1 text-xl font-semibold text-[#020B2D]">
              {activeRole.role}
            </h4>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {activeRole.summary}
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            {PERMISSION_KEYS.map((item) => {
              const level = activeRole.permissions[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between py-1.5 border-b border-slate-200/70 last:border-b-0"
                >
                  <span className="text-slate-700">{item.label}</span>
                  <span className={`text-xs ${accessClass(level)}`}>
                    {level === 'None' ? 'Restricted' : level}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Illustrative RBAC model reflecting departmental access boundaries in TAQVION HMS. Production permissions are configurable per branch and hospital policy.
          </p>
        </div>
      </div>
    </div>
  );
};
