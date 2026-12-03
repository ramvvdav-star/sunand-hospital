import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Search, Stethoscope } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { HospitalImage, PageSkeleton } from '../components/Media';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';
import { IMG_CLINICAL, IMG_MATERNITY, IMG_RECEPTION } from '../shared/mediaUrls';
import type { TreatmentCategory } from '../shared/types';

const TREATMENT_CATEGORIES: ('All' | TreatmentCategory)[] = [
  'All',
  'General Medicine',
  'Gynaecology & Obstetrics',
  'Paediatrics',
  'Orthopaedics',
  'Cardiology',
  'Dermatology',
  'ENT',
  'General Surgery',
  'Physiotherapy',
  'Emergency Medicine',
];

export default function TreatmentsPage() {
  const { treatments, departments, settings, loading } = useHospital();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = (searchParams.get('category') as 'All' | TreatmentCategory) || 'All';

  const [category, setCategory] = useState<'All' | TreatmentCategory>(
    TREATMENT_CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [query, setQuery] = useState('');

  useEffect(() => {
    const paramCat = searchParams.get('category') as 'All' | TreatmentCategory | null;
    if (paramCat && TREATMENT_CATEGORIES.includes(paramCat)) {
      setCategory(paramCat);
    } else if (!paramCat) {
      setCategory('All');
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return treatments.filter((item) => {
      const catOk = category === 'All' || item.category === category;
      const queryOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.departmentName.toLowerCase().includes(q) ||
        item.indications.some((ind) => ind.toLowerCase().includes(q));
      return catOk && queryOk;
    });
  }, [treatments, category, query]);

  if (loading) return <PageSkeleton />;

  const selectCategory = (cat: 'All' | TreatmentCategory) => {
    setCategory(cat);
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  const cleanPhoneHref = settings?.phone?.replace(/[^\d+]/g, '');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title="Medical Services & Treatments | Sunand Hospital"
        description="Explore hospital-approved and configurable medical services across General Medicine, Gynaecology & Obstetrics, Paediatrics, Orthopaedics, Cardiology, Dermatology, ENT, General Surgery, Physiotherapy, and Emergency Medicine at Sunand Hospital."
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Medical Services' }]} />

      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9] mb-2">
              Sunand Hospital · Configurable Clinical Services
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-4" style={{ textWrap: 'balance' }}>
              Medical Services &amp; Care Pathways
            </h1>
            <p className="text-sm sm:text-base text-[#4A627D] leading-relaxed mb-6">
              Explore structured medical service descriptions managed in the Sunand Hospital Console. Services marked as pending confirmation remain clearly labelled until approved by hospital leadership.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3">
              <Link
                to="/book-appointment"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg transition-colors"
              >
                Book Appointment
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              {settings?.detailsConfirmed && cleanPhoneHref ? (
                <a
                  href={`tel:${cleanPhoneHref}`}
                  className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] text-xs font-semibold text-[#12365B] bg-[#F4F8FC] hover:bg-slate-200/70 border border-slate-200 rounded-lg tabular-nums transition-colors"
                >
                  Confirm Availability: {settings.phone}
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] text-xs font-semibold text-[#12365B] bg-[#F4F8FC] hover:bg-slate-200/70 border border-slate-200 rounded-lg transition-colors"
                >
                  Enquire About Services
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-0.5 bg-slate-200 min-h-[220px] sm:min-h-[240px]">
            <HospitalImage
              src={IMG_MATERNITY}
              alt="Women's and paediatric recovery care suite at Sunand Hospital"
              className="w-full h-full object-cover"
            />
            <HospitalImage
              src={IMG_CLINICAL}
              alt="Outpatient consultation suite at Sunand Hospital"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div
          className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1 sm:pb-0"
          role="tablist"
          aria-label="Service categories"
        >
          {TREATMENT_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectCategory(cat)}
                className={`shrink-0 whitespace-nowrap min-h-[42px] px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                  active
                    ? 'bg-[#12365B] text-white border-[#12365B]'
                    : 'bg-white text-[#192C43] border-slate-200 hover:bg-[#F4F8FC]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#4A627D] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter services or symptoms..."
            aria-label="Filter medical services"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#2878B9]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
          <p className="text-base font-semibold text-[#12365B]">No matching services found</p>
          <p className="text-xs text-[#4A627D]">
            Reset the speciality filter or search term to inspect all configured care pathways.
          </p>
          <button
            type="button"
            onClick={() => {
              selectCategory('All');
              setQuery('');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] rounded-lg"
          >
            Show All Services
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
          {filtered.map((item) => {
            const linkedDept = departments.find((d) => d.slug === item.departmentSlug);
            return (
              <article
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between hover:border-[#2878B9]/55 transition-colors"
              >
                <div>
                  <p className="text-xs font-semibold text-[#2878B9] mb-2">
                    {item.category} · {item.hospitalApproved ? 'Hospital Approved' : 'Pending Approval'}
                  </p>
                  <h2 className="text-lg font-bold text-[#12365B] mb-2">{item.name}</h2>
                  <p className="text-sm text-[#192C43]/85 leading-relaxed mb-4">{item.shortDescription}</p>
                  <p className="text-xs text-[#4A627D] leading-relaxed mb-4">{item.details}</p>

                  {item.indications.length > 0 && (
                    <div className="mb-5 pt-3 border-t border-slate-100">
                      <p className="text-[11px] font-bold text-[#12365B] mb-2">Common Indications</p>
                      <ul className="space-y-1.5 text-xs text-[#4A627D]">
                        {item.indications.map((ind) => (
                          <li key={ind} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#16A6A1] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{ind}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <Link
                    to={`/departments/${item.departmentSlug}`}
                    className="text-xs font-semibold text-[#4A627D] hover:text-[#12365B] inline-flex items-center gap-1"
                  >
                    <Stethoscope className="w-3.5 h-3.5 text-[#2878B9]" aria-hidden="true" />
                    {item.departmentName}
                  </Link>
                  <Link
                    to={
                      linkedDept
                        ? `/book-appointment?departmentId=${encodeURIComponent(linkedDept.id)}`
                        : '/book-appointment'
                    }
                    className="text-xs font-semibold text-[#2878B9] hover:text-[#12365B] whitespace-nowrap"
                  >
                    Book Slot →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-4 aspect-[16/10] rounded-lg overflow-hidden border border-slate-200">
          <HospitalImage
            src={IMG_RECEPTION}
            alt="Sunand Hospital reception and patient assistance lounge"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-8 space-y-3">
          <p className="text-xs font-semibold text-[#16A6A1]">Transparent Clinical Guidance</p>
          <h2 className="text-xl font-bold text-[#12365B]">Need Guidance Selecting a Consultation?</h2>
          <p className="text-sm text-[#4A627D] leading-relaxed">
            Service entries displayed here can be approved, modified, or expanded from the Sunand Hospital Super Admin Console. Actual treatment plans are determined in person after medical examination.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/book-appointment"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg"
            >
              Request Outpatient Visit
            </Link>
            <Link
              to="/departments"
              className="px-4 py-2 text-xs font-semibold text-[#12365B] border border-slate-200 rounded-lg hover:bg-[#F4F8FC]"
            >
              View Specialities Directory
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
