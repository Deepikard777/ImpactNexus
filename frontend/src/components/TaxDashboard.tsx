import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, ResponsiveContainer, Legend
} from 'recharts';
import { simulationAPI, deductionAPI } from '../api/client';
import {
  TrendingUp, Landmark, PiggyBank, Trophy,
  ArrowUpRight, ArrowDownRight, Download, Shield, Sparkles
} from 'lucide-react';

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export default function TaxDashboard() {
  const [simulation, setSimulation] = useState<any | null>(null);
  const [deductions, setDeductions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    const sampleProfile = {
      user_id: 1, annual_income: 1200000,
      employment_type: 'salaried', city_type: 'metro', age: 32,
      hra_received: 240000, rent_paid: 300000,
      ppf_investment: 80000, elss_investment: 50000,
      life_insurance_premium: 20000, health_insurance_premium: 25000,
      nps_contribution: 50000, home_loan_interest: 120000,
      education_loan_interest: 0, donations: 10000
    };
    const [simRes, dedRes] = await Promise.all([
      simulationAPI.run(sampleProfile),
      deductionAPI.analyze(1)
    ]);
    setSimulation(simRes.data);
    setDeductions(dedRes.data.deductions || []);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="w-12 h-12 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 text-sm">Calculating your tax profile...</p>
      </div>
    </div>
  );

  if (!simulation) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
        <TrendingUp className="w-8 h-8 text-slate-400" />
      </div>
      <p className="text-slate-500 text-center">No data yet. Complete your profile first.</p>
    </div>
  );

  const { old_regime: old, new_regime: nw, recommended_regime, savings } = simulation;

  const barData = [
    { name: 'Old Regime', tax: old.tax_payable, color: '#8b5cf6' },
    { name: 'New Regime', tax: nw.tax_payable, color: '#3b82f6' },
  ];

  const pieData = deductions.map((d: any) => ({
    name: d.section, value: d.claimed_amount
  })).filter((d: any) => d.value > 0);

  const fmt = (n: number) => `₹${(n / 100000).toFixed(2)}L`;
  const fmtFull = (n: number) => `₹${n.toLocaleString('en-IN')}`;

  const kpiCards = [
    { label: 'Annual Income', value: fmtFull(old.gross_income), icon: TrendingUp, color: 'bg-blue-50 text-blue-600', trend: '+12.4%', trendUp: true, barColor: 'bg-blue-500' },
    { label: 'Estimated Tax', value: fmtFull(Math.min(old.tax_payable, nw.tax_payable)), icon: Landmark, color: 'bg-red-50 text-red-500', sub: 'Est. Liability', barColor: 'bg-red-500' },
    { label: 'Total Deductions', value: fmtFull(old.total_deductions), icon: PiggyBank, color: 'bg-green-50 text-green-600', trend: '+₹15k New', trendUp: true, barColor: 'bg-emerald-500' },
    { label: 'Potential Savings', value: fmtFull(savings), icon: Sparkles, color: 'bg-violet-50 text-violet-600', sub: 'Based on 80C and 80D investments', barColor: 'bg-violet-500' },
  ];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Namaste! 🙏</h2>
          <p className="text-sm text-slate-500 mt-0.5">Here's your real-time tax health for FY 2024-25.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-surface-border rounded-xl text-[13px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors shadow-card">
            <Download className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((k, i) => {
          const Icon = k.icon;
          return (
            <div key={i} className="bg-white border border-surface-border rounded-xl p-5 card-hover transition-all">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${k.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                {k.trend && (
                  <span className={`text-[11px] font-semibold flex items-center gap-0.5 ${k.trendUp ? 'text-green-600' : 'text-red-500'}`}>
                    {k.trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {k.trend}
                  </span>
                )}
                {k.sub && !k.trend && (
                  <span className="text-[10px] text-slate-400">{k.sub}</span>
                )}
              </div>
              <p className="text-[12px] text-slate-500 font-medium mb-0.5">{k.label}</p>
              <p className="text-xl font-bold text-slate-800">{k.value}</p>
              <div className="mt-3 h-1 bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full ${k.barColor} rounded-full`} style={{ width: `${60 + i * 10}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Regime Comparison Bar Chart */}
        <div className="lg:col-span-2 bg-white border border-surface-border rounded-xl p-6 shadow-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-[15px] font-semibold text-slate-800">Liability Comparison</h3>
              <p className="text-[12px] text-slate-400 mt-0.5">Based on gross income of {fmtFull(old.gross_income)}</p>
            </div>
            <div className="flex gap-1 bg-slate-100 rounded-lg p-0.5">
              <button className="px-3 py-1.5 text-[11px] font-semibold bg-white rounded-md shadow-sm text-slate-700 border-0">Annual</button>
              <button className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 rounded-md border-0 bg-transparent">Monthly</button>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData} barSize={80}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={v => `₹${v / 100000}L`} tickLine={false} axisLine={false} />
              <Tooltip
                formatter={(v: any) => [`₹${(v / 100000).toFixed(2)}L`, "Tax Payable"]}
                contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.07)', padding: '12px' }}
                labelStyle={{ color: '#475569', fontWeight: 600 }}
              />
              <Bar dataKey="tax" radius={[8, 8, 0, 0]}>
                {barData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Recommended badge */}
          <div className="flex justify-center gap-6 mt-4 pt-4 border-t border-slate-100">
            {barData.map((d, i) => (
              <div key={i} className="flex items-center gap-2 text-[12px] text-slate-600">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: d.color }} />
                <span className="font-medium">{d.name}</span>
                <span className="text-slate-400">({fmt(d.tax)} Tax)</span>
                {((d.name.toLowerCase().includes('old') && recommended_regime === 'old') ||
                  (d.name.toLowerCase().includes('new') && recommended_regime === 'new')) && (
                    <span className="bg-green-50 text-green-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-200">
                      Recommended
                    </span>
                  )}
              </div>
            ))}
          </div>
        </div>

        {/* Estimated Savings card */}
        <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-xl p-6 text-white flex flex-col justify-between">
          <div>
            <p className="text-[10px] tracking-widest uppercase font-bold text-primary-200 mb-2">Estimated Savings</p>
            <p className="text-4xl font-extrabold mb-3">{fmtFull(savings)}</p>
            <p className="text-[13px] text-primary-100 leading-relaxed">
              By switching to the <strong>{recommended_regime === 'new' ? 'New Regime' : 'Old Regime'}</strong>, you reduce your tax liability by{' '}
              <strong>{old.gross_income > 0 ? ((savings / old.gross_income) * 100).toFixed(1) : '0'}%</strong> for this FY.
            </p>
          </div>
          <button className="mt-6 bg-white text-primary-700 font-semibold text-[13px] py-3 rounded-xl hover:bg-primary-50 transition-colors border-0 shadow-md">
            View Detail Logic
          </button>
        </div>
      </div>

      {/* Deductions + Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Deductions Pie */}
        <div className="bg-white border border-surface-border rounded-xl p-6 shadow-card">
          <h3 className="text-[15px] font-semibold text-slate-800 mb-1">Deductions Breakdown</h3>
          <p className="text-[12px] text-slate-400 mb-4">Investment wise split</p>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" paddingAngle={3} strokeWidth={0}>
                {pieData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '11px', color: '#64748b' }}
              />
              <Tooltip
                formatter={(v: any) => fmt(v)}
                contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.07)', padding: '12px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Tax Savings List */}
        <div className="bg-white border border-surface-border rounded-xl p-6 shadow-card">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[15px] font-semibold text-slate-800">Tax Savings</h3>
            <button className="text-[12px] font-semibold text-primary-600 hover:text-primary-700 border-0 bg-transparent">See All</button>
          </div>
          <div className="space-y-3">
            {deductions.map((d: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${d.status === 'claimed' ? 'bg-green-50' :
                      d.status === 'partial' ? 'bg-amber-50' : 'bg-slate-100'
                    }`}>
                    <Shield className={`w-4 h-4 ${d.status === 'claimed' ? 'text-green-500' :
                        d.status === 'partial' ? 'text-amber-500' : 'text-slate-400'
                      }`} />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-slate-700">{d.section}</p>
                    <p className="text-[11px] text-slate-400">
                      {d.status === 'claimed' ? 'Fully claimed' :
                        d.status === 'partial' ? 'Partially claimed' : 'Not claimed'}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-bold text-primary-600">{fmt(d.claimed_amount)}</p>
                  <p className="text-[10px] text-slate-400">
                    {d.status === 'claimed' ? 'Claimed' : 'Potential'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Regime Summary - Tax Slab Breakdown */}
      <div className="bg-white border border-surface-border rounded-xl p-6 shadow-card">
        <h3 className="text-lg font-bold text-slate-800 mb-6">Tax Slab Breakdown</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[
            { label: 'Old Tax Regime', data: old, best: recommended_regime === 'old', slabLabel: 'Standard Slabs' },
            { label: 'New Tax Regime', data: nw, best: recommended_regime === 'new', slabLabel: 'FY 24-25 Update' },
          ].map((r, i) => (
            <div key={i} className={`rounded-xl border-2 overflow-hidden ${r.best ? 'border-primary-500 bg-primary-50/30' : 'border-surface-border'}`}>
              <div className={`px-5 py-4 flex items-center justify-between ${r.best ? 'bg-primary-50' : 'bg-slate-50'}`}>
                <div className="flex items-center gap-2">
                  <h4 className="text-[14px] font-bold text-slate-800">{r.label}</h4>
                  {r.best && (
                    <span className="bg-primary-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                      Optimal
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">{r.slabLabel}</span>
              </div>

              {/* Slab table header */}
              <div className="px-5 py-3 grid grid-cols-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                <span>Income Range</span>
                <span className="text-center">Tax Rate</span>
                <span className="text-right">Tax Amount</span>
              </div>

              {/* Slab table rows */}
              {r.data.slabs && r.data.slabs.map((slab: any, si: number) => (
                <div key={si} className="px-5 py-3 grid grid-cols-3 text-[13px] border-b border-slate-100 last:border-b-0">
                  <span className="text-slate-600 font-medium">{slab.range}</span>
                  <span className="text-center text-slate-600">{slab.rate}</span>
                  <span className="text-right font-semibold text-slate-800">{fmtFull(slab.tax)}</span>
                </div>
              ))}

              {/* Total */}
              <div className="px-5 py-3 grid grid-cols-3 bg-slate-50 border-t border-slate-200">
                <span className="text-[13px] font-bold text-slate-700">Total Liability</span>
                <span></span>
                <span className="text-right text-[14px] font-extrabold text-slate-800">{fmtFull(r.data.tax_payable)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}