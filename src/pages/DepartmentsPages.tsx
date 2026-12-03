import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, FileText, Search, Stethoscope } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { HospitalImage } from '../components/Media';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';

export function DepartmentsListPage() {
  const { departments } = useHospital();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'proposed'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return departments.filter((d) => {
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.shortDescription.toLowerCase().includes(q) ||
        d.conditionsTreated.some((c) => c.toLowerCase().includes(q)) ||
        d.services.some((s) => s.toLowerCase().includes(q));
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'confirmed' && d.confirmedByManagement) ||
        (statusFilter === 'proposed' && !d.confirmedByManagement);
      return matchesQuery && matchesStatus;
    });
  }, [departments, query, statusFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`Our Specialities (${departments.length}) | Sunand Hospital`}
        description="Explore configurable clinical speciality categories at Sunand Hospital. Departments are advertised as active strictly once confirmed by hospital management."
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Our Specialities' }]} />

      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9] mb-2">
          Sunand Hospital · Configurable Clinical Specialities
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-3" style={{ textWrap: 'balance' }}>
          Our Specialities
        </h1>
        <p className="text-sm sm:text-base text-[#4A627D] max-w-3xl">
          Browse our {departments.length} structured department guides. Each speciality indicates whether it has been confirmed by Sunand Hospital management or remains a configurable category template.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#4A627D] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search speciality, service, or condition..."
            aria-label="Search specialities"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#2878B9]"
          />
        </div>

        <div className="flex overflow-x-auto no-scrollbar sm:inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-full sm:w-auto">
          {[
            { id: 'all', label: `All (${departments.length})` },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'proposed', label: 'Configurable Templates' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id as 'all' | 'confirmed' | 'proposed')}
              className={`shrink-0 min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                statusFilter === tab.id ? 'bg-white text-[#12365B] shadow-sm' : 'text-[#4A627D] hover:text-[#12365B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <p className="text-sm font-semibold text-[#12365B] mb-1">No matching specialities found</p>
          <p className="text-xs text-[#4A627D] mb-4">Try clearing your search or status filter.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('all');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((dept) => (
            <Link
              key={dept.id}
              to={`/departments/${dept.slug}`}
              className="group bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-[#2878B9]/60 transition-colors"
            >
              <div>
                <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                  <HospitalImage src={dept.imageUrl} alt={dept.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#4A627D] mb-1">
                    {dept.confirmedByManagement ? 'Confirmed by Management' : 'Proposed Speciality · Configurable'} ·{' '}
                    {dept.demoPhoneExt}
                  </p>
                  <h2 className="text-lg font-bold text-[#12365B] group-hover:text-[#2878B9] mb-2">
                    {dept.name}
                  </h2>
                  <p className="text-sm text-[#192C43]/80 leading-relaxed">{dept.shortDescription}</p>
                </div>
              </div>
              <div className="px-5 pb-5 pt-2 flex items-center justify-between text-xs font-semibold text-[#2878B9]">
                <span>View clinical guide &amp; doctors</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function DepartmentDetailPage() {
  const { slug } = useParams();
  const { departments, doctors, treatments, articles, settings } = useHospital();
  const dept = departments.find((d) => d.slug === slug);

  if (!dept) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#12365B] mb-2">Speciality not found</h1>
        <Link to="/departments" className="text-sm font-semibold text-[#2878B9]">
          ← Return to Our Specialities
        </Link>
      </div>
    );
  }

  const deptDoctors = doctors.filter((doc) => doc.departmentId === dept.id);
  const deptTreatments = treatments.filter((t) => t.departmentSlug === dept.slug);
  const related = departments.filter((d) => d.id !== dept.id).slice(0, 4);
  const relatedArticles = articles
    .filter(
      (a) =>
        a.suggestedDepartmentSlug === dept.slug ||
        a.category.toLowerCase().includes(dept.name.toLowerCase().split(' ')[0])
    )
    .slice(0, 3);
  const cleanPhoneHref = settings?.phone?.replace(/[^\d+]/g, '');

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'MedicalWebPage',
    name: `${dept.name} — Sunand Hospital`,
    description: dept.shortDescription,
    about: {
      '@type': 'MedicalSpecialty',
      name: dept.name,
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`${dept.name} | Sunand Hospital`}
        description={dept.shortDescription}
        schema={schema}
      />

      <Breadcrumbs items={[{ label: 'Specialities', to: '/departments' }, { label: dept.name }]} />

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#2878B9] mb-2">
              {dept.confirmedByManagement ? 'Confirmed by Hospital Management' : 'Proposed Category · Pending Management Confirmation'} ·{' '}
              {dept.demoPhoneExt}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-4" style={{ textWrap: 'balance' }}>
              {dept.name}
            </h1>
            <p className="text-sm sm:text-base text-[#192C43]/85 leading-relaxed mb-4">{dept.overview}</p>
            {dept.scopeOfSpeciality && (
              <p className="text-sm text-[#4A627D] leading-relaxed mb-6">{dept.scopeOfSpeciality}</p>
            )}
            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3">
              <Link
                to={`/book-appointment?departmentId=${dept.id}`}
                className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg transition-colors"
              >
                Request {dept.name} Appointment
              </Link>
              {settings?.detailsConfirmed && cleanPhoneHref ? (
                <a
                  href={`tel:${cleanPhoneHref}`}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 text-xs font-semibold text-[#12365B] border border-slate-200 rounded-lg hover:bg-[#F4F8FC] tabular-nums"
                >
                  Call Desk: {settings.phone}
                </a>
              ) : (
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 text-xs font-semibold text-[#12365B] border border-slate-200 rounded-lg hover:bg-[#F4F8FC]"
                >
                  Send Availability Enquiry
                </Link>
              )}
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[260px] bg-slate-100">
            <HospitalImage src={dept.imageUrl} alt={dept.name} className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="text-base font-bold text-[#12365B] mb-3">Services &amp; Care Scope</h2>
          <ul className="space-y-2 text-sm text-[#192C43]/85">
            {dept.services.map((s) => (
              <li key={s} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="text-base font-bold text-[#12365B] mb-3">Common Conditions Covered</h2>
          <ul className="space-y-2 text-sm text-[#192C43]/85">
            {dept.conditionsTreated.map((c) => (
              <li key={c}>• {c}</li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="text-base font-bold text-[#12365B] mb-3">Care Environment Notes</h2>
          <ul className="space-y-2 text-sm text-[#192C43]/85">
            {dept.facilities.map((f) => (
              <li key={f}>• {f}</li>
            ))}
          </ul>
        </div>

        {dept.symptomsWarningSigns && dept.symptomsWarningSigns.length > 0 && (
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <h2 className="text-base font-bold text-[#12365B] mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              When to Seek Medical Advice
            </h2>
            <ul className="space-y-2 text-sm text-[#192C43]/85">
              {dept.symptomsWarningSigns.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        )}

        {dept.diagnosticApproaches && dept.diagnosticApproaches.length > 0 && (
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <h2 className="text-base font-bold text-[#12365B] mb-3 flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-[#2878B9] shrink-0" aria-hidden="true" />
              Assessment Approach
            </h2>
            <ul className="space-y-2 text-sm text-[#192C43]/85">
              {dept.diagnosticApproaches.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        )}

        {((dept.treatmentCategories && dept.treatmentCategories.length > 0) ||
          (dept.availableProcedures && dept.availableProcedures.length > 0)) && (
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
            {dept.treatmentCategories && dept.treatmentCategories.length > 0 && (
              <div>
                <h2 className="text-base font-bold text-[#12365B] mb-2">Care Pathways</h2>
                <ul className="space-y-1.5 text-sm text-[#192C43]/85">
                  {dept.treatmentCategories.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
            {dept.availableProcedures && dept.availableProcedures.length > 0 && (
              <div className="pt-3 border-t border-slate-100">
                <h3 className="text-sm font-bold text-[#12365B] mb-2">Consultation Activities</h3>
                <ul className="space-y-1.5 text-xs text-[#4A627D]">
                  {dept.availableProcedures.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {deptTreatments.length > 0 && (
        <div className="mb-10 bg-white p-6 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#12365B]">Related Medical Services</h2>
            <Link to="/treatments" className="text-xs font-semibold text-[#2878B9]">
              View All Services →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {deptTreatments.map((tr) => (
              <div key={tr.id} className="p-4 rounded-lg bg-[#F4F8FC] border border-slate-200">
                <p className="text-[11px] font-semibold text-[#2878B9] mb-1">
                  {tr.category} · {tr.hospitalApproved ? 'Approved' : 'Pending Approval'}
                </p>
                <h3 className="text-sm font-bold text-[#12365B] mb-1">{tr.name}</h3>
                <p className="text-xs text-[#4A627D] leading-relaxed">{tr.shortDescription}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {(dept.preparationGuidance || dept.consultationInfo || dept.patientGuidance) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {dept.preparationGuidance && (
            <div className="bg-[#F4F8FC] p-6 rounded-xl border border-slate-200">
              <p className="text-xs font-bold text-[#2878B9] mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                Visit Preparation Guidance
              </p>
              <p className="text-sm text-[#192C43]/85 leading-relaxed">{dept.preparationGuidance}</p>
            </div>
          )}
          {dept.consultationInfo && (
            <div className="bg-[#F4F8FC] p-6 rounded-xl border border-slate-200">
              <p className="text-xs font-bold text-[#2878B9] mb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                Consultation Scheduling
              </p>
              <p className="text-sm text-[#192C43]/85 leading-relaxed">{dept.consultationInfo}</p>
            </div>
          )}
          {dept.patientGuidance && (
            <div className="bg-[#F4F8FC] p-6 rounded-xl border border-slate-200">
              <p className="text-xs font-bold text-[#2878B9] mb-2">Patient &amp; Family Note</p>
              <p className="text-sm text-[#192C43]/85 leading-relaxed">{dept.patientGuidance}</p>
            </div>
          )}
        </div>
      )}

      <div className="mb-12">
        <h2 className="text-2xl font-bold text-[#12365B] mb-6">Specialists in {dept.name}</h2>
        {deptDoctors.length === 0 ? (
          <div className="bg-white p-6 rounded-xl border border-slate-200 text-sm text-[#4A627D]">
            Confirmed doctor profiles for {dept.name} can be assigned and published from the Sunand Hospital Admin Console.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {deptDoctors.map((doc) => (
              <div key={doc.id} className="bg-white p-5 rounded-xl border border-slate-200 flex items-center gap-4">
                <HospitalImage
                  src={doc.imageUrl}
                  alt={doc.name}
                  className="w-16 h-16 rounded-lg object-cover object-top shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[#4A627D]">
                    {doc.isDemo ? 'Demo Profile' : 'Hospital Doctor'} · {doc.availabilityStatus}
                  </p>
                  <h3 className="text-sm font-bold text-[#12365B] truncate">{doc.name}</h3>
                  <p className="text-xs text-[#2878B9] truncate">{doc.timings}</p>
                  <div className="mt-2 flex gap-3 text-xs font-semibold">
                    <Link to={`/doctors/${doc.slug}`} className="text-[#12365B]">
                      Profile
                    </Link>
                    <Link to={`/book-appointment?departmentId=${dept.id}&doctorId=${doc.id}`} className="text-[#2878B9]">
                      Book Slot →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {relatedArticles.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-[#12365B]">Related Health Awareness Articles</h2>
            <Link to="/blog" className="text-xs font-semibold text-[#2878B9]">
              Browse All Articles →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedArticles.map((art) => (
              <Link
                key={art.id}
                to={`/blog/${art.slug}`}
                className="bg-white p-5 rounded-xl border border-slate-200 hover:border-[#2878B9]/60 transition-colors"
              >
                <p className="text-xs text-[#4A627D] mb-1 tabular-nums">
                  {art.category} · {art.readingTimeMinutes} min read
                </p>
                <h3 className="text-sm font-bold text-[#12365B] mb-2">{art.title}</h3>
                <p className="text-xs text-[#4A627D] line-clamp-2">{art.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="text-lg font-bold text-[#12365B] mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {dept.faqs.map((f, i) => (
              <div key={i} className="pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                <p className="text-sm font-semibold text-[#12365B] mb-1">{f.q}</p>
                <p className="text-sm text-[#4A627D]">{f.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="text-lg font-bold text-[#12365B] mb-4">Other Specialities</h2>
          <div className="space-y-3">
            {related.map((r) => (
              <Link
                key={r.id}
                to={`/departments/${r.slug}`}
                className="block p-3 rounded-lg bg-[#F4F8FC] hover:bg-slate-100 border border-slate-200 transition-colors"
              >
                <p className="text-sm font-semibold text-[#12365B]">{r.name}</p>
                <p className="text-xs text-[#4A627D] truncate">{r.shortDescription}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
