import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Info, Scale, X } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';
import type { HealthPackage } from '../shared/types';

export default function HealthPackagesPage() {
  const { healthPackages } = useHospital();
  const [category, setCategory] = useState('All');
  const [selectedPkg, setSelectedPkg] = useState<HealthPackage | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const categories = useMemo(() => {
    const set = new Set(healthPackages.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, [healthPackages]);

  const filtered = useMemo(
    () => (category === 'All' ? healthPackages : healthPackages.filter((p) => p.category === category)),
    [healthPackages, category]
  );

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkg) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          enquiryType: 'Health Package',
          relatedItem: selectedPkg.name,
          message: form.message || `Requesting information about ${selectedPkg.name}`,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit enquiry.');
      setFeedback({ ok: true, msg: 'Package enquiry submitted for Sunand Hospital desk review.' });
      setForm({ name: '', phone: '', email: '', message: '' });
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : 'Submission error.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`Preventive Health Packages (${healthPackages.length}) | Sunand Hospital`}
        description="Compare preventive health checkup packages and request information from Sunand Hospital."
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Health Packages' }]} />

      <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9] mb-2">
            Sunand Hospital · Preventive Screening
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-3" style={{ textWrap: 'balance' }}>
            Preventive Health Checkup Packages
          </h1>
          <p className="text-sm sm:text-base text-[#4A627D] max-w-3xl">
            Package items and sample fees labelled Demo are illustrative templates configurable by Sunand Hospital management.
          </p>
        </div>

        {healthPackages.length >= 2 && (
          <Link
            to="/health-packages/compare"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg transition-colors self-start whitespace-nowrap"
          >
            <Scale className="w-4 h-4" aria-hidden="true" />
            Compare Packages Side-by-Side
          </Link>
        )}
      </div>

      {healthPackages.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-[#4A627D]">
          Preventive checkup packages will be listed here once confirmed by hospital management.
        </div>
      ) : (
        <>
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 p-1.5 bg-slate-200/70 rounded-xl mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  category === cat ? 'bg-white text-[#12365B] shadow-sm' : 'text-[#4A627D] hover:text-[#12365B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((pkg) => (
              <div key={pkg.id} className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#4A627D] mb-2">
                    {pkg.category} · {pkg.isDemo ? 'Demo Package' : 'Hospital Approved'}
                  </p>
                  <h2 className="text-lg font-bold text-[#12365B] mb-2">{pkg.name}</h2>
                  <p className="text-sm text-[#192C43]/85 leading-relaxed mb-4">{pkg.description}</p>
                  <div className="py-3 px-4 bg-[#F4F8FC] rounded-lg border border-slate-200 mb-4 flex items-baseline justify-between">
                    <span className="text-xs font-medium text-[#4A627D]">{pkg.isDemo ? 'Sample Tariff (Demo)' : 'Package Tariff'}</span>
                    <span className="text-xl font-bold text-[#12365B] tabular-nums">₹{pkg.demoPriceInr}</span>
                  </div>
                  <p className="text-xs text-[#4A627D] mb-3 leading-relaxed">
                    <strong className="text-[#12365B]">Suitability:</strong> {pkg.ageSuitability}
                    <br />
                    <strong className="text-[#12365B]">Duration:</strong> {pkg.durationEstimate} ·{' '}
                    {pkg.fastingRequired ? 'Fasting required' : 'Non-fasting'}
                  </p>

                  {pkg.preparationInstructions && (
                    <div className="p-3 bg-[#F4F8FC] rounded-lg border border-slate-200 text-xs text-[#4A627D] mb-4 flex items-start gap-2">
                      <Info className="w-3.5 h-3.5 text-[#2878B9] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{pkg.preparationInstructions}</span>
                    </div>
                  )}

                  <div className="border-t border-slate-100 pt-3 mb-5">
                    <p className="text-xs font-semibold text-[#12365B] mb-2">Included Screening Items ({pkg.includedTests.length}):</p>
                    <ul className="space-y-1.5 text-xs text-[#192C43]/85">
                      {pkg.includedTests.map((t) => (
                        <li key={t} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#16A6A1] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{t}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPkg(pkg);
                    setFeedback(null);
                  }}
                  className="w-full min-h-[44px] py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg transition-colors"
                >
                  Enquire About Package
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {selectedPkg && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 sm:p-6 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs text-[#4A627D]">Package Enquiry · Sunand Hospital</p>
                <h2 className="text-lg font-bold text-[#12365B]">{selectedPkg.name}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPkg(null)}
                aria-label="Close modal"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#4A627D] hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEnquirySubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Phone Number</label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Preferred Date or Question</label>
                <textarea
                  rows={3}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share preferred morning date or questions..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              {feedback && (
                <p className={`text-xs font-medium ${feedback.ok ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {feedback.msg}
                </p>
              )}
              <div className="pt-2 flex flex-col-reverse sm:flex-row justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPkg(null)}
                  className="min-h-[44px] px-4 py-2 text-xs font-semibold text-[#4A627D] border border-slate-200 rounded-lg"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Enquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function PackageComparePage() {
  const { healthPackages } = useHospital();
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    healthPackages.slice(0, 3).map((p) => p.id)
  );

  const activeIds =
    selectedIds.length > 0
      ? selectedIds.filter((id) => healthPackages.some((p) => p.id === id))
      : healthPackages.slice(0, 3).map((p) => p.id);

  const selectedPackages = healthPackages.filter((p) => activeIds.includes(p.id));

  const togglePackage = (id: string) => {
    const exists = activeIds.includes(id);
    if (exists) {
      if (activeIds.length <= 2) return;
      setSelectedIds(activeIds.filter((x) => x !== id));
    } else if (activeIds.length >= 4) {
      setSelectedIds([...activeIds.slice(1), id]);
    } else {
      setSelectedIds([...activeIds, id]);
    }
  };

  const allTestNames = useMemo(() => {
    const set = new Set<string>();
    selectedPackages.forEach((p) => p.includedTests.forEach((t) => set.add(t)));
    return Array.from(set);
  }, [selectedPackages]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title="Compare Health Packages | Sunand Hospital"
        description="Interactive side-by-side comparison of preventive health checkup packages at Sunand Hospital."
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs
        items={[
          { label: 'Health Packages', to: '/health-packages' },
          { label: 'Compare Packages' },
        ]}
      />

      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9] mb-2">
            Side-by-Side Comparison · Sunand Hospital
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-2" style={{ textWrap: 'balance' }}>
            Compare Health Packages
          </h1>
          <p className="text-sm text-[#4A627D]">
            Select between 2 and 4 packages below to compare inclusions, duration, and fasting guidance.
          </p>
        </div>
        <Link to="/health-packages" className="text-xs font-semibold text-[#2878B9] inline-flex items-center gap-1">
          View All Packages <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200 mb-8">
        <p className="text-xs font-bold text-[#12365B] mb-3">
          Choose Packages to Compare ({selectedPackages.length}/4 active):
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {healthPackages.map((p) => {
            const isSelected = activeIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePackage(p.id)}
                className={`p-3 rounded-lg border text-left text-xs transition-colors ${
                  isSelected
                    ? 'bg-[#12365B] text-white border-[#12365B]'
                    : 'bg-[#F4F8FC] text-[#192C43] border-slate-200 hover:border-[#2878B9]'
                }`}
              >
                <p className="font-bold truncate">{p.name}</p>
                <p className={`tabular-nums mt-0.5 ${isSelected ? 'text-slate-200' : 'text-[#4A627D]'}`}>
                  ₹{p.demoPriceInr} {p.isDemo ? '(Demo)' : ''}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {selectedPackages.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F4F8FC] border-b border-slate-200">
              <tr>
                <th className="sticky left-0 z-10 bg-[#F4F8FC] p-3.5 sm:p-4 text-[#4A627D] font-semibold min-w-[160px] sm:min-w-[200px] border-r border-slate-200/70">
                  Comparison Criteria
                </th>
                {selectedPackages.map((p) => (
                  <th key={p.id} className="p-3.5 sm:p-4 min-w-[180px] sm:min-w-[200px]">
                    <p className="text-[11px] font-medium text-[#2878B9]">{p.category}</p>
                    <p className="text-sm font-bold text-[#12365B]">{p.name}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="sticky left-0 z-10 bg-white p-3.5 sm:p-4 font-semibold text-[#12365B] border-r border-slate-100">
                  Tariff
                </td>
                {selectedPackages.map((p) => (
                  <td key={p.id} className="p-3.5 sm:p-4 text-base font-bold text-[#12365B] tabular-nums">
                    ₹{p.demoPriceInr}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white p-3.5 sm:p-4 font-semibold text-[#12365B] border-r border-slate-100">
                  Age / Profile Suitability
                </td>
                {selectedPackages.map((p) => (
                  <td key={p.id} className="p-3.5 sm:p-4 text-[#192C43]/85">
                    {p.ageSuitability}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white p-3.5 sm:p-4 font-semibold text-[#12365B] border-r border-slate-100">
                  Fasting Requirement
                </td>
                {selectedPackages.map((p) => (
                  <td key={p.id} className="p-3.5 sm:p-4 text-[#192C43]/85">
                    {p.fastingRequired ? 'Yes (8–12 hours)' : 'Not required'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="sticky left-0 z-10 bg-white p-3.5 sm:p-4 font-semibold text-[#12365B] border-r border-slate-100">
                  Estimated Duration
                </td>
                {selectedPackages.map((p) => (
                  <td key={p.id} className="p-3.5 sm:p-4 text-[#192C43]/85">
                    {p.durationEstimate}
                  </td>
                ))}
              </tr>
              <tr className="bg-[#F4F8FC]">
                <td colSpan={selectedPackages.length + 1} className="px-4 py-2.5 font-bold text-[#12365B]">
                  Included Tests Breakdown
                </td>
              </tr>
              {allTestNames.map((testName) => (
                <tr key={testName}>
                  <td className="sticky left-0 z-10 bg-white p-3.5 text-[#12365B] border-r border-slate-100">{testName}</td>
                  {selectedPackages.map((p) => (
                    <td key={p.id} className="p-3.5">
                      {p.includedTests.includes(testName) ? (
                        <Check className="w-4 h-4 text-[#16A6A1]" aria-label="Included" />
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
