// frontend/src/components/ProfileForm.tsx
import { useState } from 'react';
import { profileAPI } from '../api/client';
import { Save, CheckCircle2 } from 'lucide-react';

const FIELDS = [
  { key: 'annual_income', label: 'Annual Income (₹)', icon: '💰' },
  { key: 'hra_received', label: 'HRA Received (₹/yr)', icon: '🏠' },
  { key: 'rent_paid', label: 'Rent Paid (₹/yr)', icon: '🔑' },
  { key: 'home_loan_interest', label: 'Home Loan Interest (₹/yr)', icon: '🏦' },
  { key: 'ppf_investment', label: 'PPF Investment (₹/yr)', icon: '📈' },
  { key: 'elss_investment', label: 'ELSS Investment (₹/yr)', icon: '📊' },
  { key: 'life_insurance_premium', label: 'Life Insurance Premium (₹/yr)', icon: '🛡️' },
  { key: 'health_insurance_premium', label: 'Health Insurance Premium (₹/yr)', icon: '🏥' },
  { key: 'nps_contribution', label: 'NPS Contribution (₹/yr)', icon: '🏛️' },
  { key: 'education_loan_interest', label: 'Education Loan Interest (₹/yr)', icon: '🎓' },
  { key: 'donations', label: 'Donations 80G (₹/yr)', icon: '❤️' },
];

const EMPLOYMENT_TYPES = [
  { value: 'salaried', label: 'Salaried' },
  { value: 'self_employed', label: 'Self Employed' },
  { value: 'business', label: 'Business' },
];

export default function ProfileForm() {
  const [form, setForm] = useState<Record<string, any>>({
    employment_type: 'salaried', city_type: 'metro', age: 30
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    await profileAPI.save({ ...form, user_id: 1 });
    setSaved(true);
    setLoading(false);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Page header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Financial Profile</h2>
        <p className="text-sm text-slate-500 mt-1">Enter your financial details for accurate tax calculations</p>
      </div>

      {/* Employment Type Cards */}
      <div className="mb-8">
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Employment Type</label>
        <div className="grid grid-cols-3 gap-3">
          {EMPLOYMENT_TYPES.map(t => (
            <button key={t.value} onClick={() => setForm(f => ({ ...f, employment_type: t.value }))}
              className={`py-3.5 rounded-xl text-[13px] font-semibold transition-all border ${form.employment_type === t.value
                  ? 'bg-primary-600 border-primary-600 text-white shadow-md shadow-primary-600/20'
                  : 'bg-white border-surface-border text-slate-600 hover:border-primary-300 hover:text-primary-600'
                }`}>{t.label}</button>
          ))}
        </div>
      </div>

      {/* Number Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FIELDS.map(f => (
          <div key={f.key} className="bg-white border border-surface-border rounded-xl p-4 card-hover transition-all">
            <label className="flex items-center gap-1.5 text-[12px] text-slate-500 font-medium mb-2">
              <span>{f.icon}</span>
              <span>{f.label}</span>
            </label>
            <input type="number"
              value={form[f.key] || ''}
              onChange={e => setForm(p => ({ ...p, [f.key]: Number(e.target.value) }))}
              placeholder="0"
              className="w-full bg-transparent text-slate-800 text-lg font-bold focus:outline-none placeholder-slate-300 border-0"
            />
          </div>
        ))}
      </div>

      {/* City + Age row */}
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div className="bg-white border border-surface-border rounded-xl p-4">
          <label className="block text-[12px] text-slate-500 font-medium mb-2">🏙️ City Type</label>
          <select
            value={form.city_type}
            onChange={e => setForm(p => ({ ...p, city_type: e.target.value }))}
            className="w-full bg-transparent text-slate-800 text-sm font-semibold focus:outline-none border-0 cursor-pointer"
          >
            <option value="metro">Metro (Delhi, Mumbai, etc.)</option>
            <option value="non_metro">Non-Metro</option>
          </select>
        </div>
        <div className="bg-white border border-surface-border rounded-xl p-4">
          <label className="block text-[12px] text-slate-500 font-medium mb-2">🎂 Age</label>
          <input type="number"
            value={form.age || ''}
            onChange={e => setForm(p => ({ ...p, age: Number(e.target.value) }))}
            className="w-full bg-transparent text-slate-800 text-sm font-semibold focus:outline-none border-0"
          />
        </div>
      </div>

      {/* Save Button */}
      <button onClick={handleSave} disabled={loading}
        className={`mt-8 w-full flex items-center justify-center gap-2 font-bold py-4 rounded-xl transition-all text-[14px] border-0 shadow-md ${saved
            ? 'bg-green-500 text-white shadow-green-500/20'
            : 'bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white shadow-primary-600/20'
          }`}>
        {loading ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Saving...
          </div>
        ) : saved ? (
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            Saved Successfully!
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Save className="w-5 h-5" />
            Save Profile
          </div>
        )}
      </button>
    </div>
  );
}