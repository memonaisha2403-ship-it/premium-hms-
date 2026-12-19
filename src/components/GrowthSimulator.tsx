import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';

export const GrowthSimulator: React.FC = () => {
  const [monthlyVisits, setMonthlyVisits] = useState(1800);
  const [doctors, setDoctors] = useState(18);
  const [departments, setDepartments] = useState(8);
  const [avgBilling, setAvgBilling] = useState(1450);
  const [adminHoursPerDay, setAdminHoursPerDay] = useState(14);

  const simulation = useMemo(() => {
    const monthlyBillingVolume = monthlyVisits * avgBilling;
    const visitsPerDoctor = Math.round(monthlyVisits / Math.max(1, doctors));
    const currentMonthlyAdminHours = Math.round(adminHoursPerDay * 26);

    // Hypothetical workflow organization scenarios (clearly non-guaranteed modeling)
    const conservativeHours = Math.round(currentMonthlyAdminHours * 0.85);
    const structuredHours = Math.round(currentMonthlyAdminHours * 0.72);
    const departmentsPerFloor = Math.max(1, Math.round((monthlyVisits / departments) * 1));

    const chartData = [
      {
        scenario: 'Baseline Input',
        adminHours: currentMonthlyAdminHours,
        visitsPerDoc: visitsPerDoctor,
      },
      {
        scenario: 'Scenario A (-15% Est.)',
        adminHours: conservativeHours,
        visitsPerDoc: Math.round(visitsPerDoctor * 1.05),
      },
      {
        scenario: 'Scenario B (-28% Est.)',
        adminHours: structuredHours,
        visitsPerDoc: Math.round(visitsPerDoctor * 1.12),
      },
    ];

    return {
      monthlyBillingVolume,
      visitsPerDoctor,
      currentMonthlyAdminHours,
      conservativeHours,
      structuredHours,
      departmentsPerFloor,
      chartData,
    };
  }, [monthlyVisits, doctors, departments, avgBilling, adminHoursPerDay]);

  const formatInr = (val: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-slate-200">
        <div>
          <p className="text-sm font-medium text-[#007799]">
            Hospital Growth &amp; Operations Simulator
          </p>
          <h3 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#020B2D]">
            Model hypothetical operational scenarios
          </h3>
        </div>
        <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
          All outputs below are mathematical simulations derived from your entered assumptions—not actual TAQVION customer results or performance guarantees.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="sim-visits" className="font-medium text-[#020B2D]">
                Monthly patient visits
              </label>
              <span className="font-mono tabular-nums text-slate-700">
                {monthlyVisits.toLocaleString('en-IN')}
              </span>
            </div>
            <input
              id="sim-visits"
              type="range"
              min={200}
              max={15000}
              step={100}
              value={monthlyVisits}
              onChange={(e) => setMonthlyVisits(Number(e.target.value))}
              className="taqvion-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="sim-doctors" className="font-medium text-[#020B2D]">
                Number of doctors
              </label>
              <span className="font-mono tabular-nums text-slate-700">{doctors}</span>
            </div>
            <input
              id="sim-doctors"
              type="range"
              min={2}
              max={150}
              step={1}
              value={doctors}
              onChange={(e) => setDoctors(Number(e.target.value))}
              className="taqvion-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="sim-depts" className="font-medium text-[#020B2D]">
                Number of departments
              </label>
              <span className="font-mono tabular-nums text-slate-700">{departments}</span>
            </div>
            <input
              id="sim-depts"
              type="range"
              min={1}
              max={30}
              step={1}
              value={departments}
              onChange={(e) => setDepartments(Number(e.target.value))}
              className="taqvion-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="sim-billing" className="font-medium text-[#020B2D]">
                Average billing amount (INR)
              </label>
              <span className="font-mono tabular-nums text-slate-700">
                {formatInr(avgBilling)}
              </span>
            </div>
            <input
              id="sim-billing"
              type="range"
              min={300}
              max={15000}
              step={50}
              value={avgBilling}
              onChange={(e) => setAvgBilling(Number(e.target.value))}
              className="taqvion-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="sim-admin" className="font-medium text-[#020B2D]">
                Current daily manual admin hours (team total)
              </label>
              <span className="font-mono tabular-nums text-slate-700">
                {adminHoursPerDay} hrs
              </span>
            </div>
            <input
              id="sim-admin"
              type="range"
              min={2}
              max={80}
              step={1}
              value={adminHoursPerDay}
              onChange={(e) => setAdminHoursPerDay(Number(e.target.value))}
              className="taqvion-slider"
            />
          </div>
        </div>

        {/* Simulated Outputs */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#F5F7FA] border border-slate-200/80">
              <p className="text-xs text-slate-500">Entered Monthly Billing</p>
              <p className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-[#020B2D]">
                {formatInr(simulation.monthlyBillingVolume)}
              </p>
              <p className="mt-1 text-xs text-slate-500">Baseline calculation</p>
            </div>
            <div className="p-4 rounded-xl bg-[#F5F7FA] border border-slate-200/80">
              <p className="text-xs text-slate-500">Avg. Visits / Doctor</p>
              <p className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-[#020B2D]">
                {simulation.visitsPerDoctor}
              </p>
              <p className="mt-1 text-xs text-slate-500">Monthly baseline</p>
            </div>
            <div className="p-4 rounded-xl bg-[#E8FCFF]/60 border border-[#12D9FF]/50">
              <p className="text-xs text-[#007799]">Avg. Visits / Department</p>
              <p className="mt-1.5 text-xl font-semibold font-mono tabular-nums text-[#020B2D]">
                {simulation.departmentsPerFloor.toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-slate-600">Simulated distribution</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={simulation.chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="scenario" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderColor: '#E2E8F0',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="adminHours"
                  name="Simulated Monthly Admin Hours"
                  fill="#020B2D"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="visitsPerDoc"
                  name="Simulated Monthly Visits / Doctor"
                  fill="#12D9FF"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-xs text-slate-500 border-t border-slate-100 pt-4">
            Disclaimer: Hypothetical scenarios illustrate how hospitals can model workflow capacity using TAQVION HMS assumptions (26 operational days/month; illustrative -15% and -28% administrative coordination scenarios). Actual outcomes depend on clinical staffing, implementation quality, and local processes.
          </p>
        </div>
      </div>
    </div>
  );
};
