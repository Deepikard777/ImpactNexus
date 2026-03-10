// frontend/src/components/ProfileForm.tsx
import { useState } from 'react';
import { profileAPI } from '../api/client';

const FIELDS = [
  { key: 'annual_income',           label: 'Annual Income (₹)',                  icon: '💰' },
  { key: 'hra_received',             label: 'HRA Received (₹/yr)',                icon: '🏠' },
  { key: 'rent_paid',               label: 'Rent Paid (₹/yr)',                   icon: '🔑' },
  { key: 'home_loan_interest',       label: 'Home Loan Interest (₹/yr)',          icon: '🏦' },
  { key: 'ppf_investment',           label: 'PPF Investment (₹/yr)',               icon: '📈' },
  { key: 'elss_investment',          label: 'ELSS Investment (₹/yr)',              icon: '📊' },
  { key: 'life_insurance_premium',   label: 'Life Insurance Premium (₹/yr)',      icon: '🛡️' },
  { key: 'health_insurance_premium', label: 'Health Insurance Premium (₹/yr)',    icon: '🏥' },
  { key: 'nps_contribution',         label: 'NPS Contribution (₹/yr)',            icon: '🏛️' },
  { key: 'education_loan_interest',   label: 'Education Loan Interest (₹/yr)',     icon: '🎓' },
  { key: 'donations',               label: 'Donations 80G (₹/yr)',               icon: '❤️' },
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
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Financial Profile</h2>

      {/* Employment Type */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        {['salaried','self_employed','business'].map(t => (
          <button key={t} onClick={() => setForm(f => ({...f, employment_type: t}))}
            className={`py-3 rounded-xl border text-sm font-medium capitalize transition-all ${
              form.employment_type === t
                ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400'
                : 'border-gray-800 text-gray-400 hover:border-gray-700'
            }`}>{t.replace('_',' ')}</button>
        ))}
      </div>

      {/* Number Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FIELDS.map(f => (
          <div key={f.key} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <label className="block text-xs text-gray-500 mb-2">{f.icon} {f.label}</label>
            <input type="number"
              value={form[f.key] || ''}
              onChange={e => setForm(p => ({...p, [f.key]: Number(e.target.value)}))}
              placeholder="0"
              className="w-full bg-transparent text-white text-lg font-semibold focus:outline-none placeholder-gray-700"
            />
          </div>
        ))}
      </div>

      <button onClick={handleSave} disabled={loading}
        className="mt-6 w-full bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-gray-950 font-bold py-4 rounded-xl transition-colors">
        {loading ? "Saving..." : saved ? "✅ Saved!" : "Save Profile"}
      </button>
    </div>
  );
}