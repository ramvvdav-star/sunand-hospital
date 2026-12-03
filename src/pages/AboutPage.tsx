import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, HeartHandshake, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { HospitalImage } from '../components/Media';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';
import { IMG_CLINICAL, IMG_HERO, IMG_MATERNITY, IMG_RECEPTION } from '../shared/mediaUrls';

interface AboutSectionConfig {
  slug: string;
  navLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  highlights: { label: string; detail: string }[];
  paragraphs: string[];
  ctaPrimary: { label: string; to: string };
  ctaSecondary: { label: string; to: string };
}

const ABOUT_SECTIONS: AboutSectionConfig[] = [
  {
    slug: 'overview',
    navLabel: 'About Sunand Hospital',
    eyebrow: 'Sunand Hospital · Care That Puts You First.',
    title: 'About Sunand Hospital',
    subtitle:
      'At Sunand Hospital, we believe that quality healthcare begins with compassion, trust, and an unwavering commitment to every patient’s well-being.',
    image: IMG_HERO,
    imageAlt: 'Sunand Hospital exterior building and entrance architecture',
    highlights: [
      { label: 'Hospital Name', detail: 'Sunand Hospital (Short Name: Sunand)' },
      { label: 'Primary Tagline', detail: 'Care That Puts You First.' },
      { label: 'Guiding Message', detail: 'Compassionate Healthcare. Better Tomorrows.' },
      { label: 'Data Governance', detail: 'Verified address, contacts, and specialities managed by hospital leadership.' },
    ],
    paragraphs: [
      'Sunand Hospital is structured around a straightforward clinical standard: every patient and family deserves unhurried listening, respectful examination, and clear guidance from first enquiry through follow-up recovery.',
      'Rather than publishing exaggerated promises or unverified accreditations, our digital platform keeps hospital policies, specialities, and clinician schedules transparent and directly configurable by hospital leadership.',
      'Patients can explore our configurable speciality guides, submit online appointment requests with SH reference tracking, review preventive awareness articles, or contact our team directly.',
    ],
    ctaPrimary: { label: 'Explore Our Specialities', to: '/departments' },
    ctaSecondary: { label: 'Book an Appointment', to: '/book-appointment' },
  },
  {
    slug: 'our-story',
    navLabel: 'Hospital Overview',
    eyebrow: 'Patient-Centred Institution · Sunand Hospital',
    title: 'Introduction & Healthcare Philosophy',
    subtitle:
      'Designed to bring calm coordination, modern consultation clarity, and attentive patient support together under one trusted roof.',
    image: IMG_RECEPTION,
    imageAlt: 'Sunand Hospital bright reception and patient waiting lounge',
    highlights: [
      { label: 'Patient Focus', detail: 'Warm, approachable front-desk support and plain-language communication.' },
      { label: 'Digital Tracking', detail: 'Online SH booking lookup, reschedule requests, and Patient Portal.' },
      { label: 'Bilingual Access', detail: 'English and Hindi guidance across key patient workflows.' },
      { label: 'Factual Integrity', detail: 'Zero invented history, awards, or unconfirmed bed/accreditation claims.' },
    ],
    paragraphs: [
      'At Sunand Hospital, healthcare goes beyond prescriptions. Families often arrive carrying stress alongside symptoms; a welcoming environment, orderly registration, and transparent explanation immediately lighten that burden.',
      'Founding milestones, statutory registration numbers, and institutional credentials are published strictly once entered and confirmed by hospital management in the Administration Console.',
    ],
    ctaPrimary: { label: 'Explore Medical Services', to: '/treatments' },
    ctaSecondary: { label: 'Vision & Mission', to: '/about/vision-mission' },
  },
  {
    slug: 'vision-mission',
    navLabel: 'Vision & Mission',
    eyebrow: 'Guiding Principles · Sunand Hospital',
    title: 'Vision & Mission',
    subtitle:
      'Care That Puts You First. Compassionate Healthcare. Better Tomorrows.',
    image: IMG_HERO,
    imageAlt: 'Sunand Hospital architectural facade',
    highlights: [
      { label: 'Vision', detail: 'To build a trusted healthcare institution recognised for integrity, clinical clarity, and patient-first care.' },
      { label: 'Mission', detail: 'Deliver attentive consultations, clear scheduling, and responsible health guidance for every family.' },
      { label: 'Communication', detail: 'Plain, empathetic explanations before every next step.' },
      { label: 'Stewardship', detail: 'Strictly honest representation of available departments and facilities.' },
    ],
    paragraphs: [
      'Our mission is grounded in everyday human dignity: listening carefully to patients, explaining medical options clearly, and coordinating outpatient visits cleanly without confusion.',
      'Leadership updates official institutional mission, leadership notices, and confirmed departments directly inside the Super Admin CMS.',
    ],
    ctaPrimary: { label: 'Read Core Values', to: '/about/core-values' },
    ctaSecondary: { label: 'Contact Hospital Desk', to: '/contact' },
  },
  {
    slug: 'core-values',
    navLabel: 'Core Values',
    eyebrow: 'Institutional Standards · Sunand Hospital',
    title: 'Core Healthcare Values',
    subtitle:
      'Every interaction at Sunand Hospital reflects compassion, transparency, clinical responsibility, and respect.',
    image: IMG_RECEPTION,
    imageAlt: 'Patient lounge at Sunand Hospital',
    highlights: [
      { label: '1. Compassion', detail: 'Treating every patient and attendant with calm dignity.' },
      { label: '2. Honesty & Ethics', detail: 'Publishing only confirmed services, qualifications, and patient reviews.' },
      { label: '3. Clarity', detail: 'Straightforward appointment booking, preparation guides, and visit explanations.' },
      { label: '4. Cleanliness & Safety', detail: 'Maintaining hygienic, calm, accessible spaces throughout the hospital.' },
    ],
    paragraphs: [
      'Respectful healthcare begins before you step into a consultation suite. From responsive appointment updates to well-maintained waiting zones, we focus on essentials that protect patient trust.',
    ],
    ctaPrimary: { label: 'Patient Care Hub', to: '/patient-care' },
    ctaSecondary: { label: 'Quality & Safety', to: '/about/quality-safety' },
  },
  {
    slug: 'philosophy',
    navLabel: 'Healthcare Philosophy',
    eyebrow: 'Preventive & Patient-Centred Care',
    title: 'Our Healthcare Philosophy',
    subtitle:
      'Bridging attentive outpatient evaluation, coordinated follow-ups, and responsible preventive health awareness.',
    image: IMG_MATERNITY,
    imageAlt: 'Women and child care suite at Sunand Hospital',
    highlights: [
      { label: 'Attentive Evaluation', detail: 'Listening carefully to medical history and daily concerns.' },
      { label: 'Preventive Awareness', detail: 'Responsible educational articles reviewed prior to publication.' },
      { label: 'Clear Slot Status', detail: 'Online requests clearly distinguish PENDING review from CONFIRMED tokens.' },
      { label: 'Coordinated Continuity', detail: 'Seamless connection between reception, clinicians, and follow-up plans.' },
    ],
    paragraphs: [
      'Responsible care combines timely assessment with patient education so families feel confident managing both recovery and long-term preventive wellness.',
    ],
    ctaPrimary: { label: 'Health Awareness Articles', to: '/blog' },
    ctaSecondary: { label: 'Preventive Packages', to: '/health-packages' },
  },
  {
    slug: 'leadership',
    navLabel: 'Leadership & Governance',
    eyebrow: 'Transparent Administration · Sunand Hospital',
    title: 'Hospital Leadership & Governance',
    subtitle:
      'Verified leadership profiles, medical directors, and official contact details are published through the Sunand Hospital CMS once approved.',
    image: IMG_HERO,
    imageAlt: 'Sunand Hospital campus',
    highlights: [
      { label: 'Institution', detail: 'Sunand Hospital' },
      { label: 'Medical Governance', detail: 'Reserved CMS slot for confirmed clinical leadership.' },
      { label: 'Verification Rule', detail: 'Never publishes unconfirmed executive names, licenses, or awards.' },
      { label: 'Role-Based Portal', detail: 'Protected Admin, Reception, Doctor, and Patient workspaces.' },
    ],
    paragraphs: [
      'Sunand Hospital maintains strict factual honesty across its public portal. Administrative appointments, statutory licenses, and official leadership directories are added only upon formal verification.',
    ],
    ctaPrimary: { label: 'Contact Administration', to: '/contact' },
    ctaSecondary: { label: 'Quality & Safety Approach', to: '/about/quality-safety' },
  },
  {
    slug: 'infrastructure',
    navLabel: 'Infrastructure Overview',
    eyebrow: 'Patient-Focused Spaces',
    title: 'Hospital Environment & Facilities',
    subtitle:
      'Thoughtfully organised reception, consultation suites, and patient recovery spaces configured cleanly as confirmed by management.',
    image: IMG_CLINICAL,
    imageAlt: 'Outpatient medical consultation room',
    highlights: [
      { label: 'Reception & Check-In', detail: 'Welcoming front desk structured for orderly arrivals.' },
      { label: 'Outpatient Suites', detail: 'Private, quiet spaces designed for attentive doctor discussions.' },
      { label: 'Recovery Areas', detail: 'Clean, sunlit care zones prioritising rest and hygiene.' },
      { label: 'Confirmed Listings', detail: 'Only management-confirmed facilities appear on the live launch site.' },
    ],
    paragraphs: [
      'Every space on our facilities directory undergoes management verification before being advertised as operational on the live website.',
    ],
    ctaPrimary: { label: 'Explore Facilities Directory', to: '/facilities' },
    ctaSecondary: { label: 'View Hospital Gallery', to: '/gallery' },
  },
  {
    slug: 'patient-commitment',
    navLabel: 'Patient Commitment',
    eyebrow: 'Putting Patients First',
    title: 'Commitment to Every Patient',
    subtitle:
      'Supporting individuals and families with simple digital tools, downloadable checklists, and accessible front-desk care.',
    image: IMG_RECEPTION,
    imageAlt: 'Sunand Hospital reception team assistance area',
    highlights: [
      { label: 'Flexible Booking', detail: 'Choose a preferred specialist or Any Available Doctor.' },
      { label: 'SH Tracking', detail: 'Inspect status, reschedule, or cancel online using your SH reference.' },
      { label: '20 Care Guides', detail: 'Step-by-step preparation, rights, and downloadable TXT checklists.' },
      { label: 'Direct Feedback', detail: 'Consent-verified feedback channel reviewed directly by administration.' },
    ],
    paragraphs: [
      'Whether visiting for a first-time checkup or ongoing family care, we keep booking and hospital preparation simple and reassuring.',
    ],
    ctaPrimary: { label: 'Open Patient Care Hub', to: '/patient-care' },
    ctaSecondary: { label: 'Check SH Booking Status', to: '/appointments/status' },
  },
  {
    slug: 'quality-safety',
    navLabel: 'Quality & Safety',
    eyebrow: 'Responsible Healthcare Practice',
    title: 'Commitment to Quality & Patient Safety',
    subtitle:
      'Everyday hygiene protocols, truthful disclosures, and structured data protection across patient records.',
    image: IMG_CLINICAL,
    imageAlt: 'Clean modern consultation workspace at Sunand Hospital',
    highlights: [
      { label: 'Hygiene & Cleanliness', detail: 'Consistent sanitisation and clean clinical zones.' },
      { label: 'No Unverified Claims', detail: 'Zero fabricated NABH/NABL/ISO seals or statistics.' },
      { label: 'Verified Scheduling', detail: 'Reference and phone verification for booking lookups.' },
      { label: 'Strict Privacy', detail: 'Role-protected portals keeping patient records confidential.' },
    ],
    paragraphs: [
      'Quality healthcare rests on honest communication as well as clinical vigilance. Any future accreditations or institutional panels will appear only after official verification.',
    ],
    ctaPrimary: { label: 'Patient Rights Charter', to: '/patient-care/patient-rights' },
    ctaSecondary: { label: 'Medical Disclaimer', to: '/legal/medical-disclaimer' },
  },
  {
    slug: 'community-healthcare',
    navLabel: 'Community Health',
    eyebrow: 'Preventive Awareness · Sunand Hospital',
    title: 'Community Health & Education',
    subtitle:
      'Promoting preventive wellness, maternal and child guidance, nutrition habits, and seasonal readiness.',
    image: IMG_HERO,
    imageAlt: 'Sunand Hospital building exterior',
    highlights: [
      { label: 'Preventive Focus', detail: 'Plain-language guides reviewed for responsible family awareness.' },
      { label: 'Seasonal Readiness', detail: 'Practical advisories during monsoon, summer, and winter.' },
      { label: 'Open Library', detail: 'Free public access to wellness articles and preparation checklists.' },
      { label: 'Updates Newsletter', detail: 'Subscribe via footer for hospital health updates.' },
    ],
    paragraphs: [
      'Informed communities make healthier choices earlier. Our Health Awareness Library offers structured educational guidance alongside clear reminders to seek in-person evaluation whenever symptoms warrant.',
    ],
    ctaPrimary: { label: 'Read Health Awareness Articles', to: '/blog' },
    ctaSecondary: { label: 'View News & Updates', to: '/news-events' },
  },
  {
    slug: 'future-vision',
    navLabel: 'Future Outlook',
    eyebrow: 'Growing Responsibly',
    title: 'Looking Ahead at Sunand Hospital',
    subtitle:
      'Expanding confirmed medical services steadily while keeping digital clarity, accessibility, and compassion at the centre.',
    image: IMG_MATERNITY,
    imageAlt: 'Sunand Hospital patient recovery suite',
    highlights: [
      { label: 'Management-Controlled', detail: 'Specialities & doctors go live smoothly as rosters are confirmed.' },
      { label: 'Accessible Design', detail: 'High-contrast readable design in English and Hindi.' },
      { label: 'Patient Portal', detail: 'Dedicated account access for slips, reschedules, and updates.' },
      { label: 'Continuous Feedback', detail: 'Real patient input shapes service improvements.' },
    ],
    paragraphs: [
      'As Sunand Hospital adds confirmed specialists and hospital-approved facilities, every detail updates live from our unified Administration Console.',
    ],
    ctaPrimary: { label: 'Contact Sunand Hospital', to: '/contact' },
    ctaSecondary: { label: 'Explore Careers', to: '/careers' },
  },
  {
    slug: 'faq',
    navLabel: 'Hospital FAQs',
    eyebrow: 'Common Questions · Sunand Hospital',
    title: 'Hospital Frequently Asked Questions',
    subtitle:
      'Clear answers about Sunand Hospital booking requests, configurable specialities, and portal accounts.',
    image: IMG_RECEPTION,
    imageAlt: 'Sunand Hospital front desk',
    highlights: [
      { label: 'Brand & Tagline', detail: 'Sunand Hospital — "Care That Puts You First."' },
      { label: 'Booking Reference', detail: 'Online requests create an SH-YYYYMMDD-XXXX reference (PENDING).' },
      { label: 'Confirmation Rule', detail: 'Unconfirmed specialities and sample doctors are clearly labelled.' },
      { label: 'Support Channel', detail: 'Send enquiries anytime via our Contact page.' },
    ],
    paragraphs: [
      'Q: How do online appointment requests work? A: Submitting a request assigns an SH-YYYYMMDD-XXXX reference in PENDING state until Reception reviews availability and issues confirmation.',
      'Q: Why are certain specialities or profiles labelled Configurable or Demo? A: Sunand Hospital only advertises departments, facilities, doctors, and contact details as active once confirmed by hospital management.',
      'Q: Can I check or reschedule my appointment online? A: Yes, visit /appointments/status with your SH reference and registered phone number.',
    ],
    ctaPrimary: { label: 'Track SH Appointment', to: '/appointments/status' },
    ctaSecondary: { label: 'Appointment Booking FAQs', to: '/appointments/faq' },
  },
];

export default function AboutPage({ defaultSection }: { defaultSection?: string }) {
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();
  const { settings } = useHospital();
  const resolvedSlug = section === 'mission-vision' ? 'vision-mission' : section || defaultSection || 'overview';
  const active = ABOUT_SECTIONS.find((s) => s.slug === resolvedSlug) || ABOUT_SECTIONS[0];
  const isRoot = !section && !defaultSection;
  const cleanPhoneHref = settings?.phone?.replace(/[^\d+]/g, '');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <SeoHead
        title={`${active.title} | ${settings?.hospitalName || 'Sunand Hospital'}`}
        description={active.subtitle}
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs
        items={
          isRoot
            ? [{ label: 'About Sunand Hospital' }]
            : defaultSection === 'faq'
            ? [{ label: 'Hospital FAQs' }]
            : [{ label: 'About', to: '/about' }, { label: active.navLabel }]
        }
      />

      <div className="lg:hidden mb-6">
        <label htmlFor="about-section-select" className="block text-xs font-bold text-[#12365B] mb-1.5">
          About Section
        </label>
        <select
          id="about-section-select"
          value={active.slug}
          onChange={(e) => {
            const next = e.target.value;
            navigate(next === 'overview' ? '/about' : `/about/${next}`);
          }}
          className="w-full min-h-[44px] px-3.5 py-2.5 text-sm font-medium bg-white border border-slate-200 rounded-lg text-[#12365B]"
        >
          {ABOUT_SECTIONS.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.navLabel}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 bg-white rounded-xl border border-slate-200 p-4 lg:sticky lg:top-24">
          <p className="text-xs font-bold text-[#12365B] px-2.5 mb-2">About Sunand Hospital</p>
          <nav aria-label="About sections" className="space-y-1">
            {ABOUT_SECTIONS.map((item) => {
              const target = item.slug === 'overview' ? '/about' : `/about/${item.slug}`;
              const isCurrent = item.slug === active.slug;
              return (
                <Link
                  key={item.slug}
                  to={target}
                  className={`block px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    isCurrent
                      ? 'bg-[#12365B] text-white'
                      : 'text-[#192C43] hover:bg-[#F4F8FC] hover:text-[#2878B9]'
                  }`}
                >
                  {item.navLabel}
                </Link>
              );
            })}
          </nav>

          <div className="mt-5 pt-4 border-t border-slate-100 px-2 space-y-2 text-xs text-[#4A627D]">
            <p className="font-bold text-[#12365B] flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#2878B9]" aria-hidden="true" />
              {settings?.hospitalName || 'Sunand Hospital'}
            </p>
            <p className="flex items-start gap-1.5 leading-relaxed">
              <MapPin className="w-3.5 h-3.5 text-[#16A6A1] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {settings?.detailsConfirmed && settings.addressLine1
                  ? `${settings.addressLine1}${settings.cityStatePin ? `, ${settings.cityStatePin}` : ''}`
                  : 'Official address published once confirmed by management'}
              </span>
            </p>
            {settings?.detailsConfirmed && cleanPhoneHref ? (
              <a
                href={`tel:${cleanPhoneHref}`}
                className="inline-flex items-center gap-1.5 font-semibold text-[#12365B] hover:text-[#2878B9] tabular-nums"
              >
                <Phone className="w-3.5 h-3.5 text-[#16A6A1]" aria-hidden="true" />
                {settings.phone}
              </a>
            ) : (
              <p className="text-[11px] text-[#4A627D]">Helpline pending confirmation</p>
            )}
          </div>
        </aside>

        <div className="lg:col-span-8 xl:col-span-9 space-y-8">
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
                <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9] mb-2">{active.eyebrow}</p>
                <h1
                  className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#12365B] mb-3"
                  style={{ textWrap: 'balance' }}
                >
                  {active.title}
                </h1>
                <p className="text-sm sm:text-base text-[#4A627D] leading-relaxed mb-6">{active.subtitle}</p>
                <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3">
                  <Link
                    to={active.ctaPrimary.to}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg transition-colors"
                  >
                    {active.ctaPrimary.label}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    to={active.ctaSecondary.to}
                    className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#12365B] border border-slate-200 rounded-lg hover:bg-[#F4F8FC]"
                  >
                    {active.ctaSecondary.label}
                  </Link>
                </div>
              </div>
              <div className="md:col-span-5 min-h-[220px] bg-slate-100">
                <HospitalImage src={active.image} alt={active.imageAlt} className="w-full h-full object-cover" />
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {active.highlights.map((h) => (
              <div key={h.label} className="bg-white p-5 rounded-xl border border-slate-200">
                <p className="text-xs font-bold text-[#2878B9] mb-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A6A1] shrink-0" aria-hidden="true" />
                  {h.label}
                </p>
                <p className="text-sm text-[#192C43] leading-relaxed">{h.detail}</p>
              </div>
            ))}
          </section>

          <section className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 space-y-4">
            <h2 className="text-xl font-bold text-[#12365B]">Overview</h2>
            <div className="space-y-4 text-sm sm:text-base text-[#192C43]/90 leading-relaxed">
              {active.paragraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="pt-5 mt-5 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#4A627D]">
              <div className="p-4 bg-[#F4F8FC] rounded-lg border border-slate-200 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#2878B9] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold text-[#12365B] mb-1">Honest Disclosure Policy</p>
                  <p>
                    Sunand Hospital never fabricates medical credentials, accreditations, patient ratings, or unconfirmed institutional history.
                  </p>
                </div>
              </div>
              <div className="p-4 bg-[#F4F8FC] rounded-lg border border-slate-200 flex items-start gap-2.5">
                <HeartHandshake className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold text-[#12365B] mb-1">Central Administration Control</p>
                  <p>
                    Confirmed departments, doctor rosters, facilities, and hospital contact details are published through the Super Admin Console.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
