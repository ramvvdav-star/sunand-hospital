import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, HelpCircle, Printer, Search } from 'lucide-react';
import { Breadcrumbs } from '../components/Layout';
import { AppointmentStatusText } from '../components/Media';
import { SUNAND_ORG_SCHEMA, SeoHead } from '../components/SeoHead';
import { useHospital } from '../context/HospitalContext';
import type { Appointment } from '../shared/types';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function BookAppointmentPage() {
  const { departments, doctors, user, settings, authFetch } = useHospital();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { ref: routeRef } = useParams<{ ref?: string }>();

  const hospitalName = settings?.hospitalName || 'Sunand Hospital';
  const confirmedPhone = settings?.detailsConfirmed && settings?.phone ? settings.phone : null;

  const appointmentFaqs = [
    {
      q: 'Does submitting an online booking immediately confirm my appointment?',
      a: 'No. Every online request is created with PENDING status and receives a booking reference (SH-YYYYMMDD-XXXX). Authorised reception staff review availability and update the status to CONFIRMED with a queue token.',
    },
    {
      q: 'Can I book without choosing a specific doctor or providing an email?',
      a: 'Yes. Email address and gender are optional, and you may select "Any Available Doctor" so our reception team can assign an available clinician in your chosen speciality.',
    },
    {
      q: 'How can I check my booking status, reschedule, or cancel?',
      a: 'Use the Status / Cancel / Reschedule tab above (or /appointments/status) and enter your SH booking reference alongside the phone number used during booking.',
    },
    {
      q: 'What should I do in a medical emergency?',
      a: confirmedPhone
        ? `Do not wait for online slot approval in urgent or emergency situations. Contact ${confirmedPhone} directly or seek immediate in-person medical attention.`
        : 'Do not wait for online slot approval in urgent or emergency situations. Seek immediate in-person medical attention or contact local emergency services.',
    },
    {
      q: 'Are consultation timings and sample fees final?',
      a: `Profiles, timings, and sample consultation fees displayed in demonstration mode are editable placeholders managed by ${hospitalName} administration. Always confirm active schedules and fees with Reception.`,
    },
  ];

  const initialMode: 'book' | 'lookup' | 'faq' = location.pathname.startsWith('/appointments/faq')
    ? 'faq'
    : location.pathname.startsWith('/appointments/status') ||
      location.pathname.startsWith('/appointments/cancel') ||
      location.pathname.startsWith('/appointments/reschedule') ||
      location.pathname.startsWith('/appointments/confirmation')
    ? 'lookup'
    : 'book';

  const [mode, setMode] = useState<'book' | 'lookup' | 'faq'>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const initialDateParam = searchParams.get('date');
  const validDateParam = initialDateParam && /^\d{4}-\d{2}-\d{2}$/.test(initialDateParam) ? initialDateParam : todayIso();

  // Booking form state
  const [departmentId, setDepartmentId] = useState(searchParams.get('departmentId') || '');
  const [doctorId, setDoctorId] = useState(searchParams.get('doctorId') || 'any');
  const [appointmentDate, setAppointmentDate] = useState(validDateParam);
  const [slots, setSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [timeSlot, setTimeSlot] = useState('');
  const [appointmentType, setAppointmentType] = useState<'New Consultation' | 'Follow-up'>('New Consultation');
  const [patientName, setPatientName] = useState(user?.fullName || '');
  const [patientPhone, setPatientPhone] = useState(user?.phone || '');
  const [patientEmail, setPatientEmail] = useState(user?.email || '');
  const [patientAge, setPatientAge] = useState(user?.age ? String(user.age) : '');
  const [patientGender, setPatientGender] = useState(user?.gender || '');
  const [reasonForVisit, setReasonForVisit] = useState('');
  const [additionalMessage, setAdditionalMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdAppt, setCreatedAppt] = useState<Appointment | null>(null);

  // Lookup / Cancel / Reschedule state
  const [lookupRef, setLookupRef] = useState(routeRef || '');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupResult, setLookupResult] = useState<Partial<Appointment> | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState(todayIso());
  const [rescheduleSlot, setRescheduleSlot] = useState('11:00');
  const [rescheduleReason, setRescheduleReason] = useState('');
  const [changeStatusMsg, setChangeStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (routeRef) setLookupRef(routeRef);
  }, [routeRef]);

  useEffect(() => {
    const qDept = searchParams.get('departmentId');
    const qDoc = searchParams.get('doctorId');
    const qDate = searchParams.get('date');
    if (qDept) setDepartmentId(qDept);
    if (qDoc) setDoctorId(qDoc);
    if (qDate && /^\d{4}-\d{2}-\d{2}$/.test(qDate)) setAppointmentDate(qDate);
  }, [searchParams]);

  useEffect(() => {
    if (!departmentId && departments.length > 0) {
      setDepartmentId(departments[0].id);
    }
  }, [departments, departmentId]);

  const filteredDoctors = useMemo(
    () => doctors.filter((d) => d.departmentId === departmentId),
    [doctors, departmentId]
  );

  useEffect(() => {
    if (doctorId !== 'any' && filteredDoctors.length > 0 && !filteredDoctors.some((d) => d.id === doctorId)) {
      setDoctorId('any');
      setTimeSlot('');
    }
  }, [filteredDoctors, doctorId]);

  useEffect(() => {
    if (!departmentId || !doctorId || !appointmentDate) {
      setSlots([]);
      return;
    }
    let cancelled = false;
    setSlotsLoading(true);
    fetch(
      `/api/public/slots?doctorId=${encodeURIComponent(doctorId)}&departmentId=${encodeURIComponent(
        departmentId
      )}&date=${encodeURIComponent(appointmentDate)}`
    )
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled) {
          setSlots(Array.isArray(json.slots) ? json.slots : []);
          setTimeSlot('');
        }
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [doctorId, departmentId, appointmentDate]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await authFetch('/api/public/appointments', {
        method: 'POST',
        body: JSON.stringify({
          patientName,
          patientPhone,
          patientEmail: patientEmail.trim() || undefined,
          patientAge: patientAge ? Number(patientAge) : undefined,
          patientGender: patientGender || 'Prefer not to say',
          departmentId,
          doctorId,
          appointmentDate,
          timeSlot,
          appointmentType,
          reasonForVisit,
          additionalMessage: additionalMessage.trim() || undefined,
          consentAccepted,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not submit appointment request.');
      setCreatedAppt(json.appointment);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Submission error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setChangeStatusMsg(null);
    setLookupResult(null);
    try {
      const res = await fetch(
        `/api/public/appointments/lookup?reference=${encodeURIComponent(lookupRef)}&phone=${encodeURIComponent(lookupPhone)}`
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Lookup failed.');
      setLookupResult(json.appointment);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Lookup error.');
    }
  };

  const handleRequestChange = async (action: 'cancel' | 'reschedule') => {
    if (!lookupResult?.referenceNumber) return;
    setChangeStatusMsg(null);
    try {
      const res = await fetch('/api/public/appointments/request-change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          referenceNumber: lookupResult.referenceNumber,
          phone: lookupPhone,
          action,
          requestedDate: rescheduleDate,
          requestedSlot: rescheduleSlot,
          reason: rescheduleReason,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not update booking.');
      setLookupResult(json.appointment);
      setChangeStatusMsg(
        action === 'cancel'
          ? 'Appointment cancelled.'
          : 'Reschedule request submitted for reception approval.'
      );
    } catch (err) {
      setChangeStatusMsg(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  const pageTitle =
    mode === 'faq'
      ? `Appointment FAQs | ${hospitalName}`
      : mode === 'lookup'
      ? `Check, Reschedule or Cancel Appointment | ${hospitalName}`
      : `Book an Appointment | ${hospitalName}`;

  const selectedDoctorLabel =
    doctorId === 'any'
      ? 'Any Available Doctor'
      : doctors.find((d) => d.id === doctorId)?.name || '—';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <SeoHead
        title={pageTitle}
        description={`Submit a consultation request, track an SH booking reference, request rescheduling, or cancel an appointment at ${hospitalName}.`}
        schema={SUNAND_ORG_SCHEMA}
      />

      <Breadcrumbs
        items={
          mode === 'faq'
            ? [{ label: 'Book Appointment', to: '/book-appointment' }, { label: 'FAQs' }]
            : mode === 'lookup'
            ? [{ label: 'Book Appointment', to: '/book-appointment' }, { label: 'Track / Manage' }]
            : [{ label: 'Book Appointment' }]
        }
      />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2878B9] mb-2">
            {hospitalName} · Reception Confirmation Required
          </p>
          <h1 className="text-2xl sm:text-4xl font-bold text-[#12365B]" style={{ textWrap: 'balance' }}>
            {mode === 'faq'
              ? 'Appointment Booking FAQs'
              : mode === 'lookup'
              ? 'Track, Reschedule or Cancel'
              : 'Book an Appointment'}
          </h1>
        </div>
        <div className="w-full lg:w-auto grid grid-cols-1 sm:grid-cols-3 lg:inline-flex p-1 bg-slate-200/70 rounded-lg no-print gap-1">
          <button
            type="button"
            onClick={() => {
              setMode('book');
              navigate('/book-appointment');
            }}
            className={`px-3.5 py-2.5 min-h-[42px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'book' ? 'bg-white text-[#12365B] shadow-sm' : 'text-[#4A627D]'
            }`}
          >
            New Booking Request
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('lookup');
              navigate('/appointments/status');
            }}
            className={`px-3.5 py-2.5 min-h-[42px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'lookup' ? 'bg-white text-[#12365B] shadow-sm' : 'text-[#4A627D]'
            }`}
          >
            Status / Cancel / Reschedule
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('faq');
              navigate('/appointments/faq');
            }}
            className={`px-3.5 py-2.5 min-h-[42px] text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              mode === 'faq' ? 'bg-white text-[#12365B] shadow-sm' : 'text-[#4A627D]'
            }`}
          >
            Booking FAQs
          </button>
        </div>
      </div>

      {mode === 'faq' ? (
        <div className="max-w-3xl mx-auto space-y-4">
          {appointmentFaqs.map((item) => (
            <div key={item.q} className="bg-white p-6 rounded-xl border border-slate-200">
              <h2 className="text-base font-bold text-[#12365B] mb-2 flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-[#2878B9] shrink-0 mt-1" aria-hidden="true" />
                <span>{item.q}</span>
              </h2>
              <p className="text-sm text-[#4A627D] leading-relaxed pl-6">{item.a}</p>
            </div>
          ))}
          <div className="pt-4 flex flex-wrap gap-3">
            <Link to="/book-appointment" className="px-5 py-2.5 text-xs font-semibold text-white bg-[#2878B9] rounded-lg">
              Request Appointment Online
            </Link>
            <Link to="/appointments/status" className="px-5 py-2.5 text-xs font-semibold text-[#12365B] border border-slate-200 rounded-lg bg-white">
              Track Existing Reference
            </Link>
          </div>
        </div>
      ) : mode === 'book' ? (
        createdAppt ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-10 max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2 className="w-6 h-6 text-[#16A6A1]" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#2878B9]">Request Logged · Awaiting Reception Approval</p>
                <h2 className="text-xl font-bold text-[#12365B]">Booking Reference: {createdAppt.referenceNumber}</h2>
              </div>
            </div>

            <div className="p-4 bg-[#F4F8FC] rounded-xl border border-slate-200 space-y-2.5 text-sm mb-6">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[#4A627D]">Current Status</span>
                <AppointmentStatusText status={createdAppt.status} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[#4A627D]">Patient</span>
                <span className="font-semibold text-[#12365B]">{createdAppt.patientName}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[#4A627D]">Department</span>
                <span>{createdAppt.departmentName}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[#4A627D]">Assigned Doctor</span>
                <span>{createdAppt.doctorName}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5 tabular-nums">
                <span className="text-[#4A627D]">Requested Date &amp; Slot</span>
                <span className="font-semibold">{createdAppt.appointmentDate} · {createdAppt.timeSlot}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[#4A627D]">Type</span>
                <span>{createdAppt.appointmentType}</span>
              </div>
            </div>

            <p className="text-xs text-[#4A627D] mb-6 leading-relaxed">
              Please note: A <strong>PENDING</strong> request is not a confirmed appointment. Authorised reception staff review requests and confirm your slot. Save your reference number (<span className="font-mono">{createdAppt.referenceNumber}</span>) to track updates
              {confirmedPhone ? (
                <>
                  {' '}or call <span className="tabular-nums font-semibold">{confirmedPhone}</span>.
                </>
              ) : (
                '.'
              )}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white bg-[#2878B9] hover:bg-[#12365B] rounded-lg"
              >
                <Printer className="w-4 h-4" />
                Print Request Slip
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreatedAppt(null);
                  setTimeSlot('');
                  setReasonForVisit('');
                  setAdditionalMessage('');
                }}
                className="px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#12365B] border border-slate-200 rounded-lg"
              >
                Book Another Request
              </button>
              <button
                type="button"
                onClick={() => {
                  setLookupRef(createdAppt.referenceNumber);
                  setLookupPhone(createdAppt.patientPhone);
                  setMode('lookup');
                  navigate(`/appointments/confirmation/${createdAppt.referenceNumber}`);
                }}
                className="px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#2878B9]"
              >
                Track This Reference →
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBookingSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <h2 className="text-base font-bold text-[#12365B]">01. Speciality &amp; Preferred Doctor</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Speciality / Department</label>
                    <select
                      required
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-[#F4F8FC] border border-slate-200 rounded-lg"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Preferred Doctor (Optional)</label>
                    <select
                      value={doctorId}
                      onChange={(e) => setDoctorId(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-[#F4F8FC] border border-slate-200 rounded-lg"
                    >
                      <option value="any">Any Available Doctor (If Available)</option>
                      {filteredDoctors.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          {doc.name} ({doc.availabilityStatus})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <h2 className="text-base font-bold text-[#12365B]">02. Date &amp; Available Time Slot</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Preferred Date</label>
                    <input
                      type="date"
                      min={todayIso()}
                      required
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-[#F4F8FC] border border-slate-200 rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Consultation Type</label>
                    <select
                      value={appointmentType}
                      onChange={(e) => setAppointmentType(e.target.value as 'New Consultation' | 'Follow-up')}
                      className="w-full px-3 py-2.5 text-sm bg-[#F4F8FC] border border-slate-200 rounded-lg"
                    >
                      <option value="New Consultation">New Consultation</option>
                      <option value="Follow-up">Follow-up</option>
                    </select>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#12365B] mb-2">Available Slots (Reserved slots are locked)</p>
                  {slotsLoading ? (
                    <p className="text-xs text-[#4A627D]">Checking open slots...</p>
                  ) : slots.length === 0 ? (
                    <p className="text-xs text-[#4A627D]">No slots available for this selection.</p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {slots.map((s) => (
                        <button
                          key={s.time}
                          type="button"
                          disabled={!s.available}
                          onClick={() => setTimeSlot(s.time)}
                          className={`min-h-[44px] py-2.5 px-3 rounded-lg text-xs font-semibold tabular-nums border transition-colors ${
                            !s.available
                              ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                              : timeSlot === s.time
                              ? 'bg-[#2878B9] text-white border-[#2878B9]'
                              : 'bg-[#F4F8FC] text-[#12365B] border-slate-200 hover:border-[#2878B9]'
                          }`}
                        >
                          {s.time}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <h2 className="text-base font-bold text-[#12365B]">03. Patient Details &amp; Consent</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Full Name</label>
                    <input
                      required
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Phone Number</label>
                    <input
                      required
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      placeholder="+91 ..."
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#12365B] mb-1">Email Address (Optional)</label>
                    <input
                      type="email"
                      value={patientEmail}
                      onChange={(e) => setPatientEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#12365B] mb-1">Age (Optional)</label>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        value={patientAge}
                        onChange={(e) => setPatientAge(e.target.value)}
                        placeholder="e.g. 32"
                        className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#12365B] mb-1">Gender (Optional)</label>
                      <select
                        value={patientGender}
                        onChange={(e) => setPatientGender(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="">Prefer not to say</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Reason for Visit</label>
                  <textarea
                    rows={2}
                    required
                    value={reasonForVisit}
                    onChange={(e) => setReasonForVisit(e.target.value)}
                    placeholder="Briefly describe symptoms or consultation purpose..."
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#12365B] mb-1">Additional Message (Optional)</label>
                  <textarea
                    rows={2}
                    value={additionalMessage}
                    onChange={(e) => setAdditionalMessage(e.target.value)}
                    placeholder="Preferred language, accessibility assistance, or note for reception..."
                    className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg"
                  />
                </div>

                <label className="flex items-start gap-3 py-1 text-xs text-[#4A627D] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 w-4 h-4 shrink-0 rounded border-slate-300"
                  />
                  <span>
                    I consent to {hospitalName} processing these contact and scheduling details to coordinate my appointment request, and I acknowledge the{' '}
                    <Link to="/legal/patient-consent" className="text-[#2878B9] underline">
                      Patient Consent Information
                    </Link>
                    .
                  </span>
                </label>

                {submitError && <p className="text-xs font-semibold text-rose-700">{submitError}</p>}

                <button
                  type="submit"
                  disabled={submitting || !timeSlot || !consentAccepted}
                  className="w-full min-h-[48px] py-3 text-sm font-semibold text-white bg-[#2878B9] hover:bg-[#12365B] rounded-lg transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Submitting Booking Request...' : 'Submit Appointment Request'}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 lg:sticky lg:top-24 space-y-4">
                <h2 className="text-base font-bold text-[#12365B]">Booking Summary</h2>
                <div className="space-y-2.5 text-xs border-t border-slate-100 pt-3">
                  <p className="flex justify-between">
                    <span className="text-[#4A627D]">Speciality</span>
                    <span className="font-semibold text-[#12365B]">
                      {departments.find((d) => d.id === departmentId)?.name || '—'}
                    </span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-[#4A627D]">Preferred Doctor</span>
                    <span className="font-semibold text-[#12365B]">{selectedDoctorLabel}</span>
                  </p>
                  <p className="flex justify-between tabular-nums">
                    <span className="text-[#4A627D]">Date</span>
                    <span className="font-semibold text-[#12365B]">{appointmentDate}</span>
                  </p>
                  <p className="flex justify-between tabular-nums">
                    <span className="text-[#4A627D]">Selected Slot</span>
                    <span className="font-semibold text-[#2878B9]">{timeSlot || 'Select a slot'}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-[#4A627D]">Initial Status</span>
                    <span className="font-semibold text-amber-700">PENDING Reception Review</span>
                  </p>
                </div>
                <div className="p-3.5 bg-[#F4F8FC] rounded-lg border border-slate-200 text-xs text-[#4A627D] space-y-1.5">
                  <p className="flex items-center gap-1.5 font-semibold text-[#12365B]">
                    <Calendar className="w-3.5 h-3.5 text-[#2878B9]" aria-hidden="true" />
                    Duplicate &amp; Conflict Protection
                  </p>
                  <p>Slots already reserved or pending are locked automatically on the server.</p>
                  {confirmedPhone ? (
                    <p className="flex items-center gap-1.5 pt-1 text-[#12365B]">
                      <Clock className="w-3.5 h-3.5 text-[#16A6A1]" aria-hidden="true" />
                      Reception Desk: <span className="tabular-nums font-semibold">{confirmedPhone}</span>
                    </p>
                  ) : (
                    <p className="flex items-center gap-1.5 pt-1 text-[#4A627D]">
                      <Clock className="w-3.5 h-3.5 text-[#16A6A1]" aria-hidden="true" />
                      Confirmed helpline will appear once verified by management.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </form>
        )
      ) : (
        <div className="max-w-2xl mx-auto space-y-6">
          <form onSubmit={handleLookup} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
            <h2 className="text-lg font-bold text-[#12365B]">Check Booking Status, Reschedule or Cancel</h2>
            <p className="text-xs text-[#4A627D]">
              Enter your unique booking reference (e.g. SH-20261201-1001) and registered phone number to inspect live status or submit a change request.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Booking Reference</label>
                <input
                  required
                  value={lookupRef}
                  onChange={(e) => setLookupRef(e.target.value)}
                  placeholder="SH-20261201-1001"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#12365B] mb-1">Registered Phone</label>
                <input
                  required
                  value={lookupPhone}
                  onChange={(e) => setLookupPhone(e.target.value)}
                  placeholder="Last 4+ digits or full phone"
                  className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg tabular-nums"
                />
              </div>
            </div>
            {lookupError && <p className="text-xs font-semibold text-rose-700">{lookupError}</p>}
            <button
              type="submit"
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#2878B9] hover:bg-[#12365B] rounded-lg"
            >
              <Search className="w-4 h-4" />
              Find Appointment
            </button>
          </form>

          {lookupResult && (
            <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-xs text-[#4A627D]">Reference Number</p>
                  <p className="text-base font-bold font-mono text-[#12365B]">{lookupResult.referenceNumber}</p>
                </div>
                {lookupResult.status && <AppointmentStatusText status={lookupResult.status} />}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <p><span className="text-[#4A627D]">Patient:</span> <strong>{lookupResult.patientName}</strong></p>
                <p><span className="text-[#4A627D]">Department:</span> <strong>{lookupResult.departmentName}</strong></p>
                <p><span className="text-[#4A627D]">Doctor:</span> <strong>{lookupResult.doctorName}</strong></p>
                <p className="tabular-nums"><span className="text-[#4A627D]">Date &amp; Slot:</span> <strong>{lookupResult.appointmentDate} · {lookupResult.timeSlot}</strong></p>
                {lookupResult.queueToken && (
                  <p className="tabular-nums"><span className="text-[#4A627D]">Queue Token:</span> <strong>{lookupResult.queueToken}</strong></p>
                )}
              </div>

              {lookupResult.status !== 'CANCELLED' && lookupResult.status !== 'COMPLETED' && (
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <h3 className="text-sm font-bold text-[#12365B]">Request Reschedule or Cancel</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="date"
                      min={todayIso()}
                      value={rescheduleDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                      className="px-3 py-2.5 text-xs border border-slate-200 rounded-lg tabular-nums"
                    />
                    <input
                      type="text"
                      value={rescheduleSlot}
                      onChange={(e) => setRescheduleSlot(e.target.value)}
                      placeholder="Slot e.g. 11:30"
                      className="px-3 py-2.5 text-xs border border-slate-200 rounded-lg tabular-nums"
                    />
                  </div>
                  <input
                    type="text"
                    value={rescheduleReason}
                    onChange={(e) => setRescheduleReason(e.target.value)}
                    placeholder="Reason for reschedule (optional)"
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-lg"
                  />
                  {changeStatusMsg && <p className="text-xs font-semibold text-[#2878B9]">{changeStatusMsg}</p>}
                  <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => handleRequestChange('reschedule')}
                      className="min-h-[44px] px-4 py-2.5 text-xs font-semibold text-white bg-[#2878B9] rounded-lg"
                    >
                      Request Reschedule
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRequestChange('cancel')}
                      className="min-h-[44px] px-4 py-2.5 text-xs font-semibold text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-50"
                    >
                      Cancel Booking
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
