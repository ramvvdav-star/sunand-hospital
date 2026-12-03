import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, MapPin, Upload, X } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { HospitalImage } from '../components/Media';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';
import type { CareerOpening, GalleryItem } from '../shared/types';

export function NewsEventsPage() {
  const { newsEvents, settings } = useHospital();
  const [filter, setFilter] = useState<'All' | 'Announcement' | 'Awareness Camp' | 'Hospital Update' | 'Seasonal Advisory'>('All');

  const items = useMemo(
    () => (filter === 'All' ? newsEvents : newsEvents.filter((n) => n.kind === filter)),
    [newsEvents, filter]
  );

  const hospitalName = settings?.hospitalName || 'Sunand Hospital';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`News, Awareness Camps & Advisories | ${hospitalName}`}
        description={`Official community health notices, seasonal awareness updates, and hospital announcements for ${hospitalName}.`}
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'News & Advisories' }]} />

      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2878B9] mb-2">
          Hospital Bulletins · Managed via Administration CMS
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-3" style={{ textWrap: 'balance' }}>
          News, Updates &amp; Seasonal Advisories
        </h1>
        <p className="text-sm text-[#4A627D] max-w-2xl">
          Hospital announcements, public health awareness advisories, and camp notices managed by {hospitalName} administration.
        </p>
      </div>

      <div className="flex overflow-x-auto no-scrollbar sm:inline-flex gap-1 p-1 bg-slate-200/70 rounded-lg mb-8">
        {(['All', 'Announcement', 'Awareness Camp', 'Hospital Update', 'Seasonal Advisory'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            className={`shrink-0 whitespace-nowrap min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              filter === k ? 'bg-white text-[#12365B] shadow-sm' : 'text-[#4A627D]'
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-sm text-[#4A627D]">
          No published notices under this category currently.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((n) => (
            <div key={n.id} className="bg-white p-6 rounded-xl border border-slate-200 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#2878B9] font-semibold mb-2">
                  {n.kind} · {n.isDemo ? 'Illustrative Draft' : 'Official Update'}
                </p>
                <h2 className="text-lg font-bold text-[#12365B] mb-2">{n.title}</h2>
                <p className="text-sm text-[#192C43]/85 leading-relaxed mb-4">{n.summary}</p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-xs text-[#4A627D] space-y-1">
                <p className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#2878B9]" aria-hidden="true" />
                  <span>{n.dateLabel}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#2878B9]" aria-hidden="true" />
                  <span>{n.location}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const DEFAULT_GALLERY_CATS = [
  'Hospital Exterior',
  'Reception',
  'Consultation Rooms',
  'Patient Waiting Area',
  'Departments',
  'Hospital Facilities',
];

export function GalleryPage() {
  const { gallery, settings } = useHospital();
  const [category, setCategory] = useState<string>('All');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const categories = useMemo(() => {
    const merged = new Set([...DEFAULT_GALLERY_CATS, ...gallery.map((g) => g.category)]);
    return ['All', ...Array.from(merged)];
  }, [gallery]);

  const items = useMemo(
    () => (category === 'All' ? gallery : gallery.filter((g) => g.category === category)),
    [gallery, category]
  );

  const hospitalName = settings?.hospitalName || 'Sunand Hospital';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`Hospital Visual Gallery | ${hospitalName}`}
        description={`Illustrative healthcare architecture, reception, clinical care, consultation lounge, and facility gallery for ${hospitalName}.`}
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Visual Gallery' }]} />

      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2878B9] mb-2">
          Visual Environment · Editable via Admin Gallery CMS
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-3" style={{ textWrap: 'balance' }}>
          Hospital Visual Gallery
        </h1>
        <p className="text-sm sm:text-base text-[#4A627D] max-w-3xl">
          Representative healthcare imagery organised across exterior, reception, consultation, and patient care environments. Verified premises photographs can be uploaded and published by {hospitalName} management.
        </p>
      </div>

      <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 p-1.5 bg-slate-200/70 rounded-xl mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`shrink-0 min-h-[40px] px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              category === cat ? 'bg-white text-[#12365B] shadow-sm' : 'text-[#4A627D] hover:text-[#12365B]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightbox(item)}
            className="text-left group bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-[#2878B9]/60 transition-colors"
          >
            <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
              <HospitalImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4">
              <p className="text-xs text-[#2878B9] font-medium mb-1">
                {item.category} · {item.isDemo ? 'Representative Visual' : 'Hospital Photo'}
              </p>
              <h2 className="text-sm font-bold text-[#12365B] group-hover:text-[#2878B9] mb-1">{item.title}</h2>
              <p className="text-xs text-[#4A627D] line-clamp-2">{item.caption}</p>
            </div>
          </button>
        ))}
      </div>

      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/10] bg-slate-900">
              <HospitalImage src={lightbox.imageUrl} alt={lightbox.title} className="w-full h-full object-contain" />
            </div>
            <div className="p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#2878B9] font-semibold mb-1">
                  {lightbox.category} · {lightbox.isDemo ? 'Representative Image' : 'Verified Photo'}
                </p>
                <h2 className="text-base font-bold text-[#12365B]">{lightbox.title}</h2>
                <p className="text-xs text-[#4A627D] mt-1">{lightbox.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close lightbox"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-[#192C43] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function TestimonialsPage() {
  const { testimonials, settings } = useHospital();
  const hospitalName = settings?.hospitalName || 'Sunand Hospital';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`Patient Testimonials | ${hospitalName}`}
        description={`Genuine, consent-approved patient feedback and experiences shared at ${hospitalName}.`}
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Patient Testimonials' }]} />

      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2878B9] mb-2">
          Consent-Approved Patient Feedback · No Fabricated Reviews
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-3" style={{ textWrap: 'balance' }}>
          Patient Testimonials
        </h1>
        <p className="text-sm sm:text-base text-[#4A627D] max-w-3xl">
          We publish only genuine, consent-approved patient feedback reviewed by hospital administration. No fabricated testimonials or ratings are ever displayed.
        </p>
      </div>

      {testimonials.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-sm text-[#4A627D] max-w-3xl">
          Verified patient testimonials will appear here once submitted with patient consent and approved by {hospitalName} administration.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.id} className="bg-white p-6 rounded-xl border border-slate-200 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#4A627D] mb-2">
                  {t.visitArea} · {t.dateLabel} · {t.isDemo ? 'Illustrative Format' : 'Approved Feedback'}
                </p>
                <p className="text-sm text-[#192C43] leading-relaxed mb-4">“{t.quote}”</p>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <p className="text-sm font-bold text-[#12365B]">{t.patientName}</p>
                <p className="text-xs text-[#2878B9] mt-0.5">{t.outcomeSummary}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CareersPage() {
  const { careerOpenings, settings } = useHospital();
  const [selectedJob, setSelectedJob] = useState<CareerOpening | null>(null);
  const [form, setForm] = useState({
    applicantName: '',
    email: '',
    phone: '',
    experienceYears: '',
    coverNote: '',
  });
  const [resumeFile, setResumeFile] = useState<{ name: string; base64: string; size: number } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const hospitalName = settings?.hospitalName || 'Sunand Hospital';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setResumeFile(null);
      return;
    }
    if (!/\.(pdf|doc|docx)$/i.test(file.name)) {
      setFileError('Only PDF, DOC, or DOCX resume files are accepted.');
      setResumeFile(null);
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFileError('Resume file size must not exceed 2 MB.');
      setResumeFile(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setResumeFile({
        name: file.name,
        base64: String(reader.result || ''),
        size: file.size,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    if (!resumeFile) {
      setFileError('Please attach a valid PDF, DOC, or DOCX resume.');
      return;
    }
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch('/api/public/careers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          openingId: selectedJob.id,
          ...form,
          resumeFileName: resumeFile.name,
          resumeBase64: resumeFile.base64,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit application.');
      setStatus({ ok: true, msg: `Application received. Thank you for applying to ${hospitalName}.` });
      setForm({ applicantName: '', email: '', phone: '', experienceYears: '', coverNote: '' });
      setResumeFile(null);
    } catch (err) {
      setStatus({ ok: false, msg: err instanceof Error ? err.message : 'Submission error.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SeoHead
        title={`Careers | ${hospitalName}`}
        description={`Explore clinical, nursing, allied health, and patient coordination career opportunities at ${hospitalName}.`}
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs items={[{ label: 'Careers' }]} />

      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2878B9] mb-2">
          Recruitment Portal · Direct HR Review
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#12365B] mb-3" style={{ textWrap: 'balance' }}>
          Careers at {hospitalName}
        </h1>
        <p className="text-sm sm:text-base text-[#4A627D] max-w-3xl">
          View posted roles and submit your application with a validated resume (PDF, DOC, or DOCX) for administration review.
        </p>
      </div>

      {careerOpenings.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-sm text-[#4A627D] max-w-3xl">
          No active job openings are posted right now. Check back soon or contact hospital administration.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {careerOpenings.map((job) => (
            <div key={job.id} className="bg-white p-6 rounded-xl border border-slate-200 flex flex-col justify-between">
              <div>
                <p className="text-xs text-[#4A627D] mb-1">
                  {job.department} · {job.employmentType} · {job.isDemo ? 'Illustrative Role' : 'Active Opening'}
                </p>
                <h2 className="text-lg font-bold text-[#12365B] mb-2">{job.title}</h2>
                <p className="text-xs text-[#2878B9] mb-3">
                  Experience: {job.experienceRequired} · Location: {job.location}
                </p>
                <p className="text-sm text-[#192C43]/85 mb-4">{job.description}</p>

                {job.responsibilities && job.responsibilities.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-bold text-[#12365B] mb-1.5">Key Responsibilities</p>
                    <ul className="space-y-1 text-xs text-[#192C43]/80">
                      {job.responsibilities.map((r) => (
                        <li key={r} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16A6A1] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mb-5">
                  <p className="text-xs font-bold text-[#12365B] mb-1.5">Requirements</p>
                  <ul className="space-y-1 text-xs text-[#4A627D]">
                    {job.requirements.map((r) => (
                      <li key={r}>• {r}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedJob(job);
                  setStatus(null);
                  setFileError(null);
                }}
                className="w-full sm:w-auto self-start min-h-[44px] px-4 py-2.5 text-xs font-semibold text-white bg-[#2878B9] hover:bg-[#12365B] rounded-lg"
              >
                Apply for Role
              </button>
            </div>
          ))}
        </div>
      )}

      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-5 sm:p-6 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs text-[#4A627D]">Career Application</p>
                <h2 className="text-lg font-bold text-[#12365B]">{selectedJob.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                aria-label="Close application form"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#4A627D] hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Full Name</label>
                <input
                  required
                  value={form.applicantName}
                  onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Phone</label>
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Years of Experience</label>
                <input
                  value={form.experienceYears}
                  onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                  placeholder="e.g., 2 years"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">
                  Resume Upload (PDF, DOC, DOCX · Max 2 MB)
                </label>
                <label className="flex items-center gap-2 min-h-[44px] px-3 py-2.5 border border-dashed border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50 text-xs text-[#4A627D]">
                  <Upload className="w-4 h-4 text-[#2878B9] shrink-0" aria-hidden="true" />
                  <span className="truncate">{resumeFile ? `${resumeFile.name} (${Math.round(resumeFile.size / 1024)} KB)` : 'Choose resume file'}</span>
                  <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="hidden" />
                </label>
                {fileError && <p className="text-xs text-rose-700 mt-1">{fileError}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Brief Cover Note</label>
                <textarea
                  rows={3}
                  value={form.coverNote}
                  onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              {status && (
                <p className={`text-xs font-medium ${status.ok ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {status.msg}
                </p>
              )}
              <div className="pt-2 flex flex-col-reverse sm:flex-row justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="min-h-[44px] px-4 py-2 text-xs font-semibold text-[#4A627D] border border-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-[#2878B9] hover:bg-[#12365B] rounded-lg disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
