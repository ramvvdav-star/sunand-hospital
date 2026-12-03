import React, { useState } from 'react';
import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';

export default function ContactPage() {
  const { departments, settings } = useHospital();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    enquiryType: 'General Enquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const hospitalName = settings?.hospitalName || 'Sunand Hospital';
  const confirmed = Boolean(settings?.detailsConfirmed);
  const fullAddress = [settings?.addressLine1, settings?.addressLine2, settings?.cityStatePin]
    .filter(Boolean)
    .join(', ');
  const safeMapEmbed =
    settings?.mapEmbedUrl && /^https:\/\//i.test(settings.mapEmbedUrl.trim())
      ? settings.mapEmbedUrl.trim()
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not send message.');
      setFeedback({
        ok: true,
        msg: `Your message has been logged for ${hospitalName} reception and administration review.`,
      });
      setForm({ name: '', phone: '', email: '', enquiryType: 'General Enquiry', message: '' });
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : 'Network error.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`Contact & Enquiries | ${hospitalName}`}
        description={`Contact ${hospitalName}, submit online patient enquiries, or view hospital desk hours and confirmed location details.`}
        schema={SUNAND_ORG_SCHEMA}
      />
      <Breadcrumbs items={[{ label: 'Contact Us' }]} />

      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2878B9] mb-2">
          Patient Support &amp; Enquiries
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-3">Contact {hospitalName}</h1>
        <p className="text-sm sm:text-base text-[#4A627D] max-w-2xl">
          Send an online enquiry to our patient support desk or view confirmed hospital contact information below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
            <h2 className="text-lg font-bold text-[#12365B]">Hospital Contact Information</h2>
            {confirmed ? (
              <div className="space-y-3 text-sm text-[#192C43]/90">
                {fullAddress && (
                  <p className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#2878B9] shrink-0 mt-1" aria-hidden="true" />
                    <span>
                      <strong>{hospitalName}</strong>
                      <br />
                      {fullAddress}
                    </span>
                  </p>
                )}
                {settings?.phone && (
                  <p className="flex items-center gap-3 tabular-nums">
                    <Phone className="w-4 h-4 text-[#2878B9] shrink-0" aria-hidden="true" />
                    <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="font-bold text-[#12365B] hover:text-[#2878B9]">
                      {settings.phone}
                    </a>
                  </p>
                )}
                {settings?.contactEmail && (
                  <p className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#2878B9] shrink-0" aria-hidden="true" />
                    <a href={`mailto:${settings.contactEmail}`} className="font-semibold text-[#12365B] hover:text-[#2878B9]">
                      {settings.contactEmail}
                    </a>
                  </p>
                )}
                {settings?.listedHours && (
                  <p className="flex items-start gap-3 text-xs text-[#4A627D]">
                    <Clock className="w-4 h-4 text-[#2878B9] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{settings.listedHours}</span>
                  </p>
                )}
              </div>
            ) : (
              <div className="p-4 bg-[#F4F8FC] rounded-lg border border-slate-200 text-xs text-[#4A627D] space-y-2 leading-relaxed">
                <p className="font-semibold text-[#12365B]">Contact Details Pending Management Verification</p>
                <p>
                  Confirmed hospital address, direct helpline phone number, official contact email, and visiting hours will appear here once updated and verified by {hospitalName} management in Admin Settings.
                </p>
                <p>You can still use the online enquiry form alongside this panel to send messages directly to our team.</p>
              </div>
            )}

            {confirmed && (settings?.phone || fullAddress) && (
              <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-3">
                {settings?.phone && (
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#2878B9] hover:bg-[#12365B] rounded-lg tabular-nums transition-colors"
                  >
                    Call {settings.phone}
                  </a>
                )}
                {fullAddress && (
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(`${hospitalName} ${fullAddress}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#12365B] border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    Open Map Directions
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="bg-[#12365B] text-white p-6 rounded-xl">
            <p className="text-xs font-semibold text-[#D6B56D] mb-1">Care That Puts You First.</p>
            <h2 className="text-lg font-bold mb-2">Patient Guidance &amp; Support</h2>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              {settings?.homepage?.contactSectionNote ||
                'For general consultation enquiries, appointment guidance, or feedback, submit our secure online form and our reception team will respond promptly.'}
            </p>
            {confirmed && settings?.phone && (
              <a
                href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                className="inline-block px-4 py-2 bg-[#16A6A1] hover:bg-[#2878B9] text-white text-xs font-semibold rounded-lg tabular-nums transition-colors"
              >
                Dial {settings.phone}
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-xl border border-slate-200">
          <h2 className="text-xl font-bold text-[#12365B] mb-1">Send an Enquiry</h2>
          <p className="text-xs text-[#4A627D] mb-6">
            Your message is saved securely for {hospitalName} reception and administration review.
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Full Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Phone Number</label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Enquiry Type</label>
                <select
                  value={form.enquiryType}
                  onChange={(e) => setForm({ ...form, enquiryType: e.target.value })}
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
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="How can our team assist you?"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            {feedback && (
              <p className={`text-xs font-semibold ${feedback.ok ? 'text-emerald-700' : 'text-rose-700'}`}>
                {feedback.msg}
              </p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto min-h-[46px] px-6 py-3 text-xs font-semibold text-white bg-[#2878B9] hover:bg-[#12365B] rounded-lg disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Sending...' : 'Submit Enquiry'}
            </button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-slate-200">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-[#12365B]">Location Map &amp; Directions</h2>
            <p className="text-xs text-[#4A627D]">
              {confirmed && fullAddress
                ? fullAddress
                : 'Location map embed activates automatically once management configures the verified map URL.'}
            </p>
          </div>

          {confirmed && safeMapEmbed ? (
            <div className="rounded-xl overflow-hidden border border-slate-200 h-64">
              <iframe
                title={`${hospitalName} Location Map`}
                src={safeMapEmbed}
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-[#F4F8FC] p-6 space-y-2 text-xs text-[#4A627D]">
              <p className="font-semibold text-[#12365B]">Directions &amp; Map Configuration</p>
              <p>
                {settings?.directionsNote ||
                  'Verified campus landmarks, public transit guidance, and map coordinates are pending management configuration.'}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="text-lg font-bold text-[#12365B] mb-1">Speciality Reference Directory</h2>
          <p className="text-xs text-[#4A627D] mb-4">
            {confirmed && settings?.phone ? (
              <>
                Main helpline: <span className="tabular-nums font-semibold text-[#2878B9]">{settings.phone}</span>
              </>
            ) : (
              'Desk routing labels editable by hospital management.'
            )}
          </p>
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 text-xs">
            {departments.map((d) => (
              <div key={d.id} className="py-2.5 flex items-center justify-between gap-2">
                <span className="font-medium text-[#12365B]">
                  {d.name}
                  {!d.confirmedByManagement && <span className="text-[#4A627D] font-normal"> · Proposed</span>}
                </span>
                <span className="text-[#4A627D] tabular-nums">{d.demoPhoneExt}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
