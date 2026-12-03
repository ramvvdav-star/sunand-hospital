import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';

interface LegalDocProps {
  title: string;
  updated?: string;
  paragraphs: string[];
}

function LegalShell({ title, updated = 'December 2026', paragraphs }: LegalDocProps) {
  const { settings } = useHospital();
  const hospitalName = settings?.hospitalName || 'Sunand Hospital';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`${title} | ${hospitalName}`}
        description={`${title} for ${hospitalName}. Operational policy template subject to hospital management confirmation.`}
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Legal' }, { label: title }]} />
      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-10 space-y-5">
        <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Draft Policy — Subject to Hospital Management Review:</strong> This document is an operational policy template prepared for {hospitalName} and may be updated by authorised administration.
          </p>
        </div>
        <p className="text-xs text-[#4A627D]">
          {hospitalName} ({settings?.shortName || 'Sunand'}) · Updated {updated}
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#12365B]">{title}</h1>
        <div className="space-y-4 text-sm text-[#192C43]/90 leading-relaxed pt-2">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  const { settings } = useHospital();
  const hospitalName = settings?.hospitalName || 'Sunand Hospital';
  const confirmedAddress = settings?.detailsConfirmed
    ? [settings.addressLine1, settings.addressLine2, settings.cityStatePin].filter(Boolean).join(', ')
    : 'verified campus address pending publication';

  return (
    <LegalShell
      title="Privacy Policy"
      paragraphs={[
        `${hospitalName} (${confirmedAddress}) respects visitor and patient privacy.`,
        'Information entered through appointment requests, career forms, newsletter subscriptions, or enquiry forms is used solely to coordinate requested services and hospital communication.',
        'Sensitive patient records are never stored in browser localStorage or sessionStorage. Authenticated portal sessions use memory-bound access tokens.',
      ]}
    />
  );
}

export function TermsPage() {
  const { settings } = useHospital();
  const hospitalName = settings?.hospitalName || 'Sunand Hospital';

  return (
    <LegalShell
      title="Terms and Conditions"
      paragraphs={[
        `By accessing this digital platform for ${hospitalName}, you acknowledge that clearly marked demonstration profiles, sample timings, sample packages, and educational articles are illustrative content editable by hospital management.`,
        'Submitting an online appointment request generates a PENDING SH reference and does not constitute a confirmed consultation until approved by authorised reception staff.',
      ]}
    />
  );
}

export function MedicalDisclaimerPage() {
  const { settings } = useHospital();
  const phoneNote =
    settings?.detailsConfirmed && settings?.phone
      ? `call ${settings.phone} or seek immediate in-person medical care.`
      : 'seek immediate in-person medical care or contact local emergency services.';

  return (
    <LegalShell
      title="Medical Disclaimer"
      paragraphs={[
        'Content published in the Health Awareness Library, medical service guides, and patient care sections is provided for general informational and preventive education purposes.',
        `Nothing on this website constitutes medical diagnosis, treatment advice, or an unverified clinical claim. In urgent or emergency situations, ${phoneNote}`,
      ]}
    />
  );
}

export function CancellationPolicyPage() {
  const { settings } = useHospital();
  const phoneClause =
    settings?.detailsConfirmed && settings?.phone ? ` or by calling ${settings.phone}` : '';

  return (
    <LegalShell
      title="Appointment Cancellation & Rescheduling Policy"
      paragraphs={[
        `Patients may request cancellation or rescheduling online using their SH booking reference number and registered phone number at /appointments/status${phoneClause}.`,
        'Reschedule requests enter RESCHEDULE_REQUESTED status and remain subject to slot availability and reception confirmation.',
      ]}
    />
  );
}

export function CookiePolicyPage() {
  return (
    <LegalShell
      title="Cookie Policy"
      paragraphs={[
        'This application minimises browser storage use and keeps authenticated session tokens strictly in application memory.',
        'Optional analytics scripts load only when explicitly configured by hospital administrators.',
      ]}
    />
  );
}

export function AccessibilityPage() {
  const { settings } = useHospital();
  const hospitalName = settings?.hospitalName || 'Sunand Hospital';
  const contactClause =
    settings?.detailsConfirmed && settings?.phone
      ? ` please contact our reception desk at ${settings.phone}.`
      : ' please reach out through our Contact Us enquiry form.';

  return (
    <LegalShell
      title="Accessibility Statement"
      paragraphs={[
        `${hospitalName} strives to align its digital platform with WCAG AA contrast, semantic landmarks, keyboard navigation focus indicators, and clear bilingual (English & Hindi) typography.`,
        `If you encounter an accessibility barrier,${contactClause}`,
      ]}
    />
  );
}

export function PatientConsentPage() {
  const { settings } = useHospital();
  const hospitalName = settings?.hospitalName || 'Sunand Hospital';

  return (
    <LegalShell
      title="Patient Consent Information"
      paragraphs={[
        `During online appointment booking with ${hospitalName}, explicit consent is requested before logging your contact details, optional age/gender, and visit reason for reception coordination.`,
        'Clinical treatment consents are separate formal documents administered in person by authorised hospital clinicians prior to procedures or admission.',
      ]}
    />
  );
}

export function SitemapPage() {
  const { departments, treatments, doctors, facilities, articles, settings } = useHospital();
  const hospitalName = settings?.hospitalName || 'Sunand Hospital';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`HTML Sitemap | ${hospitalName}`}
        description={`Complete navigation directory covering About sections, Specialities, Medical Services, Doctors, Facilities, Patient Guidelines, Health Packages, and Health Awareness articles at ${hospitalName}.`}
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'HTML Sitemap' }]} />
      <h1 className="text-3xl font-bold text-[#12365B] mb-8">{hospitalName} Sitemap</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 bg-white p-8 rounded-xl border border-slate-200 text-xs sm:text-sm">
        <div>
          <h2 className="font-bold text-[#12365B] mb-3">Main &amp; About Pages</h2>
          <ul className="space-y-1.5 text-[#2878B9]">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About {hospitalName}</Link></li>
            <li><Link to="/about/vision-mission">Vision &amp; Mission</Link></li>
            <li><Link to="/about/core-values">Core Values</Link></li>
            <li><Link to="/about/philosophy">Healthcare Philosophy</Link></li>
            <li><Link to="/about/leadership">Leadership</Link></li>
            <li><Link to="/about/infrastructure">Infrastructure Overview</Link></li>
            <li><Link to="/about/patient-commitment">Patient Commitment</Link></li>
            <li><Link to="/about/quality-safety">Quality &amp; Safety</Link></li>
            <li><Link to="/about/community-healthcare">Community Healthcare</Link></li>
            <li><Link to="/about/future-vision">Future Vision</Link></li>
            <li><Link to="/faqs">Hospital FAQs</Link></li>
          </ul>

          <h2 className="font-bold text-[#12365B] mt-6 mb-3">Appointments &amp; Services</h2>
          <ul className="space-y-1.5 text-[#2878B9]">
            <li><Link to="/treatments">Medical Services ({treatments.length})</Link></li>
            <li><Link to="/book-appointment">Book Appointment</Link></li>
            <li><Link to="/appointments/status">Check Booking Status</Link></li>
            <li><Link to="/appointments/reschedule">Reschedule Appointment</Link></li>
            <li><Link to="/appointments/cancel">Cancel Appointment</Link></li>
            <li><Link to="/appointments/faq">Appointment FAQs</Link></li>
            <li><Link to="/health-packages">Health Packages</Link></li>
            <li><Link to="/health-packages/compare">Compare Health Packages</Link></li>
          </ul>

          <h2 className="font-bold text-[#12365B] mt-6 mb-3">Community &amp; Legal</h2>
          <ul className="space-y-1.5 text-[#2878B9]">
            <li><Link to="/patient-guidelines">Patient Guidelines (20 Guides)</Link></li>
            <li><Link to="/patient-care/downloads">Download Centre (7 Forms)</Link></li>
            <li><Link to="/news-events">News &amp; Seasonal Advisories</Link></li>
            <li><Link to="/gallery">Visual Gallery</Link></li>
            <li><Link to="/testimonials">Testimonials</Link></li>
            <li><Link to="/careers">Careers</Link></li>
            <li><Link to="/contact">Contact Us</Link></li>
            <li><Link to="/portal/login">Portals Sign In</Link></li>
            <li><Link to="/legal/privacy-policy">Privacy Policy</Link></li>
            <li><Link to="/legal/terms">Terms &amp; Conditions</Link></li>
            <li><Link to="/legal/medical-disclaimer">Medical Disclaimer</Link></li>
            <li><Link to="/legal/cancellation-policy">Cancellation Policy</Link></li>
            <li><Link to="/legal/cookie-policy">Cookie Policy</Link></li>
            <li><Link to="/legal/accessibility">Accessibility</Link></li>
            <li><Link to="/legal/patient-consent">Patient Consent</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-bold text-[#12365B] mb-3">Specialities ({departments.length})</h2>
          <ul className="space-y-1.5 text-[#2878B9]">
            {departments.map((d) => (
              <li key={d.id}><Link to={`/departments/${d.slug}`}>{d.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-bold text-[#12365B] mb-3">Doctors ({doctors.length})</h2>
          <ul className="space-y-1.5 text-[#2878B9]">
            {doctors.map((d) => (
              <li key={d.id}><Link to={`/doctors/${d.slug}`}>{d.name}</Link></li>
            ))}
          </ul>
          <h2 className="font-bold text-[#12365B] mt-6 mb-3">Facilities ({facilities.length})</h2>
          <ul className="space-y-1.5 text-[#2878B9]">
            {facilities.map((f) => (
              <li key={f.id}><Link to={`/facilities/${f.slug}`}>{f.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-bold text-[#12365B] mb-3">Health Awareness ({articles.length})</h2>
          <ul className="space-y-1.5 text-[#2878B9]">
            {articles.map((a) => (
              <li key={a.id}><Link to={`/blog/${a.slug}`}>{a.title}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
