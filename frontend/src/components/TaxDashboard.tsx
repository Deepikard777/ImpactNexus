import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PieChart, Pie, Cell, ResponsiveContainer, Legend
} from 'recharts';
import { simulationAPI, deductionAPI } from '../api/client';

const COLORS = ['#00e5ff', '#7c3aed', '#10b981', '#f59e0b', '#ef4444'];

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
        <div className="text-4xl mb-4 animate-spin">⚙️</div>
        <p className="text-gray-400">Calculating your tax profile...</p>
      </div>
    </div>
  );

  if (!simulation) return <div className="text-gray-500 text-center p-12">No data yet. Complete your profile first.</div>;

  const { old_regime: old, new_regime: nw, recommended_regime, savings } = simulation;

  const barData = [
    { name: 'Old Regime', tax: old.tax_payable, color: '#7c3aed' },
    { name: 'New Regime', tax: nw.tax_payable,  color: '#00e5ff' },
  ];

  const pieData = deductions.map((d: any) => ({
    name: d.section, value: d.claimed_amount
  })).filter((d: any) => d.value > 0);

  const fmt = (n: number) => `₹${(n/100000).toFixed(2)}L`;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Tax Dashboard</h2>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Gross Income',  value: fmt(old.gross_income),  icon: '💰', color: 'cyan' },
          { label: 'Total Deductions',value: fmt(old.total_deductions), icon: '📉', color: 'green' },
          { label: 'Best Regime',    value: recommended_regime.toUpperCase(), icon: '🏆', color: 'amber' },
          { label: 'You Save',       value: fmt(savings), icon: '💎', color: 'violet' },
        ].map((k, i) => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="text-2xl mb-2">{k.icon}</div>
            <div className="text-xs text-gray-500 mb-1">{k.label}</div>
            <div className="text-xl font-bold text-white">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Regime Comparison Bar Chart */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-6">Tax Regime Comparison</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={barData} barSize={60}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2a42" />
            <XAxis dataKey="name" stroke="#64748b" />
            <YAxis stroke="#64748b" tickFormatter={v => `₹${v/100000}L`} />
            <Tooltip
              formatter={(v: any) => [`₹${(v/100000).toFixed(2)}L`, "Tax Payable"]}
              contentStyle={{ background: '#10141f', border: '1px solid #1e2a42', borderRadius: '8px' }}
            />
            <Bar dataKey="tax" radius={[6,6,0,0]}>
              {barData.map((d, i) => <Cell key={i} fill={d.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Deductions + Pie Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Deductions Pie */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Deductions Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value">
                {pieData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend />
              <Tooltip formatter={(v: any) => fmt(v)} contentStyle={{ background: '#10141f', border: '1px solid #1e2a42', borderRadius: '8px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Deduction Detail List */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Deduction Details</h3>
          <div className="space-y-3">
            {deductions.map((d: any, i: number) => (
              <div key={i} className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-white">{d.section}</span>
                  <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                    d.status === 'claimed' ? 'bg-green-500/10 text-green-400' :
                    d.status === 'partial' ? 'bg-amber-500/10 text-amber-400' :
                    'bg-red-500/10 text-red-400'
                  }`}>{d.status}</span>
                </div>
                <span className="text-sm font-semibold text-cyan-400">{fmt(d.claimed_amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Regime Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          { label: 'Old Regime', data: old, best: recommended_regime === 'old', color: 'violet' },
          { label: 'New Regime', data: nw,  best: recommended_regime === 'new', color: 'cyan' },
        ].map((r, i) => (
          <div key={i} className={`bg-gray-900 rounded-xl p-6 border-2 ${r.best ? 'border-cyan-500' : 'border-gray-800'}`}>
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-semibold">{r.label}</h3>
              {r.best && <span className="bg-cyan-500/10 text-cyan-400 text-xs px-3 py-1 rounded-full border border-cyan-500/30">✅ Recommended</span>}
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-400">Taxable Income</span><span>{fmt(r.data.taxable_income)}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Tax Payable</span><span className="font-bold text-white">{fmt(r.data.tax_payable)}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Effective Rate</span><span>{r.data.effective_rate}%</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}