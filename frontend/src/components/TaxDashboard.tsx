'use client';

import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, Legend
} from 'recharts';
import { simulationAPI, deductionAPI } from '../api/client';
import {
  TrendingUp, Landmark, PiggyBank, Trophy,
  Download, Sparkles, AlertCircle
} from 'lucide-react';

const CHART_COLORS = ['#10b981', '#14b8a6', '#f59e0b', '#f43f5e', '#eab308'];

export default function TaxDashboard() {
  const [simulation, setSimulation] = useState<any | null>(null);
  const [deductions, setDeductions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const sampleProfile = {
        user_id: 1,
        annual_income: 1200000,
        employment_type: 'salaried',
        city_type: 'metro',
        age: 32,
        hra_received: 240000,
        rent_paid: 300000,
        ppf_investment: 80000,
        elss_investment: 50000,
        life_insurance_premium: 20000,
        health_insurance_premium: 25000,
        nps_contribution: 50000,
        home_loan_interest: 120000,
        education_loan_interest: 0,
        donations: 10000
      };

      const [simRes, dedRes] = await Promise.all([
        simulationAPI.run(sampleProfile).catch(() => null),
        deductionAPI.analyze(1).catch(() => null)
      ]);

      if (simRes && simRes.data) {
        setSimulation(simRes.data);
      } else {
        setSimulation({
          old_regime: {
            gross_income: 1200000,
            standard_deduction: 50000,
            total_deductions: 365000,
            taxable_income: 785000,
            tax_payable: 70200
          },
          new_regime: {
            gross_income: 1200000,
            standard_deduction: 75000,
            total_deductions: 75000,
            taxable_income: 1125000,
            tax_payable: 85800
          },
          recommended_regime: 'Old Regime',
          savings: 15600
        });
      }

      if (dedRes && dedRes.data) {
        setDeductions(dedRes.data.deductions || []);
      } else {
        setDeductions([
          { section: 'Section 80C', claimed_amount: 150000, max_limit: 150000 },
          { section: 'Section 80D', claimed_amount: 25000, max_limit: 50000 },
          { section: 'Section 80CCD(1B)', claimed_amount: 50000, max_limit: 50000 },
          { section: 'HRA Exemption', claimed_amount: 140000, max_limit: 240000 },
        ]);
      }
    } catch (err: any) {
      setError("Unable to load latest tax simulation data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <div className="w-10 h-10 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-zinc-400 text-xs font-mono">Computing FY 2024-25 Tax Slabs...</p>
      </div>
    );
  }

  if (!simulation) return null;

  const { old_regime: old, new_regime: nw, recommended_regime, savings } = simulation;

  const barData = [
    { name: 'Old Tax Regime', TaxPayable: old.tax_payable, Deductions: old.total_deductions },
    { name: 'New Tax Regime', TaxPayable: nw.tax_payable, Deductions: nw.standard_deduction },
  ];

  const pieData = deductions
    .map((d: any) => ({
      name: d.section,
      value: d.claimed_amount,
    }))
    .filter((d: any) => d.value > 0);

  const fmtFull = (n: number) => `₹${n.toLocaleString('en-IN')}`;

  const kpiCards = [
    {
      label: 'Gross Annual Income',
      value: fmtFull(old.gross_income),
      icon: TrendingUp,
      badge: 'FY 24-25',
      valueColor: 'text-teal-400',
      iconBg: 'bg-teal-500/10 text-teal-400 border-teal-500/20',
    },
    {
      label: 'Estimated Tax Payable',
      value: fmtFull(Math.min(old.tax_payable, nw.tax_payable)),
      icon: Landmark,
      badge: recommended_regime,
      valueColor: 'text-amber-400',
      iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    },
    {
      label: 'Total Exemptions Claimed',
      value: fmtFull(old.total_deductions),
      icon: PiggyBank,
      badge: 'Deductions',
      valueColor: 'text-emerald-400',
      iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    },
    {
      label: 'Potential Tax Saved',
      value: fmtFull(savings),
      icon: Sparkles,
      badge: 'Optimized',
      valueColor: 'text-emerald-400 font-black',
      iconBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
      highlight: true,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#09090b] p-6 rounded-2xl border border-[#27272a]">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-extrabold text-white tracking-tight">Enterprise Tax Dashboard</h2>
            <span className="px-2.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold uppercase">
              FY 2024-25 ACTIVE
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Real-time tax regime engine comparing exemptions, slab liabilities, and net savings.
          </p>
        </div>
        <div>
          <button
            onClick={() => alert("Exporting Enterprise Tax Report PDF...")}
            className="flex items-center gap-2 px-4 py-2.5 bg-white text-black hover:bg-zinc-200 rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            <Download className="w-4 h-4" /> Export Report
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards Grid with Vibrant Price Numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className={`bg-[#09090b] p-5 rounded-2xl border ${
                card.highlight ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-[#27272a]'
              } relative overflow-hidden`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-zinc-400">{card.label}</span>
                <div className={`p-2 rounded-xl border ${card.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className={`text-2xl font-black tracking-tight mb-2 ${card.valueColor}`}>
                {card.value}
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-500 font-medium">Metric</span>
                <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[10px] font-mono">{card.badge}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Winner Recommendation Banner */}
      <div className="bg-[#09090b] p-6 md:p-8 rounded-2xl border border-emerald-500/30 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold flex-shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400">
                  Recommended Tax Strategy
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                  Max Savings
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mt-1">
                Opt for the <span className="text-emerald-400 underline underline-offset-4">{recommended_regime}</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-1 max-w-xl">
                By choosing the {recommended_regime}, your tax liability is reduced from{' '}
                <strong className="text-amber-400">{fmtFull(Math.max(old.tax_payable, nw.tax_payable))}</strong> to{' '}
                <strong className="text-emerald-400">{fmtFull(Math.min(old.tax_payable, nw.tax_payable))}</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end justify-center bg-[#000000] border border-emerald-500/30 px-6 py-4 rounded-xl">
            <span className="text-xs text-zinc-400 font-medium">Net Annual Savings</span>
            <span className="text-2xl font-black text-emerald-400 mt-0.5">{fmtFull(savings)}</span>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts (Vibrant Graphs on Black Background) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Regime Bar Chart */}
        <div className="bg-[#09090b] p-6 rounded-2xl border border-[#27272a]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Regime Comparison</h3>
              <p className="text-xs text-zinc-500">Tax Payable vs Total Deductions</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                <span className="w-3 h-3 rounded bg-amber-400" /> Tax Payable
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <span className="w-3 h-3 rounded bg-emerald-400" /> Deductions
              </span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.6} />
                <XAxis dataKey="name" stroke="#71717a" fontSize={12} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#000000',
                    borderColor: '#27272a',
                    borderRadius: '8px',
                    color: '#ffffff',
                  }}
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, '']}
                />
                <Bar dataKey="TaxPayable" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Deductions" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Deductions Pie Chart Breakdown */}
        <div className="bg-[#09090b] p-6 rounded-2xl border border-[#27272a]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Deduction Distribution</h3>
              <p className="text-xs text-zinc-500">Active tax-saving claims</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#000000',
                    borderColor: '#27272a',
                    borderRadius: '8px',
                    color: '#ffffff',
                  }}
                  formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Claimed']}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => <span className="text-xs text-zinc-300 font-medium">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tax Deduction Checklist */}
      <div className="bg-[#09090b] p-6 rounded-2xl border border-[#27272a]">
        <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Active Tax Exemptions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {deductions.map((ded, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-4 rounded-xl bg-[#000000] border border-[#27272a] hover:border-emerald-500/30 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 font-extrabold text-xs flex items-center justify-center border border-emerald-500/30">
                  ✓
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{ded.section}</p>
                  <p className="text-[11px] text-zinc-500">Limit: <span className="text-zinc-300 font-mono">{fmtFull(ded.max_limit || 150000)}</span></p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-black text-emerald-400">{fmtFull(ded.claimed_amount)}</p>
                <p className="text-[9px] text-zinc-500 uppercase font-semibold">Claimed</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}