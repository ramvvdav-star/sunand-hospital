import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Clock,
  Download,
  LayoutDashboard,
  PlusCircle,
  Printer,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import { PortalShell } from '../components/PortalShell';
import { AppointmentStatusText } from '../components/Media';
import { useHospital } from '../context/HospitalContext';
import type { Appointment, AppointmentStatus, Department, Doctor, NotificationItem } from '../shared/types';

export default function ReceptionPortal() {
  const { user, authFetch, token, settings } = useHospital();
  const [tab, setTab] = useState('requests');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [patients, setPatients] = useState<
    { id: string; fullName: string; phone: string; email: string; age?: number; gender?: string }[]
  >([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AppointmentStatus>('ALL');
  const [slipAppt, setSlipAppt] = useState<Appointment | null>(null);

  const [newPatient, setNewPatient] = useState({ fullName: '', phone: '', email: '', age: '32', gender: 'Prefer not to say' });
  const [deskBook, setDeskBook] = useState({
    patientName: '',
    patientPhone: '',
    patientEmail: '',
    patientAge: '30',
    patientGender: 'Prefer not to say',
    departmentId: 'dept-1',
    doctorId: 'doc-1',
    appointmentDate: new Date().toISOString().slice(0, 10),
    timeSlot: '10:00',
    appointmentType: 'New Consultation',
    reasonForVisit: 'Walk-in OPD registration',
    status: 'CONFIRMED',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/reception/dashboard');
      if (res.ok) {
        const json = await res.json();
        const loadedDepts: Department[] = json.departments || [];
        const loadedDocs: Doctor[] = json.doctors || [];
        setAppointments(json.appointments || []);
        setDoctors(loadedDocs);
        setDepartments(loadedDepts);
        setPatients(json.patients || []);
        setNotifications(json.notifications || []);
        if (loadedDepts.length > 0 && loadedDocs.length > 0) {
          setDeskBook((prev) => {
            const deptValid = loadedDepts.some((d) => d.id === prev.departmentId);
            const nextDeptId = deptValid ? prev.departmentId : loadedDepts[0].id;
            const docValid = loadedDocs.some((d) => d.id === prev.doctorId && d.departmentId === nextDeptId);
            const firstDoc = loadedDocs.find((d) => d.departmentId === nextDeptId) || loadedDocs[0];
            return {
              ...prev,
              departmentId: nextDeptId,
              doctorId: docValid ? prev.doctorId : firstDoc.id,
            };
          });
        }
      }
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (user && ['receptionist', 'super_admin'].includes(user.role)) {
      loadData();
    }
  }, [user, loadData]);

  const filteredAppts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((a) => {
      const matchStatus = statusFilter === 'ALL' || a.status === statusFilter;
      const matchQ =
        !q ||
        a.patientName.toLowerCase().includes(q) ||
        a.referenceNumber.toLowerCase().includes(q) ||
        a.doctorName.toLowerCase().includes(q) ||
        a.patientPhone.includes(q);
      return matchStatus && matchQ;
    });
  }, [appointments, search, statusFilter]);

  if (!user || !['receptionist', 'super_admin'].includes(user.role)) {
    return <Navigate to="/portal/login" replace />;
  }

  const updateAppt = async (id: string, patch: Record<string, unknown>) => {
    const res = await authFetch(`/api/reception/appointments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg(`Updated ${json.appointment.referenceNumber} (${json.appointment.status}).`);
      loadData();
    } else {
      setMsg(json.error || 'Update failed.');
    }
  };

  const handleRegisterPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/reception/patients', {
      method: 'POST',
      body: JSON.stringify(newPatient),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg(`Registered patient ${json.patient.fullName}.`);
      setNewPatient({ fullName: '', phone: '', email: '', age: '32', gender: 'Prefer not to say' });
      loadData();
    } else {
      setMsg(json.error || 'Could not register patient.');
    }
  };

  const handleDeskBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/reception/appointments', {
      method: 'POST',
      body: JSON.stringify(deskBook),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg(`Booked ${json.appointment.referenceNumber} (${json.appointment.status}).`);
      loadData();
      setTab('requests');
    } else {
      setMsg(json.error || 'Booking failed.');
    }
  };

  const downloadCsv = async () => {
    const res = await fetch('/api/admin/reports/appointments.csv', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sunand-hospital-daily-appointments.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const navItems = [
    { id: 'requests', label: 'Appointment Desk', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'queue', label: 'Queue & Print Slips', icon: <Calendar className="w-4 h-4" /> },
    { id: 'book', label: 'Book Appointment', icon: <PlusCircle className="w-4 h-4" /> },
    { id: 'patients', label: 'Patients & Register', icon: <Users className="w-4 h-4" /> },
    { id: 'availability', label: 'Doctor Availability', icon: <Clock className="w-4 h-4" /> },
    { id: 'notifications', label: `Notifications (${notifications.filter((n) => !n.read).length})`, icon: <Bell className="w-4 h-4" /> },
  ];

  const pendingCount = appointments.filter((a) => a.status === 'PENDING' || a.status === 'RESCHEDULE_REQUESTED').length;
  const today = new Date().toISOString().slice(0, 10);
  const hospitalName = settings?.hospitalName || 'Sunand Hospital';
  const slipMeta = settings?.detailsConfirmed
    ? [settings.addressLine1, settings.cityStatePin, settings.phone].filter(Boolean).join(' · ')
    : settings?.tagline || 'Care That Puts You First.';

  return (
    <PortalShell
      portalTitle="Reception Desk Portal"
      roleLabel="Receptionist Operations"
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
    >
      {msg && (
        <div className="mb-4 p-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#2878B9] flex justify-between no-print">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg(null)}>Dismiss</button>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#4A627D]">Loading reception console...</p>
      ) : (
        <>
          {tab === 'requests' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Pending / Reschedule</p>
                  <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">{pendingCount}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Today’s Appointments</p>
                  <p className="text-2xl font-bold text-[#12365B] tabular-nums mt-1">
                    {appointments.filter((a) => a.appointmentDate === today).length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Confirmed Total</p>
                  <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
                    {appointments.filter((a) => a.status === 'CONFIRMED').length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
                  <p className="text-xs text-[#4A627D]">Daily Report</p>
                  <button
                    type="button"
                    onClick={downloadCsv}
                    className="mt-2 min-h-[36px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#2878B9]"
                  >
                    <Download className="w-3.5 h-3.5" /> Export CSV
                  </button>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-[#4A627D] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search reference, patient, phone, doctor..."
                    className="w-full min-h-[42px] pl-9 pr-3 py-2 text-xs bg-[#F4F8FC] border border-slate-200 rounded-lg"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'ALL' | AppointmentStatus)}
                  className="w-full sm:w-auto min-h-[42px] px-3 py-2 text-xs bg-[#F4F8FC] border border-slate-200 rounded-lg"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="PENDING">PENDING</option>
                  <option value="RESCHEDULE_REQUESTED">RESCHEDULE REQUESTED</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="CANCELLED">CANCELLED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>

              {/* Mobile Appointment Cards */}
              <div className="md:hidden space-y-3">
                {filteredAppts.slice(0, 35).map((a) => (
                  <div key={a.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono font-bold text-[#12365B]">{a.referenceNumber}</p>
                        <p className="font-semibold text-[#12365B] mt-0.5">{a.patientName}</p>
                        <p className="text-[#4A627D] tabular-nums">{a.patientPhone}</p>
                      </div>
                      <div className="text-right">
                        <AppointmentStatusText status={a.status} />
                        {a.queueToken && <p className="text-[11px] font-mono text-[#4A627D] mt-0.5">{a.queueToken}</p>}
                      </div>
                    </div>
                    <p className="text-[#192C43]">
                      {a.doctorName} · <span className="text-[#4A627D]">{a.departmentName}</span>
                    </p>
                    <p className="tabular-nums text-[#4A627D]">
                      {a.appointmentDate} · {a.timeSlot}
                      {a.requestedRescheduleDate && (
                        <span className="block text-amber-700 mt-0.5">
                          Req: {a.requestedRescheduleDate} · {a.requestedRescheduleSlot}
                        </span>
                      )}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      {a.status === 'PENDING' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateAppt(a.id, { status: 'CONFIRMED' })}
                            className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => updateAppt(a.id, { status: 'REJECTED' })}
                            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 font-semibold"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {a.status === 'RESCHEDULE_REQUESTED' && a.requestedRescheduleDate && (
                        <button
                          type="button"
                          onClick={() =>
                            updateAppt(a.id, {
                              status: 'CONFIRMED',
                              appointmentDate: a.requestedRescheduleDate,
                              timeSlot: a.requestedRescheduleSlot,
                            })
                          }
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold"
                        >
                          Approve Reschedule
                        </button>
                      )}
                      {a.status === 'CONFIRMED' && (
                        <button
                          type="button"
                          onClick={() => {
                            setSlipAppt(a);
                            setTab('queue');
                          }}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#2878B9] text-white font-semibold"
                        >
                          Print Slip
                        </button>
                      )}
                      {!['CANCELLED', 'COMPLETED', 'REJECTED'].includes(a.status) && (
                        <button
                          type="button"
                          onClick={() => updateAppt(a.id, { status: 'CANCELLED' })}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-[#4A627D] font-semibold"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F4F8FC] border-b border-slate-200 text-[#4A627D]">
                    <tr>
                      <th className="p-3">Reference</th>
                      <th className="p-3">Patient</th>
                      <th className="p-3">Doctor &amp; Dept</th>
                      <th className="p-3">Schedule</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Reception Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredAppts.slice(0, 35).map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/70">
                        <td className="p-3 font-mono font-semibold text-[#12365B]">{a.referenceNumber}</td>
                        <td className="p-3">
                          <p className="font-semibold text-[#12365B]">{a.patientName}</p>
                          <p className="text-[#4A627D] tabular-nums">{a.patientPhone}</p>
                        </td>
                        <td className="p-3">
                          <p className="font-medium">{a.doctorName}</p>
                          <p className="text-[#4A627D]">{a.departmentName}</p>
                        </td>
                        <td className="p-3 tabular-nums">
                          <p>{a.appointmentDate} · {a.timeSlot}</p>
                          {a.requestedRescheduleDate && (
                            <p className="text-amber-700">
                              Req: {a.requestedRescheduleDate} · {a.requestedRescheduleSlot}
                            </p>
                          )}
                        </td>
                        <td className="p-3">
                          <AppointmentStatusText status={a.status} />
                          {a.queueToken && <p className="text-[11px] font-mono text-[#4A627D]">{a.queueToken}</p>}
                        </td>
                        <td className="p-3 text-right space-x-2 whitespace-nowrap">
                          {a.status === 'PENDING' && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateAppt(a.id, { status: 'CONFIRMED' })}
                                className="text-emerald-700 font-semibold"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => updateAppt(a.id, { status: 'REJECTED' })}
                                className="text-rose-700 font-semibold"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {a.status === 'RESCHEDULE_REQUESTED' && a.requestedRescheduleDate && (
                            <button
                              type="button"
                              onClick={() =>
                                updateAppt(a.id, {
                                  status: 'CONFIRMED',
                                  appointmentDate: a.requestedRescheduleDate,
                                  timeSlot: a.requestedRescheduleSlot,
                                })
                              }
                              className="text-emerald-700 font-semibold"
                            >
                              Approve Reschedule
                            </button>
                          )}
                          {a.status === 'CONFIRMED' && (
                            <button
                              type="button"
                              onClick={() => {
                                setSlipAppt(a);
                                setTab('queue');
                              }}
                              className="text-[#2878B9] font-semibold"
                            >
                              Print Slip
                            </button>
                          )}
                          {!['CANCELLED', 'COMPLETED', 'REJECTED'].includes(a.status) && (
                            <button
                              type="button"
                              onClick={() => updateAppt(a.id, { status: 'CANCELLED' })}
                              className="text-[#4A627D] font-semibold"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'queue' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-xl border border-slate-200 space-y-3 no-print">
                <h1 className="text-lg font-bold text-[#12365B]">Confirmed Patient Queue</h1>
                {appointments
                  .filter((a) => a.status === 'CONFIRMED')
                  .map((a) => (
                    <div key={a.id} className="p-3.5 bg-[#F4F8FC] rounded-lg border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                      <div>
                        <p className="font-bold text-[#12365B]">
                          {a.queueToken || 'Q-Pending'} · {a.patientName}
                        </p>
                        <p className="text-[#4A627D] tabular-nums">
                          {a.doctorName} · {a.appointmentDate} {a.timeSlot}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSlipAppt(a)}
                        className="min-h-[40px] px-3.5 py-2 bg-[#12365B] hover:bg-[#2878B9] text-white rounded-md font-semibold self-start sm:self-auto"
                      >
                        Select Slip
                      </button>
                    </div>
                  ))}
              </div>

              <div className="lg:col-span-5 bg-white p-5 sm:p-6 rounded-xl border border-slate-200">
                <h2 className="text-base font-bold text-[#12365B] mb-4 no-print">Printable Appointment Slip</h2>
                {slipAppt ? (
                  <div className="p-5 border border-slate-300 rounded-xl space-y-3 text-xs">
                    <div className="border-b border-slate-200 pb-3">
                      <p className="text-sm font-bold text-[#12365B]">{hospitalName}</p>
                      <p className="text-[#4A627D]">{slipMeta}</p>
                    </div>
                    <p><span className="text-[#4A627D]">Booking Ref:</span> <strong className="font-mono">{slipAppt.referenceNumber}</strong></p>
                    <p><span className="text-[#4A627D]">Queue Token:</span> <strong className="font-mono">{slipAppt.queueToken || 'Assigned at Desk'}</strong></p>
                    <p><span className="text-[#4A627D]">Patient:</span> <strong>{slipAppt.patientName}</strong> ({slipAppt.patientPhone})</p>
                    <p><span className="text-[#4A627D]">Department:</span> {slipAppt.departmentName}</p>
                    <p><span className="text-[#4A627D]">Doctor:</span> {slipAppt.doctorName}</p>
                    <p className="tabular-nums"><span className="text-[#4A627D]">Date &amp; Slot:</span> <strong>{slipAppt.appointmentDate} · {slipAppt.timeSlot}</strong></p>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="mt-4 w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#12365B] hover:bg-[#2878B9] text-white font-semibold rounded-lg no-print"
                    >
                      <Printer className="w-4 h-4" /> Print Slip
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-[#4A627D]">Select any confirmed appointment to preview and print its slip.</p>
                )}
              </div>
            </div>
          )}

          {tab === 'book' && (
            <form onSubmit={handleDeskBook} className="bg-white p-6 rounded-xl border border-slate-200 max-w-2xl space-y-4">
              <h1 className="text-lg font-bold text-[#12365B]">Book Appointment at Reception Desk</h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Patient Full Name"
                  value={deskBook.patientName}
                  onChange={(e) => setDeskBook({ ...deskBook, patientName: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <input
                  required
                  placeholder="Phone Number"
                  value={deskBook.patientPhone}
                  onChange={(e) => setDeskBook({ ...deskBook, patientPhone: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <input
                  type="email"
                  placeholder="Email Address (Optional)"
                  value={deskBook.patientEmail}
                  onChange={(e) => setDeskBook({ ...deskBook, patientEmail: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
                <select
                  value={deskBook.patientGender}
                  onChange={(e) => setDeskBook({ ...deskBook, patientGender: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Prefer not to say">Gender (Optional)</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                </select>
                <select
                  value={deskBook.departmentId}
                  onChange={(e) => {
                    const deptId = e.target.value;
                    const firstDoc = doctors.find((d) => d.departmentId === deptId);
                    setDeskBook({ ...deskBook, departmentId: deptId, doctorId: firstDoc?.id || '' });
                  }}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <select
                  value={deskBook.doctorId}
                  onChange={(e) => setDeskBook({ ...deskBook, doctorId: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {doctors
                    .filter((d) => d.departmentId === deskBook.departmentId)
                    .map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                </select>
                <input
                  type="date"
                  required
                  value={deskBook.appointmentDate}
                  onChange={(e) => setDeskBook({ ...deskBook, appointmentDate: e.target.value })}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums"
                />
                <input
                  required
                  value={deskBook.timeSlot}
                  onChange={(e) => setDeskBook({ ...deskBook, timeSlot: e.target.value })}
                  placeholder="Slot e.g. 10:00"
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums"
                />
              </div>
              <button type="submit" className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                Create Confirmed Desk Booking
              </button>
            </form>
          )}

          {tab === 'patients' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form onSubmit={handleRegisterPatient} className="lg:col-span-4 bg-white p-5 rounded-xl border border-slate-200 space-y-3 h-fit">
                <h2 className="text-base font-bold text-[#12365B] flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-[#2878B9]" /> Register Walk-in Patient
                </h2>
                <input
                  required
                  placeholder="Full Name"
                  value={newPatient.fullName}
                  onChange={(e) => setNewPatient({ ...newPatient, fullName: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  required
                  placeholder="Phone"
                  value={newPatient.phone}
                  onChange={(e) => setNewPatient({ ...newPatient, phone: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={newPatient.email}
                  onChange={(e) => setNewPatient({ ...newPatient, email: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <button type="submit" className="w-full min-h-[44px] py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  Register Patient
                </button>
              </form>

              <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200">
                  <h2 className="text-base font-bold text-[#12365B]">Patient Registration Directory</h2>
                  <p className="text-xs text-[#4A627D]">Receptionists access contact &amp; registration info only (clinical notes restricted).</p>
                </div>

                {/* Mobile Patient List */}
                <div className="md:hidden divide-y divide-slate-100 text-xs">
                  {patients.map((p) => (
                    <div key={p.id} className="p-4 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-[#12365B]">{p.fullName}</p>
                        <span className="text-[#4A627D] tabular-nums">{p.age || '—'} · {p.gender || '—'}</span>
                      </div>
                      <p className="tabular-nums text-[#2878B9] font-medium">{p.phone}</p>
                      <p className="text-[#4A627D] break-all">{p.email}</p>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F4F8FC] border-b border-slate-200 text-[#4A627D]">
                      <tr>
                        <th className="p-3">Name</th>
                        <th className="p-3">Phone</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Age / Gender</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {patients.map((p) => (
                        <tr key={p.id}>
                          <td className="p-3 font-semibold text-[#12365B]">{p.fullName}</td>
                          <td className="p-3 tabular-nums">{p.phone}</td>
                          <td className="p-3">{p.email}</td>
                          <td className="p-3 tabular-nums">{p.age || '—'} · {p.gender || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'availability' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {doctors.map((d) => (
                <div key={d.id} className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">{d.departmentName}</p>
                  <h2 className="text-sm font-bold text-[#12365B] mt-0.5">{d.name}</h2>
                  <p className="text-xs text-[#2878B9] mt-1">{d.timings}</p>
                  <p className="text-xs font-semibold mt-2 text-[#12365B]">Status: {d.availabilityStatus}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'notifications' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
              <h1 className="text-lg font-bold text-[#12365B]">Reception Notifications</h1>
              {notifications.map((n) => (
                <div key={n.id} className="p-4 rounded-lg bg-[#F4F8FC] border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#12365B]">{n.title}</p>
                    <p className="text-[#4A627D]">{n.message}</p>
                  </div>
                  {!n.read && (
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/notifications/${n.id}/read`, { method: 'PATCH' });
                        loadData();
                      }}
                      className="text-[#2878B9] font-semibold"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </PortalShell>
  );
}
