import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info, Search } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { HospitalImage } from '../components/Media';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';

export function FacilitiesListPage() {
  const { facilities } = useHospital();
  const [query, setQuery] = useState('');

  const filtered = facilities.filter((f) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      f.name.toLowerCase().includes(q) ||
      f.summary.toLowerCase().includes(q) ||
      f.highlights.some((h) => h.toLowerCase().includes(q))
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`Hospital Facilities (${facilities.length}) | Sunand Hospital`}
        description="Explore hospital facility spaces at Sunand Hospital. Only facilities confirmed by hospital management are published on the live launch website."
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Hospital Facilities' }]} />

      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9] mb-2">
            Sunand Hospital · Patient Environment &amp; Infrastructure
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-3" style={{ textWrap: 'balance' }}>
            Hospital Facilities
          </h1>
          <p className="text-sm sm:text-base text-[#4A627D] max-w-3xl">
            Each facility zone shows whether it has been confirmed by Sunand Hospital management or remains a configurable template in demonstration mode.
          </p>
        </div>

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#4A627D] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter facilities..."
            aria-label="Filter facilities"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#2878B9]"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-[#4A627D]">
          {facilities.length === 0
            ? 'Confirmed hospital facilities will be listed here once published by management.'
            : 'No facilities match your filter.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((fac) => (
            <Link
              key={fac.id}
              to={`/facilities/${fac.slug}`}
              className="group bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-[#2878B9]/60 transition-colors"
            >
              <div>
                <div className="aspect-video bg-slate-100 overflow-hidden">
                  <HospitalImage src={fac.imageUrl} alt={fac.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#4A627D] mb-1">
                    {fac.confirmedByManagement ? 'Confirmed by Management' : 'Configurable Facility · Pending Confirmation'}
                  </p>
                  <h2 className="text-lg font-bold text-[#12365B] group-hover:text-[#2878B9] mb-2">{fac.name}</h2>
                  <p className="text-sm text-[#192C43]/80 leading-relaxed mb-3">{fac.summary}</p>
                </div>
              </div>
              <div className="px-5 pb-5 flex items-center justify-between text-xs font-semibold text-[#2878B9]">
                <span>View facility overview</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function FacilityDetailPage() {
  const { slug } = useParams();
  const { facilities, departments, doctors, settings } = useHospital();
  const fac = facilities.find((f) => f.slug === slug);

  if (!fac) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#12365B] mb-2">Facility page not found</h1>
        <Link to="/facilities" className="text-sm font-semibold text-[#2878B9]">
          ← Back to Facilities
        </Link>
      </div>
    );
  }

  const relatedDepts = departments.filter((d) => (fac.relatedDepartmentSlugs || []).includes(d.slug));
  const relatedDeptIds = new Set(relatedDepts.map((d) => d.id));
  const relatedDoctors = doctors.filter((doc) => relatedDeptIds.has(doc.departmentId)).slice(0, 3);
  const cleanPhoneHref = settings?.phone?.replace(/[^\d+]/g, '');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`${fac.name} | Sunand Hospital`}
        description={fac.summary}
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Facilities', to: '/facilities' }, { label: fac.name }]} />

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-8">
        <div className="aspect-[16/9] max-h-[380px] bg-slate-100">
          <HospitalImage src={fac.imageUrl} alt={fac.name} className="w-full h-full object-cover" />
        </div>
        <div className="p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-semibold text-[#2878B9] mb-1">
              {fac.confirmedByManagement ? 'Confirmed by Management' : 'Pending Management Confirmation'} ·{' '}
              {fac.availabilityNote}
            </p>
            <h1 className="text-3xl font-bold text-[#12365B]" style={{ textWrap: 'balance' }}>
              {fac.name}
            </h1>
          </div>

          <p className="text-base text-[#192C43]/85 leading-relaxed">{fac.description}</p>

          {fac.serviceExplanation && (
            <div className="p-5 bg-[#F4F8FC] rounded-xl border border-slate-200">
              <h2 className="text-sm font-bold text-[#12365B] mb-1.5">Facility Overview &amp; Coordination</h2>
              <p className="text-sm text-[#192C43]/85 leading-relaxed">{fac.serviceExplanation}</p>
            </div>
          )}

          {fac.patientGuidance && (
            <div className="p-5 bg-white rounded-xl border border-slate-200 flex items-start gap-3">
              <Info className="w-4 h-4 text-[#2878B9] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-bold text-[#12365B] mb-1">Patient &amp; Visitor Guidance</h2>
                <p className="text-sm text-[#4A627D] leading-relaxed">{fac.patientGuidance}</p>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100">
            <h2 className="text-base font-bold text-[#12365B] mb-3">Key Environment Highlights</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#192C43]/85">
              {fac.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            {settings?.detailsConfirmed && cleanPhoneHref && (
              <a
                href={`tel:${cleanPhoneHref}`}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg tabular-nums"
              >
                Call Desk: {settings.phone}
              </a>
            )}
            <Link
              to="/book-appointment"
              className="px-5 py-2.5 text-xs font-semibold text-white bg-[#16A6A1] hover:bg-[#12365B] rounded-lg"
            >
              Book Consultation
            </Link>
            <Link
              to="/contact"
              className="px-5 py-2.5 text-xs font-semibold text-[#12365B] border border-slate-200 rounded-lg hover:bg-[#F4F8FC]"
            >
              Send Enquiry
            </Link>
          </div>
        </div>
      </div>

      {(relatedDepts.length > 0 || relatedDoctors.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {relatedDepts.length > 0 && (
            <div className="lg:col-span-6 bg-white p-6 rounded-xl border border-slate-200">
              <h2 className="text-base font-bold text-[#12365B] mb-4">Related Specialities</h2>
              <div className="space-y-3">
                {relatedDepts.map((d) => (
                  <Link
                    key={d.id}
                    to={`/departments/${d.slug}`}
                    className="block p-3.5 rounded-lg bg-[#F4F8FC] hover:bg-slate-100 border border-slate-200"
                  >
                    <p className="text-sm font-bold text-[#12365B]">{d.name}</p>
                    <p className="text-xs text-[#4A627D] truncate">{d.shortDescription}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {relatedDoctors.length > 0 && (
            <div className="lg:col-span-6 bg-white p-6 rounded-xl border border-slate-200">
              <h2 className="text-base font-bold text-[#12365B] mb-4">Specialists</h2>
              <div className="space-y-3">
                {relatedDoctors.map((doc) => (
                  <Link
                    key={doc.id}
                    to={`/doctors/${doc.slug}`}
                    className="flex items-center gap-3 p-3 rounded-lg bg-[#F4F8FC] hover:bg-slate-100 border border-slate-200"
                  >
                    <HospitalImage
                      src={doc.imageUrl}
                      alt={doc.name}
                      className="w-12 h-12 rounded-lg object-cover object-top shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#12365B] truncate">{doc.name}</p>
                      <p className="text-xs text-[#2878B9] truncate">
                        {doc.departmentName} · {doc.timings}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
