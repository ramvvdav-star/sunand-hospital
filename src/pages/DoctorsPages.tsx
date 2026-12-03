import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Globe, Search } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { HospitalImage } from '../components/Media';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';

export function DoctorDirectoryPage() {
  const { doctors, departments } = useHospital();
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');

  const languages = useMemo(() => {
    const set = new Set<string>();
    doctors.forEach((d) => d.languages.forEach((l) => set.add(l)));
    return ['all', ...Array.from(set)];
  }, [doctors]);

  const filtered = useMemo(() => {
    return doctors.filter((doc) => {
      const q = search.trim().toLowerCase();
      const matchText =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.speciality.toLowerCase().includes(q) ||
        doc.departmentName.toLowerCase().includes(q) ||
        (doc.areasOfInterest || []).some((a) => a.toLowerCase().includes(q));
      const matchDept = departmentId === 'all' || doc.departmentId === departmentId;
      const matchAvail = availability === 'all' || doc.availabilityStatus === availability;
      const matchLang = languageFilter === 'all' || doc.languages.includes(languageFilter);
      return matchText && matchDept && matchAvail && matchLang;
    });
  }, [doctors, search, departmentId, availability, languageFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`Our Doctors (${doctors.length}) | Sunand Hospital`}
        description="Search and filter Sunand Hospital doctor profiles by department, language, or consultation timings. Demonstration profiles are clearly labelled until verified doctors are published."
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Our Doctors' }]} />

      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9] mb-2">
          Sunand Hospital · Doctor Directory
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-3" style={{ textWrap: 'balance' }}>
          Our Doctors
        </h1>
        <p className="text-sm sm:text-base text-[#4A627D] max-w-3xl">
          Profiles marked Demo Profile are illustrative placeholders displayed solely in demonstration mode to preview search, scheduling, and booking. Sunand Hospital management publishes verified medical professionals through the Super Admin Console.
        </p>
      </div>

      <div className="bg-white p-5 rounded-xl border border-slate-200 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#4A627D] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, speciality, interest..."
            aria-label="Search doctors"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F4F8FC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2878B9]"
          />
        </div>

        <select
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          aria-label="Filter by department"
          className="px-3.5 py-2.5 text-sm bg-[#F4F8FC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2878B9]"
        >
          <option value="all">All Specialities ({departments.length})</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          aria-label="Filter by availability"
          className="px-3.5 py-2.5 text-sm bg-[#F4F8FC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2878B9]"
        >
          <option value="all">All Availability States</option>
          <option value="Available">Available</option>
          <option value="Limited Slots">Limited Slots</option>
          <option value="On Leave">On Leave</option>
        </select>

        <select
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          aria-label="Filter by language"
          className="px-3.5 py-2.5 text-sm bg-[#F4F8FC] border border-slate-200 rounded-lg focus:outline-none focus:border-[#2878B9]"
        >
          {languages.map((lang) => (
            <option key={lang} value={lang}>
              {lang === 'all' ? 'All Languages' : `Speaks ${lang}`}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <p className="text-sm font-semibold text-[#12365B] mb-1">No matching doctor profiles found</p>
          <p className="text-xs text-[#4A627D] mb-4">
            {doctors.length === 0
              ? 'Verified doctor profiles will appear here once published by hospital management.'
              : 'Adjust your search filters to view available profiles.'}
          </p>
          {doctors.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDepartmentId('all');
                setAvailability('all');
                setLanguageFilter('all');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] rounded-lg"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="p-5 flex items-start gap-4">
                  <HospitalImage
                    src={doc.imageUrl}
                    alt={doc.name}
                    className="w-20 h-20 rounded-xl object-cover object-top shrink-0 border border-slate-200"
                  />
                  <div className="min-w-0">
                    <p className="text-xs text-[#4A627D] mb-1">
                      {doc.departmentName} · {doc.isDemo ? 'Demo Profile' : 'Hospital Doctor'}
                    </p>
                    <h2 className="text-base font-bold text-[#12365B]">{doc.name}</h2>
                    <p className="text-xs font-medium text-[#2878B9] mt-0.5">{doc.speciality}</p>
                    <p className="text-xs text-[#4A627D] mt-1 tabular-nums">
                      {doc.experienceYears} yrs exp · {doc.availabilityStatus}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-4 space-y-2 text-xs text-[#192C43]/85 border-t border-slate-100 pt-3">
                  <p>{doc.qualification}</p>
                  <p className="flex items-center gap-1.5 text-[#4A627D]">
                    <Clock className="w-3.5 h-3.5 text-[#2878B9]" aria-hidden="true" />
                    <span>{doc.timings}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-[#4A627D]">
                    <Globe className="w-3.5 h-3.5 text-[#2878B9]" aria-hidden="true" />
                    <span>{doc.languages.join(', ')}</span>
                  </p>
                </div>
              </div>
              <div className="px-5 py-3 bg-[#F4F8FC] border-t border-slate-200 flex items-center justify-between gap-2">
                <Link
                  to={`/doctors/${doc.slug}`}
                  className="inline-flex items-center min-h-[40px] text-xs font-semibold text-[#12365B] hover:text-[#2878B9]"
                >
                  View Profile
                </Link>
                <Link
                  to={`/book-appointment?departmentId=${doc.departmentId}&doctorId=${doc.id}`}
                  className="inline-flex items-center min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg transition-colors whitespace-nowrap"
                >
                  Book Appointment
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function DoctorProfilePage() {
  const { slug } = useParams();
  const { doctors, departments, settings } = useHospital();
  const doc = doctors.find((d) => d.slug === slug);

  if (!doc) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#12365B] mb-2">Doctor profile not found</h1>
        <Link to="/doctors" className="text-sm font-semibold text-[#2878B9]">
          ← Return to Doctor Directory
        </Link>
      </div>
    );
  }

  const dept = departments.find((d) => d.id === doc.departmentId);
  const cleanPhoneHref = settings?.phone?.replace(/[^\d+]/g, '');
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Physician',
    name: doc.name,
    medicalSpecialty: doc.speciality,
    worksFor: {
      '@type': 'Hospital',
      name: settings?.hospitalName || 'Sunand Hospital',
    },
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`${doc.name} | ${doc.departmentName} — Sunand Hospital`}
        description={`${doc.speciality} profile (${doc.qualification}) at Sunand Hospital.`}
        schema={schema}
      />

      <Breadcrumbs items={[{ label: 'Our Doctors', to: '/doctors' }, { label: doc.name }]} />

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-8">
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4">
            <div className="aspect-square rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <HospitalImage src={doc.imageUrl} alt={doc.name} className="w-full h-full object-cover object-top" />
            </div>
          </div>
          <div className="md:col-span-8 space-y-3">
            <p className="text-xs font-semibold text-[#2878B9]">
              {doc.isDemo ? 'Illustrative Demonstration Profile' : 'Hospital Specialist'} · {doc.departmentName}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#12365B]">{doc.name}</h1>
            <p className="text-sm font-medium text-[#192C43]">{doc.qualification}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-[#4A627D]">
              <p>
                <strong className="text-[#12365B]">Specialisation:</strong> {doc.speciality}
              </p>
              <p className="tabular-nums">
                <strong className="text-[#12365B]">Experience:</strong> {doc.experienceYears} years
              </p>
              <p>
                <strong className="text-[#12365B]">Consultation Timings:</strong> {doc.timings}
              </p>
              <p>
                <strong className="text-[#12365B]">Languages:</strong> {doc.languages.join(', ')}
              </p>
              <p>
                <strong className="text-[#12365B]">Status:</strong> {doc.availabilityStatus}
              </p>
              <p className="tabular-nums">
                <strong className="text-[#12365B]">{doc.isDemo ? 'Sample Fee (Demo):' : 'Consultation Fee:'}</strong> ₹
                {doc.consultationFeeDemo}
              </p>
            </div>
            <div className="pt-4 flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3">
              <Link
                to={`/book-appointment?departmentId=${doc.departmentId}&doctorId=${doc.id}`}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg"
              >
                <Calendar className="w-4 h-4" />
                Book Appointment
              </Link>
              {dept && (
                <Link
                  to={`/departments/${dept.slug}`}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 text-xs font-semibold text-[#12365B] border border-slate-200 rounded-lg hover:bg-[#F4F8FC]"
                >
                  View {dept.name} Guide
                </Link>
              )}
              {settings?.detailsConfirmed && cleanPhoneHref && (
                <a
                  href={`tel:${cleanPhoneHref}`}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 text-xs font-semibold text-[#2878B9] border border-slate-200 rounded-lg hover:bg-[#F4F8FC] tabular-nums"
                >
                  Call Desk: {settings.phone}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-8">
        <div className="md:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-[#12365B]">Profile Summary</h2>
          <p className="text-sm text-[#192C43]/85 leading-relaxed">{doc.bio}</p>
          {doc.consultationApproach && (
            <div className="pt-3 border-t border-slate-100">
              <h3 className="text-sm font-bold text-[#12365B] mb-1.5">Consultation Approach</h3>
              <p className="text-sm text-[#4A627D] leading-relaxed">{doc.consultationApproach}</p>
            </div>
          )}
        </div>

        <div className="md:col-span-5 bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-[#12365B]">Areas of Focus</h2>
          {doc.areasOfInterest && doc.areasOfInterest.length > 0 ? (
            <ul className="space-y-2.5 text-sm text-[#192C43]/85">
              {doc.areasOfInterest.map((area) => (
                <li key={area} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{area}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#4A627D]">General outpatient consultation and follow-up review.</p>
          )}
        </div>
      </div>

      {doc.isDemo && (
        <div className="bg-[#F4F8FC] rounded-xl border border-slate-200 p-5 text-xs text-[#4A627D] leading-relaxed">
          <strong>Demonstration Notice:</strong> This doctor entry is a demonstration placeholder for scheduling preview. Sunand Hospital never publishes fictional clinicians as real medical professionals.
        </div>
      )}
    </div>
  );
}
