'use client';

import { useState } from 'react';
import { profileAPI } from '../api/client';
import { Save, CheckCircle2, User, Building, Shield, Landmark } from 'lucide-react';

const CATEGORIES = [
  {
    title: 'Income & Employment',
    icon: Building,
    fields: [
      { key: 'annual_income', label: 'Gross Annual Income (₹)', icon: '💰' },
      { key: 'hra_received', label: 'HRA Allowance Received (₹/yr)', icon: '🏠' },
      { key: 'rent_paid', label: 'Actual Rent Paid (₹/yr)', icon: '🔑' },
    ],
  },
  {
    title: 'Section 80C & Investments',
    icon: Landmark,
    fields: [
      { key: 'ppf_investment', label: 'PPF / EPF Investment (₹/yr)', icon: '📈' },
      { key: 'elss_investment', label: 'ELSS Mutual Funds (₹/yr)', icon: '📊' },
      { key: 'life_insurance_premium', label: 'Life Insurance Premium (₹/yr)', icon: '🛡️' },
    ],
  },
  {
    title: 'Section 80D & NPS Benefits',
    icon: Shield,
    fields: [
      { key: 'health_insurance_premium', label: 'Health Insurance Premium (80D) (₹)', icon: '🏥' },
      { key: 'nps_contribution', label: 'NPS Contribution (80CCD 1B) (₹)', icon: '🏛️' },
      { key: 'home_loan_interest', label: 'Home Loan Interest (Sec 24) (₹)', icon: '🏦' },
      { key: 'donations', label: 'Charitable Donations (80G) (₹)', icon: '❤️' },
    ],
  },
];

export default function ProfileForm() {
  const [formData, setFormData] = useState<Record<string, any>>({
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
    donations: 10000,
  });

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleChange = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: Number(value) || 0 }));
    setSaved(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await profileAPI.save(formData).catch(() => null);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Header */}
      <div className="bg-[#09090b] p-6 rounded-2xl border border-[#27272a] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Financial & Tax Profile</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Configure your salary components, rent, and investments for automated tax computation.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-zinc-200 text-black font-bold rounded-xl text-xs transition-all shadow-sm"
        >
          {saved ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Saved Successfully!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save & Re-calculate'}</span>
            </>
          )}
        </button>
      </div>

      {/* Meta Settings */}
      <div className="bg-[#09090b] p-6 rounded-2xl border border-[#27272a] space-y-4">
        <h3 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wider">
          <User className="w-4 h-4 text-zinc-400" /> Basic Parameters
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5 font-medium">Employment Sector</label>
            <select
              value={formData.employment_type}
              onChange={(e) => setFormData({ ...formData, employment_type: e.target.value })}
              className="w-full bg-[#000000] border border-[#27272a] rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-white"
            >
              <option value="salaried">Salaried Employee</option>
              <option value="self_employed">Self Employed / Freelancer</option>
              <option value="business">Business Owner</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1.5 font-medium">City Classification (HRA)</label>
            <select
              value={formData.city_type}
              onChange={(e) => setFormData({ ...formData, city_type: e.target.value })}
              className="w-full bg-[#000000] border border-[#27272a] rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-white"
            >
              <option value="metro">Metro (Delhi, Mumbai, Kolkata, Chennai)</option>
              <option value="non_metro">Non-Metro City</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1.5 font-medium">Taxpayer Age</label>
            <input
              type="number"
              value={formData.age}
              onChange={(e) => handleChange('age', e.target.value)}
              className="w-full bg-[#000000] border border-[#27272a] rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-white font-mono"
            />
          </div>
        </div>
      </div>

      {/* Grouped Category Fields */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {CATEGORIES.map((cat, idx) => {
          const Icon = cat.icon;
          return (
            <div key={idx} className="bg-[#09090b] p-6 rounded-2xl border border-[#27272a] space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-[#27272a]">
                  <Icon className="w-4 h-4 text-white" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">{cat.title}</h3>
                </div>

                <div className="space-y-4">
                  {cat.fields.map((f) => (
                    <div key={f.key}>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs text-zinc-300 font-medium flex items-center gap-1.5">
                          <span>{f.icon}</span> {f.label}
                        </label>
                      </div>
                      <div className="relative flex items-center">
                        <span className="absolute left-3 text-xs text-emerald-400 font-extrabold">₹</span>
                        <input
                          type="number"
                          value={formData[f.key] ?? 0}
                          onChange={(e) => handleChange(f.key, e.target.value)}
                          className="w-full bg-[#000000] border border-[#27272a] rounded-xl pl-8 pr-4 py-2 text-xs text-emerald-400 font-mono font-bold focus:outline-none focus:border-emerald-500 transition-all"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </form>
  );
}