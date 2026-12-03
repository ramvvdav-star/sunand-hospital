import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Download, FileText, Phone, ShieldCheck } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';

interface CareSection {
  slug: string;
  label: string;
  eyebrow: string;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets: string[];
  ctaLabel?: string;
  ctaTo?: string;
}

const CARE_SECTIONS: CareSection[] = [
  {
    slug: 'guide',
    label: 'Patient Guide',
    eyebrow: 'Patient Care Hub · Section 01 of 20',
    title: 'General Patient Guide',
    summary: 'Arrival, identification, prescription review, and front-desk orientation details for visitors at Sunand Hospital.',
    paragraphs: [
      'Welcome to Sunand Hospital. Whether arriving for an outpatient consultation, preventive checkup, or follow-up review, our reception and patient support team aims to make every step calm and clear.',
      'Please arrive 15 minutes before your confirmed consultation slot carrying valid photo identification, previous medical records, active medication lists, and your SH booking reference number.',
    ],
    bullets: [
      'Carry government-issued photo ID for registration and billing accuracy.',
      'Bring a clear list of ongoing daily medicines, dosages, and known allergies.',
      'Confirm consultant availability via the Sunand Hospital Reception Desk.',
      'Assistance is available in English and Hindi.',
    ],
    ctaLabel: 'Book an Appointment Request',
    ctaTo: '/book-appointment',
  },
  {
    slug: 'opd-visit-process',
    label: 'OPD Visit Process',
    eyebrow: 'Outpatient Workflow · Section 02 of 20',
    title: 'Outpatient (OPD) Visit Process',
    summary: 'Step-by-step outpatient registration, queue token check, specialist consultation, and follow-up scheduling.',
    paragraphs: [
      'Patients with confirmed online slots present their SH-YYYYMMDD-XXXX reference at Reception to collect their queue token. Walk-in visitors are accommodated sequentially as slots allow.',
      'After consultation, follow-up instructions, investigation orders, or appointment slips are clarified clearly before departure.',
    ],
    bullets: [
      'Step 1: Check in at Reception with your SH booking reference.',
      'Step 2: Vital signs check when advised prior to seeing the doctor.',
      'Step 3: Attentive medical consultation and review of prior test reports.',
      'Step 4: Next-step and follow-up coordination at the desk.',
    ],
  },
  {
    slug: 'admission-process',
    label: 'Admission Process',
    eyebrow: 'Inpatient Orientation · Section 03 of 20',
    title: 'Admission Guidance',
    summary: 'Checklist and orientation notes for planned or medically advised admissions once inpatient rooms are confirmed.',
    paragraphs: [
      'Admissions follow clinical evaluation by a treating doctor. Reception and admissions staff help verify photo IDs, room categories, and written orientation disclosures.',
      'General ward policies, visiting timings, and billing policies are reviewed transparently with the family.',
    ],
    bullets: [
      'Treating clinician admission advice or clinical note.',
      'Government photo ID for patient and primary attendant.',
      'Signed general inpatient consent and tariff orientation.',
      'Nursing orientation on room transfer.',
    ],
    ctaLabel: 'Download Admission Checklist (TXT)',
    ctaTo: '/patient-care/downloads',
  },
  {
    slug: 'discharge-process',
    label: 'Discharge Process',
    eyebrow: 'Inpatient Completion · Section 04 of 20',
    title: 'Discharge Process Guide',
    summary: 'Understanding medical clearance, discharge summary preparation, medication review, and follow-up booking.',
    paragraphs: [
      'Once the treating doctor confirms readiness for discharge, the clinical and nursing teams prepare your written summary, assemble original films/reports, and explain take-home instructions.',
    ],
    bullets: [
      'Formal discharge clearance issued by the consulting doctor.',
      'Itemised bill settled at the billing desk with official receipt.',
      'Medication doses, meal timing, and warning signs explained clearly.',
      'Follow-up visit date confirmed prior to departure.',
    ],
  },
  {
    slug: 'visitor-guidelines',
    label: 'Visitor Guidelines',
    eyebrow: 'Patient Rest & Hygiene · Section 05 of 20',
    title: 'Visitor & Attendant Guidelines',
    summary: 'Quiet corridor etiquette and infection-prevention practices helping all patients rest comfortably.',
    paragraphs: [
      'Calm, hygienic spaces promote recovery. We encourage limiting bedside crowding, silencing mobile ringtones, and using hand sanitiser stations on entry and exit.',
    ],
    bullets: [
      'Follow hospital visiting hours confirmed by Reception.',
      'Limit bedside visitors to avoid noise and crowding.',
      'Postpone visiting if experiencing fever, cough, or cold symptoms.',
    ],
  },
  {
    slug: 'patient-rights',
    label: 'Patient Rights',
    eyebrow: 'Ethical Care Charter · Section 06 of 20',
    title: 'Patient Rights Charter',
    summary: 'Sunand Hospital commitments to dignity, confidentiality, informed choice, and clear communication.',
    paragraphs: [
      'Every patient at Sunand Hospital has the right to respectful, non-discriminatory medical attention, visual and conversational privacy, and confidential medical record stewardship.',
    ],
    bullets: [
      'Respectful, compassionate treatment regardless of background.',
      'Plain-language explanation before signing any procedural consent.',
      'Confidential handling of clinical conversations and records.',
      'Clear grievance and feedback submission without hesitation.',
    ],
  },
  {
    slug: 'patient-responsibilities',
    label: 'Patient Responsibilities',
    eyebrow: 'Shared Care Partnership · Section 07 of 20',
    title: 'Patient & Attendant Responsibilities',
    summary: 'How accurate health history, mutual courtesy, and punctuality keep care safe for all visitors.',
    paragraphs: [
      'Safe medical assessment relies on transparent sharing of symptom timelines, drug allergies, surgeries, and active medications.',
    ],
    bullets: [
      'Share complete medical, surgical, and medication allergy history.',
      'Inform Reception promptly if cancelling or rescheduling an appointment.',
      'Respect quiet zones, sanitisation stations, and staff courtesy.',
    ],
  },
  {
    slug: 'billing-payment',
    label: 'Billing & Tariffs',
    eyebrow: 'Financial Transparency · Section 08 of 20',
    title: 'Billing & Payment Transparency',
    summary: 'Confirming active consultation charges, preventive panel tariffs, and official itemised receipts.',
    paragraphs: [
      'Consultation fees, package tariffs marked DEMO, and test prices remain subject to official desk confirmation. Patients are welcome to review estimates before proceeding with services.',
    ],
    bullets: [
      'Request clear fee information at the Reception Desk before services.',
      'Collect itemised official receipts for every settled payment.',
    ],
  },
  {
    slug: 'insurance',
    label: 'Insurance & Empanelment',
    eyebrow: 'Factual Notice · Section 09 of 20',
    title: 'Insurance & Cashless Notice',
    summary: 'Sunand Hospital does not advertise any unverified insurer, TPA, or corporate empanelments.',
    paragraphs: [
      'IMPORTANT NOTICE: Sunand Hospital makes no unverified claim regarding TPA, private insurer, or government scheme empanelment on this site. Please verify active cashless arrangements directly with hospital administration before admission.',
    ],
    bullets: [
      'Never assume website templates imply active cashless tie-ups.',
      'Confirm policy pre-authorisation directly with Reception and your insurer.',
    ],
  },
  {
    slug: 'consent-records',
    label: 'Consent & Medical Records',
    eyebrow: 'Privacy & Access · Section 10 of 20',
    title: 'Consent & Medical Records Access',
    summary: 'Difference between online scheduling consent and formal in-person clinical consent.',
    paragraphs: [
      'Consent ticked during online appointment booking applies strictly to scheduling coordination. Clinical procedures and admissions require separate in-person informed consent explained by your doctor.',
    ],
    bullets: [
      'Online consent covers appointment scheduling messages only.',
      'Medical record copies require valid patient ID or written authorisation.',
    ],
    ctaLabel: 'Download Records Request Form',
    ctaTo: '/patient-care/downloads',
  },
  {
    slug: 'safety-hygiene',
    label: 'Safety & Hygiene',
    eyebrow: 'Clean Environment · Section 11 of 20',
    title: 'Safety & Hygiene Standards',
    summary: 'Hand sanitisation, mask courtesy during respiratory illness, and clean corridor practices.',
    paragraphs: [
      'Keeping shared hospital areas clean protects infants, expectant mothers, older adults, and patients with lowered immunity.',
    ],
    bullets: [
      'Use sanitiser dispensers at entry doors and consultation bays.',
      'Wear a protective mask if experiencing cough or sore throat.',
      'Keep walkways clear for wheelchairs and patient transport.',
    ],
  },
  {
    slug: 'emergency-preparedness',
    label: 'Urgent Care Guidance',
    eyebrow: 'Immediate Care Notice · Section 12 of 20',
    title: 'Urgent & Emergency Guidance',
    summary: 'Why sudden severe symptoms should never wait for online appointment confirmation.',
    paragraphs: [
      'Online booking creates a PENDING request for planned outpatient review. Do NOT wait for online slot confirmation during sudden chest pain, severe breathlessness, acute trauma, heavy bleeding, or loss of consciousness—seek immediate emergency medical care right away.',
    ],
    bullets: [
      'Online appointment booking is strictly for planned consultations.',
      'Seek immediate emergency attention for severe or sudden symptoms.',
    ],
  },
  {
    slug: 'prescription-handling',
    label: 'Prescription Safety',
    eyebrow: 'Medication Clarity · Section 13 of 20',
    title: 'Prescription & Medication Handling',
    summary: 'Checking medicine strengths, meal timing, and follow-up duration before leaving.',
    paragraphs: [
      'Review written or printed prescriptions calmly before leaving the clinic to confirm dosage, meal timing, and duration.',
    ],
    bullets: [
      'Double-check tablet/syrup strength and frequency.',
      'Never discontinue long-term medicines without medical review.',
    ],
  },
  {
    slug: 'report-collection',
    label: 'Report Review Guide',
    eyebrow: 'Diagnostics Coordination · Section 14 of 20',
    title: 'Diagnostic Report Review Guidance',
    summary: 'Bringing organised investigation reports for accurate clinical interpretation.',
    paragraphs: [
      'Keep laboratory sheets and imaging films organised chronologically. Normal ranges vary by age and context, so always review findings with a qualified physician.',
    ],
    bullets: [
      'Bring original printed reports and imaging CDs/films.',
      'Confirm any fasting requirements before blood sample collection.',
    ],
  },
  {
    slug: 'followup-guide',
    label: 'Follow-up Consultations',
    eyebrow: 'Continuity of Care · Section 15 of 20',
    title: 'Follow-Up Consultation Guide',
    summary: 'Booking and preparing for follow-up visits across all Sunand Hospital specialities.',
    paragraphs: [
      'Choose "Follow-up" in our booking form when returning with requested lab reports, monitoring logs, or recovery feedback.',
    ],
    bullets: [
      'Carry recent home blood pressure or glucose records if tracking chronic care.',
      'Select Follow-up Consultation Type when booking online.',
    ],
    ctaLabel: 'Book Follow-up Appointment',
    ctaTo: '/book-appointment',
  },
  {
    slug: 'outstation-support',
    label: 'Family & Companion Support',
    eyebrow: 'Visitor Readiness · Section 16 of 20',
    title: 'Family & Companion Support Guide',
    summary: 'Coordinating travel, documents, and confirmed slot timings smoothly before departing home.',
    paragraphs: [
      'Always verify your SH booking status on our website before travelling so you know your confirmed time slot and queue token.',
    ],
    bullets: [
      'Verify booking status online at /appointments/status.',
      'Bring prior prescriptions, test files, and identification.',
    ],
    ctaLabel: 'Check SH Booking Status',
    ctaTo: '/appointments/status',
  },
  {
    slug: 'senior-citizen-assistance',
    label: 'Senior Citizen Support',
    eyebrow: 'Accessible Care · Section 17 of 20',
    title: 'Senior Citizen Assistance',
    summary: 'Seated waiting support, wheelchair desk assistance, and medication pouch reviews.',
    paragraphs: [
      'Senior visitors and patients with limited mobility may request wheelchair support and front-desk assistance upon arrival.',
    ],
    bullets: [
      'Inform Reception on arrival if wheelchair assistance is helpful.',
      'Bring full medication pouches, spectacles, and hearing aids.',
    ],
  },
  {
    slug: 'feedback-grievance',
    label: 'Feedback & Suggestions',
    eyebrow: 'Patient Voice · Section 18 of 20',
    title: 'Feedback & Patient Support Desk',
    summary: 'Sharing honest feedback directly with Sunand Hospital administration.',
    paragraphs: [
      'Patient experiences guide how we improve waiting comfort, clarity, and coordination. Submit feedback privately through our Contact form or signed-in Patient Portal.',
    ],
    bullets: [
      'Feedback is reviewed privately by hospital administration.',
      'Testimonials are published only with explicit patient consent.',
    ],
    ctaLabel: 'Share Feedback',
    ctaTo: '/contact',
  },
  {
    slug: 'faqs',
    label: 'Patient Care FAQs',
    eyebrow: 'Quick Answers · Section 19 of 20',
    title: 'Patient Care Frequently Asked Questions',
    summary: 'Practical answers about SH booking tracking, language options, and patient accounts.',
    paragraphs: [
      'Common operational answers for visitors using Sunand Hospital’s online scheduling and guide system.',
    ],
    bullets: [
      'Q: Does submitting online immediately lock my slot? — Requests enter PENDING until Reception confirms.',
      'Q: Can I track or reschedule without logging in? — Yes, using your SH reference and phone at /appointments/status.',
      'Q: Is the site available in Hindi? — Yes, use the EN / हिंदी toggle in the top header.',
    ],
    ctaLabel: 'Appointment FAQs',
    ctaTo: '/appointments/faq',
  },
  {
    slug: 'downloads',
    label: 'Download Centre (7 Forms)',
    eyebrow: 'Printable Templates · Section 20 of 20',
    title: 'Download Centre — Sample Patient Checklists (7)',
    summary: 'Plain-text sample registration, appointment, admission, discharge, feedback, records, and consent sheets.',
    paragraphs: [
      'Download any template below for personal preparation before visiting Sunand Hospital. Official signed forms are issued at Reception.',
    ],
    bullets: [
      '7 plain-text (.TXT) checklists ready for instant download.',
      'Covers registration, booking, admission, discharge, feedback, records, and consent.',
    ],
  },
];

function buildForms(hospitalName: string, phoneText: string) {
  return [
    {
      id: 'sunand-patient-registration-form',
      title: '01. Patient Registration Template (Sample)',
      meta: 'TXT Template · OPD Check-In',
      content: `${hospitalName.toUpperCase()} — SAMPLE PATIENT REGISTRATION TEMPLATE\n${phoneText}\n\nFull Name: _______________________________________\nAge / DOB: ___________________   Gender: _____________\nPhone Number: _________________   Email (Optional): _______________\nAddress: ___________________________________________________________\nEmergency Contact: _________________________________________________\nAllergies / Current Medications: _____________________________________\n\nNote: Sample template for visitor preparation. Official registration is completed at Reception.`,
    },
    {
      id: 'sunand-appointment-request-sheet',
      title: '02. Offline Appointment Request Sheet (Sample)',
      meta: 'TXT Template · Consultation Request',
      content: `${hospitalName.toUpperCase()} — APPOINTMENT REQUEST SHEET\nSpeciality: _______________________   Preferred Doctor (or Any): ______________\nPreferred Date: ___________________   Preferred Time: ________________________\nConsultation Type: [ ] New Consultation   [ ] Follow-up\nPatient Name: _____________________   Phone: _________________________________\nReason for Visit: ___________________________________________________________`,
    },
    {
      id: 'sunand-admission-checklist',
      title: '03. Admission Preparation Checklist (Sample)',
      meta: 'TXT Checklist · Pre-Admission',
      content: `${hospitalName.toUpperCase()} — ADMISSION PREPARATION CHECKLIST\n[ ] Treating Doctor Admission Note\n[ ] Photo ID (Patient & Primary Attendant)\n[ ] Prior Prescriptions, Lab Reports & Scans\n[ ] Written List of Daily Medicines & Allergies\n[ ] SH Booking Reference (SH-YYYYMMDD-XXXX) if applicable\n[ ] Confirm tariff and policies directly at Reception`,
    },
    {
      id: 'sunand-discharge-checklist',
      title: '04. Discharge & Go-Home Checklist (Sample)',
      meta: 'TXT Checklist · Post-Stay',
      content: `${hospitalName.toUpperCase()} — DISCHARGE CHECKLIST\n[ ] Signed Discharge Summary collected\n[ ] Original investigation reports & films returned\n[ ] Itemised bill reviewed and official receipt collected\n[ ] Take-home medication schedule understood\n[ ] Follow-up appointment date noted`,
    },
    {
      id: 'sunand-patient-feedback-form',
      title: '05. Patient Feedback & Suggestion Sheet (Sample)',
      meta: 'TXT Template · Quality & Support',
      content: `${hospitalName.toUpperCase()} — PATIENT FEEDBACK & SUGGESTION FORM\nDate of Visit: _________________   Department: ___________________\nReception & Guidance: [ ] Excellent  [ ] Good  [ ] Needs Improvement\nCleanliness & Comfort: [ ] Excellent  [ ] Good  [ ] Needs Improvement\nComments: ____________________________________________________________`,
    },
    {
      id: 'sunand-medical-records-request',
      title: '06. Medical Records Request Form (Sample)',
      meta: 'TXT Template · Records Access',
      content: `${hospitalName.toUpperCase()} — MEDICAL RECORDS REQUEST FORM\nPatient Name: _______________________   Visit Reference: _______________\nVisit Dates: ________________________   Phone: _________________________\nRequested Documents: [ ] Summary  [ ] Lab Reports  [ ] Billing Copy\nSignature: __________________________   Date: __________________________`,
    },
    {
      id: 'sunand-general-consent-info',
      title: '07. General Consent Information Sheet (Sample)',
      meta: 'TXT Summary · Patient Rights',
      content: `${hospitalName.toUpperCase()} — GENERAL CONSENT INFORMATION SHEET\n1. Online Booking Consent applies strictly to scheduling coordination.\n2. Clinical Consent is obtained in person after discussion with your treating doctor.\n3. Patients may always ask questions about purpose, benefits, risks, and alternatives.`,
    },
  ];
}

export default function PatientCarePage() {
  const { sectionSlug } = useParams<{ sectionSlug?: string }>();
  const { settings } = useHospital();
  const navigate = useNavigate();

  const resolvedSlug = sectionSlug === 'patient-guide' ? 'guide' : sectionSlug || 'guide';
  const active = CARE_SECTIONS.find((s) => s.slug === resolvedSlug) || CARE_SECTIONS[0];

  const hospitalName = settings?.hospitalName || 'Sunand Hospital';
  const helplineText =
    settings?.detailsConfirmed && settings.phone
      ? `Helpline: ${settings.phone}`
      : 'Contact details pending confirmation by hospital management';
  const forms = buildForms(hospitalName, helplineText);

  const triggerDownload = (filename: string, body: string) => {
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const cleanPhoneHref = settings?.phone?.replace(/[^\d+]/g, '');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`${active.title} | Patient Care — ${hospitalName}`}
        description={active.summary}
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs
        items={
          sectionSlug
            ? [{ label: 'Patient Care', to: '/patient-care' }, { label: active.label }]
            : [{ label: 'Patient Care' }]
        }
      />

      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-[#2878B9] mb-2">
          Patient Care Hub · 20 Guides &amp; 7 Printable Checklists
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-3" style={{ textWrap: 'balance' }}>
          Patient Care &amp; Support Guidelines
        </h1>
        <p className="text-sm sm:text-base text-[#4A627D] max-w-3xl">
          Structured orientation covering outpatient visits, patient rights, visitor guidelines, billing clarity, urgent guidance, and 7 downloadable TXT preparation templates.
        </p>
      </div>

      <div className="lg:hidden mb-6">
        <label className="block text-xs font-semibold text-[#12365B] mb-1.5">Jump to Guide (20)</label>
        <select
          value={active.slug}
          onChange={(e) => navigate(e.target.value === 'guide' ? '/patient-care' : `/patient-care/${e.target.value}`)}
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg font-medium text-[#12365B]"
        >
          {CARE_SECTIONS.map((s, idx) => (
            <option key={s.slug} value={s.slug}>
              {String(idx + 1).padStart(2, '0')}. {s.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3 bg-white rounded-xl border border-slate-200 p-3 lg:sticky lg:top-24 max-h-[80vh] overflow-y-auto">
          <p className="text-xs font-bold text-[#12365B] px-2.5 py-1.5 mb-1">20 Patient Guides</p>
          <nav aria-label="Patient Care Guides" className="space-y-0.5">
            {CARE_SECTIONS.map((item, idx) => {
              const target = item.slug === 'guide' ? '/patient-care' : `/patient-care/${item.slug}`;
              const isCurrent = item.slug === active.slug;
              return (
                <Link
                  key={item.slug}
                  to={target}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                    isCurrent
                      ? 'bg-[#12365B] text-white font-semibold'
                      : 'text-[#192C43] hover:bg-[#F4F8FC] hover:text-[#2878B9]'
                  }`}
                >
                  <span className="tabular-nums opacity-70">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="lg:col-span-8 xl:col-span-9 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#2878B9] mb-1 tabular-nums">{active.eyebrow}</p>
              <h2 className="text-2xl font-bold text-[#12365B]" style={{ textWrap: 'balance' }}>
                {active.title}
              </h2>
              <p className="text-sm text-[#4A627D] mt-2 leading-relaxed">{active.summary}</p>
            </div>

            <div className="space-y-3 text-sm sm:text-base text-[#192C43]/90 leading-relaxed pt-2 border-t border-slate-100">
              {active.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="p-5 bg-[#F4F8FC] rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-[#12365B] mb-3">Key Points &amp; Guidance</h3>
              <ul className="space-y-2 text-sm text-[#192C43]/85">
                {active.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {active.slug === 'downloads' && (
              <div className="pt-2">
                <h3 className="text-base font-bold text-[#12365B] mb-4">All 7 Downloadable Checklists (.TXT)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {forms.map((g) => (
                    <div
                      key={g.id}
                      className="p-5 bg-[#F4F8FC] rounded-xl border border-slate-200 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs text-[#4A627D] mb-1 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-[#2878B9]" aria-hidden="true" />
                          {g.meta}
                        </p>
                        <h4 className="text-sm font-bold text-[#12365B]">{g.title}</h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => triggerDownload(g.id, g.content)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        Download Template
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-3">
                {active.ctaLabel && active.ctaTo && (
                  <Link
                    to={active.ctaTo}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg"
                  >
                    {active.ctaLabel}
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                )}
                {settings?.detailsConfirmed && cleanPhoneHref ? (
                  <a
                    href={`tel:${cleanPhoneHref}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#12365B] border border-slate-200 rounded-lg hover:bg-[#F4F8FC] tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#16A6A1]" aria-hidden="true" />
                    Helpdesk: {settings.phone}
                  </a>
                ) : (
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-[#12365B] border border-slate-200 rounded-lg hover:bg-[#F4F8FC]"
                  >
                    Contact Helpdesk
                  </Link>
                )}
              </div>
              {active.slug !== 'downloads' && (
                <Link to="/patient-care/downloads" className="text-xs font-semibold text-[#2878B9]">
                  Open Download Centre (7 Forms) →
                </Link>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-start gap-3 text-xs text-[#4A627D]">
            <ShieldCheck className="w-4 h-4 text-[#2878B9] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Policy Disclosure:</strong> Operational guides and sample checklists above are maintained by {hospitalName} and remain subject to official desk confirmation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
