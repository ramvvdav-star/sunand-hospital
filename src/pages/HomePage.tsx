import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Baby,
  Bone,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartHandshake,
  HeartPulse,
  Info,
  Mail,
  MapPin,
  Phone,
  Scissors,
  ShieldCheck,
  Siren,
  Sparkles,
  Stethoscope,
  UserCheck,
  Volume2,
} from 'lucide-react';
import { HospitalImage, PageSkeleton } from '../components/Media';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';
import { IMG_CLINICAL, IMG_HERO, IMG_MATERNITY, IMG_RECEPTION } from '../shared/mediaUrls';

function renderDeptIcon(iconKey: string) {
  const cls = 'w-5 h-5 text-[#2878B9]';
  switch (iconKey) {
    case 'HeartHandshake':
      return <HeartHandshake className={cls} aria-hidden="true" />;
    case 'Baby':
      return <Baby className={cls} aria-hidden="true" />;
    case 'Bone':
      return <Bone className={cls} aria-hidden="true" />;
    case 'HeartPulse':
      return <HeartPulse className={cls} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles className={cls} aria-hidden="true" />;
    case 'Volume2':
      return <Volume2 className={cls} aria-hidden="true" />;
    case 'Scissors':
      return <Scissors className={cls} aria-hidden="true" />;
    case 'Siren':
      return <Siren className={cls} aria-hidden="true" />;
    default:
      return <Stethoscope className={cls} aria-hidden="true" />;
  }
}

function renderWhyIcon(iconKey: string) {
  const cls = 'w-5 h-5 text-[#16A6A1]';
  switch (iconKey) {
    case 'UserCheck':
      return <UserCheck className={cls} aria-hidden="true" />;
    case 'CalendarCheck':
      return <CalendarCheck className={cls} aria-hidden="true" />;
    case 'Info':
      return <Info className={cls} aria-hidden="true" />;
    case 'Clock':
      return <Clock className={cls} aria-hidden="true" />;
    case 'ShieldCheck':
      return <ShieldCheck className={cls} aria-hidden="true" />;
    default:
      return <HeartHandshake className={cls} aria-hidden="true" />;
  }
}

export default function HomePage() {
  const {
    settings,
    departments,
    treatments,
    doctors,
    facilities,
    testimonials,
    articles,
    loading,
    t,
  } = useHospital();
  const navigate = useNavigate();

  const [quickBook, setQuickBook] = useState({
    departmentId: '',
    doctorId: 'any',
    appointmentDate: new Date().toISOString().slice(0, 10),
  });

  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    email: '',
    enquiryType: 'General Enquiry',
    message: '',
  });
  const [contactSending, setContactSending] = useState(false);
  const [contactStatus, setContactStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const selectedDeptId = quickBook.departmentId || departments[0]?.id || '';
  const deptDoctors = useMemo(
    () => doctors.filter((d) => d.departmentId === selectedDeptId),
    [doctors, selectedDeptId]
  );

  if (loading) {
    return <PageSkeleton />;
  }

  const homepage = settings?.homepage;
  const confirmedDetails = Boolean(settings?.detailsConfirmed);
  const cleanPhoneHref = settings?.phone?.replace(/[^\d+]/g, '');

  const handleQuickBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedDeptId) params.set('departmentId', selectedDeptId);
    if (quickBook.doctorId) params.set('doctorId', quickBook.doctorId);
    if (quickBook.appointmentDate) params.set('date', quickBook.appointmentDate);
    navigate(`/book-appointment?${params.toString()}`);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSending(true);
    setContactStatus(null);
    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit enquiry.');
      setContactStatus({
        ok: true,
        msg: 'Your enquiry has been recorded for Sunand Hospital reception review.',
      });
      setContactForm({ name: '', phone: '', email: '', enquiryType: 'General Enquiry', message: '' });
    } catch (err) {
      setContactStatus({
        ok: false,
        msg: err instanceof Error ? err.message : 'Unable to send enquiry.',
      });
    } finally {
      setContactSending(false);
    }
  };

  return (
    <div>
      <SeoHead
        title={settings?.seoTitle || 'Sunand Hospital | Care That Puts You First.'}
        description={
          settings?.seoDescription ||
          'At Sunand Hospital, we believe that quality healthcare begins with compassion, trust and a commitment to every patient well-being.'
        }
        schema={SUNAND_ORG_SCHEMA}
      />

      {/* SECTION 1: HERO */}
      <section className="relative bg-white border-b border-slate-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <p className="text-xs font-bold tracking-[0.14em] uppercase text-[#16A6A1]">
                {settings?.hospitalName || 'Sunand Hospital'} · {t.tagline}
              </p>

              <h1
                className="text-[1.85rem] sm:text-5xl lg:text-[3.35rem] font-bold text-[#12365B] leading-[1.1] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {settings?.heroHeadline || t.heroTitle}
              </h1>

              <p className="text-sm sm:text-lg text-[#4A627D] leading-relaxed max-w-xl">
                {settings?.heroSubheadline || t.heroDesc}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                <Link
                  to="/book-appointment"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-sm font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg transition-colors whitespace-nowrap"
                >
                  {t.bookAppointment}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <div className="grid grid-cols-2 sm:flex gap-2.5 sm:gap-3">
                  <Link
                    to="/treatments"
                    className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 min-h-[44px] text-xs sm:text-sm font-semibold text-[#12365B] bg-[#F4F8FC] hover:bg-slate-200/70 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {t.exploreServices}
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3 min-h-[44px] text-xs sm:text-sm font-semibold text-[#2878B9] hover:text-[#12365B] border border-[#2878B9]/30 hover:border-[#12365B] rounded-lg transition-colors whitespace-nowrap"
                  >
                    {t.contactUs}
                  </Link>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-[#4A627D]">
                <div>
                  <p className="font-bold text-[#12365B]">Patient-First Care</p>
                  <p className="mt-0.5">{t.supportingTagline}</p>
                </div>
                <div>
                  <p className="font-bold text-[#12365B]">Appointment Requests</p>
                  <p className="mt-0.5">Online SH reference tracking &amp; reception confirmation.</p>
                </div>
                <div>
                  <p className="font-bold text-[#12365B]">Transparent Listings</p>
                  <p className="mt-0.5">
                    {confirmedDetails
                      ? settings?.phone || 'Verified hospital desk contact active'
                      : 'Contact & rosters pending management confirmation'}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-[#F4F8FC]">
                <div className="aspect-[16/10]">
                  <HospitalImage
                    src={IMG_HERO}
                    alt="Sunand Hospital architectural facade and patient entrance"
                    className="w-full h-full object-cover"
                    loading="eager"
                  />
                </div>
                <div className="bg-[#12365B] text-white px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D6B56D]">
                      {settings?.shortName || 'Sunand'} Hospital Portal
                    </p>
                    <p className="text-sm font-semibold mt-0.5">
                      {settings?.heroNotice || 'Compassionate Healthcare. Better Tomorrows.'}
                    </p>
                  </div>
                  <Link
                    to="/appointments/status"
                    className="inline-flex items-center min-h-[36px] text-xs font-semibold text-white underline underline-offset-4 hover:text-[#D6B56D] whitespace-nowrap"
                  >
                    Track SH Reference →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: WELCOME TO SUNAND HOSPITAL */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#F4F8FC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="col-span-2 aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 bg-white">
                <HospitalImage
                  src={IMG_RECEPTION}
                  alt="Sunand Hospital welcoming patient reception and waiting lounge"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-white">
                <HospitalImage
                  src={IMG_CLINICAL}
                  alt="Consultation room designed for attentive patient care"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-white">
                <HospitalImage
                  src={IMG_MATERNITY}
                  alt="Family and women's recovery care suite"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9]">
                {homepage?.welcomeEyebrow || 'Welcome to Sunand Hospital'}
              </p>
              <h2
                className="text-3xl sm:text-4xl font-bold text-[#12365B] leading-tight"
                style={{ textWrap: 'balance' }}
              >
                {homepage?.welcomeTitle || 'Compassionate Healthcare. Better Tomorrows.'}
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-[#192C43]/90 leading-relaxed">
                {(homepage?.welcomeParagraphs || [
                  'At Sunand Hospital, every interaction is guided by empathy, clinical clarity, and respect for patients and their families.',
                  'Our focus is a calm, well-organised medical environment where individuals feel heard, informed, and supported from check-in through follow-up care.',
                ]).map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6">
                <h3 className="text-sm font-bold text-[#12365B] mb-1.5">
                  {homepage?.philosophyTitle || 'Our Healthcare Philosophy'}
                </h3>
                <p className="text-sm text-[#4A627D] leading-relaxed">
                  {homepage?.philosophyDescription ||
                    'Clear communication, evidence-aligned medical attention, and transparent care coordination without overwhelming jargon.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#12365B] hover:text-[#2878B9]"
                >
                  Read About Sunand Hospital
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/about/patient-commitment"
                  className="text-sm font-semibold text-[#16A6A1] hover:text-[#12365B]"
                >
                  Patient Commitment →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: OUR SPECIALITIES */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#16A6A1] mb-2">
                Configurable Clinical Structure
              </p>
              <h2 className="text-3xl font-bold text-[#12365B]" style={{ textWrap: 'balance' }}>
                Our Specialities
              </h2>
              <p className="text-sm text-[#4A627D] mt-2 leading-relaxed">
                Explore planned medical departments. Specialities are advertised as active strictly once confirmed by hospital management in the Administration Console.
              </p>
            </div>
            <Link
              to="/departments"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2878B9] hover:text-[#12365B] whitespace-nowrap"
            >
              View All Specialities ({departments.length})
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {departments.map((dept) => (
              <Link
                key={dept.id}
                to={`/departments/${dept.slug}`}
                className="group bg-[#F4F8FC] hover:bg-white rounded-xl border border-slate-200 hover:border-[#2878B9]/60 p-5 flex flex-col justify-between transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
                      {renderDeptIcon(dept.iconKey)}
                    </div>
                  </div>
                  <p className="text-[11px] font-semibold text-[#4A627D] mb-1">
                    {dept.confirmedByManagement ? 'Confirmed by Management' : 'Proposed Category · Configurable'}
                  </p>
                  <h3 className="text-base font-bold text-[#12365B] group-hover:text-[#2878B9] mb-2">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-[#4A627D] leading-relaxed line-clamp-3">{dept.shortDescription}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2878B9]">
                  Explore Guide <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: WHY CHOOSE SUNAND HOSPITAL? */}
      <section className="py-16 lg:py-20 bg-[#12365B] text-white border-b border-[#192C43]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-[#D6B56D] mb-2">
              {t.tagline}
            </p>
            <h2 className="text-3xl font-bold" style={{ textWrap: 'balance' }}>
              {homepage?.whyChooseTitle || 'Why Choose Sunand Hospital?'}
            </h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              {homepage?.whyChooseSubtitle ||
                'Every care pathway is designed around clarity, respect, and dependable medical support.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(homepage?.whyChooseCards || []).map((card) => (
              <div
                key={card.id}
                className="bg-white/5 border border-white/15 rounded-xl p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                  {renderWhyIcon(card.iconKey)}
                </div>
                <h3 className="text-lg font-bold text-white">{card.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: OUR DOCTORS */}
      {doctors.length > 0 && (
        <section className="py-16 lg:py-20 bg-[#F4F8FC] border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9] mb-2">
                  Medical Team Directory
                </p>
                <h2 className="text-3xl font-bold text-[#12365B]">Our Doctors</h2>
                <p className="text-sm text-[#4A627D] mt-2">
                  Demonstration profiles are displayed solely for scheduling preview until hospital management publishes verified medical professionals.
                </p>
              </div>
              <Link
                to="/doctors"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2878B9] hover:text-[#12365B] whitespace-nowrap"
              >
                Full Doctor Directory ({doctors.length})
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {doctors.slice(0, 4).map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-square bg-slate-100 overflow-hidden border-b border-slate-100">
                      <HospitalImage
                        src={doc.imageUrl}
                        alt={doc.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="p-5">
                      <p className="text-[11px] font-semibold text-[#4A627D] mb-1">
                        {doc.isDemo ? 'Demo Profile' : 'Hospital Doctor'} · {doc.departmentName}
                      </p>
                      <h3 className="text-base font-bold text-[#12365B]">{doc.name}</h3>
                      <p className="text-xs font-medium text-[#2878B9] mt-0.5">{doc.speciality}</p>
                      <p className="text-xs text-[#4A627D] mt-2">{doc.qualification}</p>
                      <p className="text-xs text-[#4A627D] mt-1 tabular-nums">
                        {doc.experienceYears} yrs exp · {doc.timings}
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
                      className="inline-flex items-center min-h-[40px] px-3.5 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-md whitespace-nowrap"
                    >
                      Appointment
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: MEDICAL SERVICES */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#16A6A1] mb-2">
                Structured Clinical Pathways
              </p>
              <h2 className="text-3xl font-bold text-[#12365B]">Medical Services</h2>
              <p className="text-sm text-[#4A627D] mt-2">
                Detailed service guides prepared for patient awareness and configurable approval by Sunand Hospital leadership.
              </p>
            </div>
            <Link
              to="/treatments"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2878B9] hover:text-[#12365B] whitespace-nowrap"
            >
              Explore All Services ({treatments.length})
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {treatments.slice(0, 6).map((srv) => (
              <div
                key={srv.id}
                className="bg-[#F4F8FC] rounded-xl border border-slate-200 p-6 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-[#2878B9] mb-2">
                    {srv.category} · {srv.hospitalApproved ? 'Hospital Approved' : 'Pending Confirmation'}
                  </p>
                  <h3 className="text-lg font-bold text-[#12365B] mb-2">{srv.name}</h3>
                  <p className="text-sm text-[#4A627D] leading-relaxed mb-4">{srv.shortDescription}</p>
                </div>
                <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs font-semibold">
                  <Link to={`/departments/${srv.departmentSlug}`} className="text-[#12365B] hover:text-[#2878B9]">
                    {srv.departmentName}
                  </Link>
                  <Link to="/treatments" className="text-[#2878B9] hover:text-[#12365B]">
                    Service Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: HOSPITAL FACILITIES */}
      {facilities.length > 0 && (
        <section className="py-16 lg:py-20 bg-[#F4F8FC] border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9] mb-2">
                  Patient Spaces &amp; Infrastructure
                </p>
                <h2 className="text-3xl font-bold text-[#12365B]">Hospital Facilities</h2>
                <p className="text-sm text-[#4A627D] mt-2">
                  Facility profiles become publicly active on the live launch site only once confirmed by Sunand Hospital management.
                </p>
              </div>
              <Link
                to="/facilities"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2878B9] hover:text-[#12365B] whitespace-nowrap"
              >
                Explore All Facilities
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {facilities.slice(0, 4).map((fac) => (
                <Link
                  key={fac.id}
                  to={`/facilities/${fac.slug}`}
                  className="group bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-[#2878B9]/60 transition-colors"
                >
                  <div>
                    <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                      <HospitalImage src={fac.imageUrl} alt={fac.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-5">
                      <p className="text-[11px] font-semibold text-[#4A627D] mb-1">
                        {fac.confirmedByManagement ? 'Confirmed Facility' : 'Configurable Facility'}
                      </p>
                      <h3 className="text-base font-bold text-[#12365B] group-hover:text-[#2878B9] mb-1.5">
                        {fac.name}
                      </h3>
                      <p className="text-xs text-[#4A627D] leading-relaxed line-clamp-3">{fac.summary}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-4 text-xs font-semibold text-[#2878B9]">
                    Read Overview →
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 8: PATIENT TESTIMONIALS */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#16A6A1] mb-2">
                Genuine Feedback Standard
              </p>
              <h2 className="text-3xl font-bold text-[#12365B]">Patient Testimonials</h2>
              <p className="text-sm text-[#4A627D] mt-2">
                Sunand Hospital never publishes fabricated reviews or invented ratings. Only consent-verified patient feedback approved by administration appears here.
              </p>
            </div>
            <Link
              to="/testimonials"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2878B9] hover:text-[#12365B] whitespace-nowrap"
            >
              Testimonials &amp; Feedback
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {testimonials.length === 0 ? (
            <div className="bg-[#F4F8FC] rounded-xl border border-slate-200 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#12365B]">Verified Patient Feedback Pending Publication</h3>
                <p className="text-sm text-[#4A627D] mt-1">
                  Approved testimonials will be displayed here as patients share consent-verified experiences.
                </p>
              </div>
              <Link
                to="/contact"
                className="px-4 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg whitespace-nowrap self-start"
              >
                Share Patient Feedback
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="bg-[#F4F8FC] rounded-xl border border-slate-200 p-6 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#4A627D] mb-2">
                      {item.visitArea} · {item.dateLabel} ·{' '}
                      {item.isDemo ? 'Illustrative Placeholder' : 'Consent-Approved Feedback'}
                    </p>
                    <p className="text-sm text-[#192C43] leading-relaxed mb-4">“{item.quote}”</p>
                  </div>
                  <div className="pt-3 border-t border-slate-200/80">
                    <p className="text-sm font-bold text-[#12365B]">{item.patientName}</p>
                    <p className="text-xs text-[#2878B9] mt-0.5">{item.outcomeSummary}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 9: HEALTH AWARENESS */}
      <section className="py-16 lg:py-20 bg-[#F4F8FC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9] mb-2">
                Preventive Medical Education
              </p>
              <h2 className="text-3xl font-bold text-[#12365B]">Health Awareness</h2>
              <p className="text-sm text-[#4A627D] mt-2">
                Responsible wellness guides covering preventive care, general wellness, women&apos;s health, child care, seasonal awareness, and nutrition.
              </p>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2878B9] hover:text-[#12365B] whitespace-nowrap"
            >
              Browse All Articles ({articles.length})
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.slice(0, 3).map((art) => (
              <Link
                key={art.id}
                to={`/blog/${art.slug}`}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-[#2878B9]/60 transition-colors"
              >
                <div>
                  <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                    <HospitalImage src={art.imageUrl} alt={art.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-[#4A627D] mb-1.5 tabular-nums">
                      {art.category} · {art.readingTimeMinutes} min read
                    </p>
                    <h3 className="text-base font-bold text-[#12365B] group-hover:text-[#2878B9] mb-2">
                      {art.title}
                    </h3>
                    <p className="text-xs text-[#4A627D] leading-relaxed line-clamp-3">{art.excerpt}</p>
                  </div>
                </div>
                <div className="px-5 py-3.5 border-t border-slate-100 text-xs font-medium text-[#4A627D]">
                  {art.medicalReviewStatus}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: APPOINTMENT BOOKING */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#12365B] text-white rounded-2xl p-5 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D6B56D]">
                Online Consultation Scheduling
              </p>
              <h2 className="text-3xl font-bold leading-tight" style={{ textWrap: 'balance' }}>
                {homepage?.appointmentSectionTitle || 'Book Your Appointment with Confidence'}
              </h2>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                {homepage?.appointmentSectionSubtitle ||
                  'Choose a department, preferred consultation date, and available time slot. Online requests receive a unique Sunand Hospital reference number (SH-YYYYMMDD-XXXX) for tracking and reception confirmation.'}
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200 pt-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0" aria-hidden="true" />
                  <span>Select preferred specialist or Any Available Doctor</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0" aria-hidden="true" />
                  <span>Track, reschedule, or cancel bookings online via SH reference</span>
                </li>
              </ul>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/appointments/status"
                  className="text-xs font-semibold text-[#D6B56D] hover:text-white underline underline-offset-4"
                >
                  Already booked? Check SH Reference Status →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <form
                onSubmit={handleQuickBooking}
                className="bg-white text-[#192C43] rounded-xl p-6 space-y-4 shadow-md"
              >
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Calendar className="w-4 h-4 text-[#2878B9]" aria-hidden="true" />
                  <h3 className="text-base font-bold text-[#12365B]">Quick Appointment Request</h3>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Speciality / Department</label>
                  <select
                    value={selectedDeptId}
                    onChange={(e) => setQuickBook({ ...quickBook, departmentId: e.target.value, doctorId: 'any' })}
                    className="w-full px-3 py-2.5 text-sm bg-[#F4F8FC] border border-slate-200 rounded-lg"
                  >
                    {departments.length === 0 ? (
                      <option value="">Pending Management Confirmation</option>
                    ) : (
                      departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Preferred Doctor</label>
                    <select
                      value={quickBook.doctorId}
                      onChange={(e) => setQuickBook({ ...quickBook, doctorId: e.target.value })}
                      className="w-full px-3 py-2.5 text-sm bg-[#F4F8FC] border border-slate-200 rounded-lg"
                    >
                      <option value="any">Any Available Doctor</option>
                      {deptDoctors.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          {doc.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Preferred Date</label>
                    <input
                      type="date"
                      min={new Date().toISOString().slice(0, 10)}
                      value={quickBook.appointmentDate}
                      onChange={(e) => setQuickBook({ ...quickBook, appointmentDate: e.target.value })}
                      className="w-full px-3 py-2.5 text-sm bg-[#F4F8FC] border border-slate-200 rounded-lg tabular-nums"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[46px] py-3 text-sm font-semibold text-white bg-[#16A6A1] hover:bg-[#12365B] rounded-lg transition-colors"
                >
                  Continue to Live Slots &amp; Booking →
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11: CONTACT */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#F4F8FC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9]">
                Reach Sunand Hospital
              </p>
              <h2 className="text-3xl font-bold text-[#12365B]">Contact &amp; Directions</h2>
              <p className="text-sm text-[#4A627D] leading-relaxed">
                {homepage?.contactSectionNote ||
                  'Official hospital address, helpline numbers, visiting hours, and map coordinates are managed from the Sunand Hospital Administration Console.'}
              </p>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#16A6A1] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-[#12365B]">{settings?.hospitalName || 'Sunand Hospital'}</p>
                    {confirmedDetails && settings?.addressLine1 ? (
                      <p className="text-[#4A627D] mt-0.5">
                        {settings.addressLine1}
                        {settings.addressLine2 ? `, ${settings.addressLine2}` : ''}
                        {settings.cityStatePin ? `, ${settings.cityStatePin}` : ''}
                      </p>
                    ) : (
                      <p className="text-[#4A627D] text-xs mt-0.5">
                        Official street address to be updated once confirmed by hospital management.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#16A6A1] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-[#12365B]">Phone Helpline</p>
                    {confirmedDetails && cleanPhoneHref ? (
                      <a
                        href={`tel:${cleanPhoneHref}`}
                        className="text-[#2878B9] font-semibold hover:underline tabular-nums"
                      >
                        {settings?.phone}
                      </a>
                    ) : (
                      <p className="text-[#4A627D] text-xs mt-0.5">
                        Verified helpline number to be published by hospital management.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#16A6A1] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-[#12365B]">Email Desk</p>
                    {confirmedDetails && settings?.contactEmail ? (
                      <a
                        href={`mailto:${settings.contactEmail}`}
                        className="text-[#2878B9] font-semibold hover:underline"
                      >
                        {settings.contactEmail}
                      </a>
                    ) : (
                      <p className="text-[#4A627D] text-xs mt-0.5">
                        Official hospital email to be published by administration.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#16A6A1] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-[#12365B]">Consultation Hours</p>
                    <p className="text-[#4A627D] text-xs mt-0.5">
                      {settings?.listedHours || 'Consultation hours subject to confirmation by management'}
                    </p>
                  </div>
                </div>
              </div>

              {settings?.mapEmbedUrl ? (
                <div className="rounded-xl overflow-hidden border border-slate-200 h-52 bg-white">
                  <iframe
                    title="Sunand Hospital Map"
                    src={settings.mapEmbedUrl}
                    className="w-full h-full border-0"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 p-5 text-xs text-[#4A627D]">
                  <p className="font-bold text-[#12365B] mb-1">Directions &amp; Map Coordinates</p>
                  <p>{settings?.directionsNote || 'Verified campus directions and interactive map embed can be added in Admin Settings.'}</p>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
              <h3 className="text-xl font-bold text-[#12365B] mb-1">Send a Direct Enquiry</h3>
              <p className="text-xs text-[#4A627D] mb-6">
                Questions regarding consultations, departments, or feedback are routed securely to the Sunand Hospital desk.
              </p>

              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Full Name</label>
                    <input
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Phone Number</label>
                    <input
                      required
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg tabular-nums"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Enquiry Topic</label>
                    <select
                      value={contactForm.enquiryType}
                      onChange={(e) => setContactForm({ ...contactForm, enquiryType: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"
                    >
                      <option value="General Enquiry">General Enquiry</option>
                      <option value="Department Query">Department Query</option>
                      <option value="Health Package">Health Package</option>
                      <option value="Feedback">Feedback</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="How can our patient care team assist you?"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                {contactStatus && (
                  <p className={`text-xs font-semibold ${contactStatus.ok ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {contactStatus.msg}
                  </p>
                )}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={contactSending}
                    className="w-full sm:w-auto min-h-[46px] px-6 py-3 text-sm font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg disabled:opacity-50 transition-colors"
                  >
                    {contactSending ? 'Submitting...' : 'Send Message'}
                  </button>
                  <Link to="/contact" className="inline-flex items-center min-h-[40px] text-xs font-semibold text-[#2878B9] hover:text-[#12365B]">
                    Open Full Contact &amp; Directions Page →
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
