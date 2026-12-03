import React, { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Bell, Calendar, Clock, LayoutDashboard, User } from 'lucide-react';
import { PortalShell } from '../components/PortalShell';
import { AppointmentStatusText } from '../components/Media';
import { useHospital } from '../context/HospitalContext';
import type { Appointment, AppointmentStatus, Doctor, DoctorSchedule, NotificationItem } from '../shared/types';

export default function DoctorPortal() {
  const { user, authFetch } = useHospital();
  const [tab, setTab] = useState('overview');
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState('');
  const [followUpSource, setFollowUpSource] = useState<Appointment | null>(null);
  const [followUpDate, setFollowUpDate] = useState(new Date().toISOString().slice(0, 10));
  const [followUpSlot, setFollowUpSlot] = useState('10:30');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/doctor/dashboard');
      if (res.ok) {
        const json = await res.json();
        setDoctor(json.doctor);
        setAppointments(json.appointments || []);
        setSchedules(json.schedules || []);
        setNotifications(json.notifications || []);
      }
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (user?.role === 'doctor') loadData();
  }, [user, loadData]);

  if (!user || user.role !== 'doctor') {
    return <Navigate to="/portal/login" replace />;
  }

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    const res = await authFetch(`/api/doctor/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setMsg(`Appointment updated to ${status}.`);
      loadData();
    }
  };

  const handleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpSource) return;
    const res = await authFetch('/api/doctor/follow-up', {
      method: 'POST',
      body: JSON.stringify({
        sourceAppointmentId: followUpSource.id,
        appointmentDate: followUpDate,
        timeSlot: followUpSlot,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setFollowUpSource(null);
      setMsg(`Follow-up confirmed (${json.appointment.referenceNumber}).`);
      loadData();
    } else {
      setMsg(json.error || 'Could not schedule follow-up.');
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctor) return;
    const res = await authFetch('/api/doctor/profile', {
      method: 'PATCH',
      body: JSON.stringify(doctor),
    });
    if (res.ok) {
      setMsg('Doctor profile and availability updated.');
      loadData();
    }
  };

  const toggleDayActive = async (sched: DoctorSchedule) => {
    const res = await authFetch('/api/doctor/schedules', {
      method: 'PUT',
      body: JSON.stringify({
        dayOfWeek: sched.dayOfWeek,
        slots: sched.slots,
        active: !sched.active,
      }),
    });
    if (res.ok) {
      setMsg('Schedule updated.');
      loadData();
    }
  };

  const navItems = [
    { id: 'overview', label: 'Personal Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'appointments', label: 'Assigned Appointments', icon: <Calendar className="w-4 h-4" /> },
    { id: 'schedule', label: 'Availability & Slots', icon: <Clock className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile & Qualifications', icon: <User className="w-4 h-4" /> },
    { id: 'notifications', label: `Notifications (${notifications.filter((n) => !n.read).length})`, icon: <Bell className="w-4 h-4" /> },
  ];

  const today = new Date().toISOString().slice(0, 10);
  const visibleAppts = dateFilter ? appointments.filter((a) => a.appointmentDate === dateFilter) : appointments;
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <PortalShell
      portalTitle="Doctor Portal"
      roleLabel={doctor?.departmentName || 'Specialist Account'}
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
    >
      {msg && (
        <div className="mb-4 p-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#2878B9] flex justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg(null)}>Dismiss</button>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#4A627D]">Loading doctor workspace...</p>
      ) : (
        <>
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Assigned Today</p>
                  <p className="text-2xl font-bold text-[#12365B] tabular-nums mt-1">
                    {appointments.filter((a) => a.appointmentDate === today).length}
                  </p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Confirmed</p>
                  <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
                    {appointments.filter((a) => a.status === 'CONFIRMED').length}
                  </p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Completed</p>
                  <p className="text-2xl font-bold text-[#2878B9] tabular-nums mt-1">
                    {appointments.filter((a) => a.status === 'COMPLETED').length}
                  </p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Availability</p>
                  <p className="text-base font-bold text-[#12365B] mt-1">{doctor?.availabilityStatus}</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200">
                <h2 className="text-base font-bold text-[#12365B] mb-4">Your Assigned Consultations</h2>
                <div className="space-y-3">
                  {appointments.slice(0, 6).map((a) => (
                    <div key={a.id} className="p-4 bg-[#F4F8FC] rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-bold text-[#12365B]">{a.patientName} · <span className="font-mono">{a.referenceNumber}</span></p>
                        <p className="text-[#4A627D] tabular-nums">{a.appointmentDate} · {a.timeSlot} · {a.appointmentType}</p>
                        <p className="text-[#192C43] mt-0.5">{a.reasonForVisit}</p>
                        {a.additionalMessage && (
                          <p className="text-[#4A627D] mt-0.5">Note: {a.additionalMessage}</p>
                        )}
                      </div>
                      <AppointmentStatusText status={a.status} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'appointments' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-bold text-[#12365B]">Assigned Appointments &amp; Calendar</h1>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="flex-1 sm:flex-none min-h-[42px] px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg tabular-nums"
                  />
                  {dateFilter && (
                    <button
                      type="button"
                      onClick={() => setDateFilter('')}
                      className="min-h-[42px] px-3 text-xs text-[#2878B9] font-semibold bg-white border border-slate-200 rounded-lg"
                    >
                      All Dates
                    </button>
                  )}
                </div>
              </div>

              {/* Mobile Appointment Cards */}
              <div className="md:hidden space-y-3">
                {visibleAppts.map((a) => (
                  <div key={a.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono font-bold text-[#12365B]">{a.referenceNumber}</p>
                        <p className="font-semibold text-[#12365B] mt-0.5">{a.patientName}</p>
                        <p className="text-[#4A627D] tabular-nums">
                          {a.patientAge ? `${a.patientAge}y` : '—'} · {a.patientGender || '—'}
                        </p>
                      </div>
                      <AppointmentStatusText status={a.status} />
                    </div>
                    <p className="tabular-nums text-[#4A627D]">{a.appointmentDate} · {a.timeSlot}</p>
                    {a.reasonForVisit && <p className="text-[#192C43] leading-relaxed">{a.reasonForVisit}</p>}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      {a.status === 'CONFIRMED' && (
                        <button
                          type="button"
                          onClick={() => updateStatus(a.id, 'COMPLETED')}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#2878B9] text-white font-semibold"
                        >
                          Mark Completed
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setFollowUpSource(a)}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#F4F8FC] border border-slate-200 text-[#12365B] font-semibold"
                      >
                        Follow-up
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F4F8FC] border-b border-slate-200 text-[#4A627D]">
                    <tr>
                      <th className="p-3">Ref</th>
                      <th className="p-3">Patient</th>
                      <th className="p-3">Date &amp; Slot</th>
                      <th className="p-3">Reason</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visibleAppts.map((a) => (
                      <tr key={a.id}>
                        <td className="p-3 font-mono font-semibold text-[#12365B]">{a.referenceNumber}</td>
                        <td className="p-3">
                          <p className="font-semibold text-[#12365B]">{a.patientName}</p>
                          <p className="text-[#4A627D] tabular-nums">
                            {a.patientAge ? `${a.patientAge}y` : '—'} · {a.patientGender || '—'}
                          </p>
                        </td>
                        <td className="p-3 tabular-nums">{a.appointmentDate} · {a.timeSlot}</td>
                        <td className="p-3 max-w-xs truncate">{a.reasonForVisit}</td>
                        <td className="p-3"><AppointmentStatusText status={a.status} /></td>
                        <td className="p-3 text-right space-x-2 whitespace-nowrap">
                          {a.status === 'CONFIRMED' && (
                            <button type="button" onClick={() => updateStatus(a.id, 'COMPLETED')} className="text-[#2878B9] font-semibold">
                              Mark Completed
                            </button>
                          )}
                          <button type="button" onClick={() => setFollowUpSource(a)} className="text-[#12365B] font-semibold">
                            Follow-up
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {followUpSource && (
                <form onSubmit={handleFollowUp} className="bg-white p-5 rounded-xl border border-slate-200 max-w-md space-y-3">
                  <h2 className="text-sm font-bold text-[#12365B]">Schedule Follow-up for {followUpSource.patientName}</h2>
                  <input
                    type="date"
                    required
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-lg tabular-nums"
                  />
                  <input
                    type="text"
                    required
                    value={followUpSlot}
                    onChange={(e) => setFollowUpSlot(e.target.value)}
                    placeholder="Slot e.g. 10:30"
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-lg tabular-nums"
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button type="submit" className="min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-[#12365B] rounded-lg">
                      Confirm Follow-up
                    </button>
                    <button type="button" onClick={() => setFollowUpSource(null)} className="min-h-[44px] px-4 py-2 text-xs border border-slate-200 rounded-lg">
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {tab === 'schedule' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <h1 className="text-lg font-bold text-[#12365B]">Weekly Consultation Schedule</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {schedules.map((s) => (
                  <div key={s.id} className="p-4 bg-[#F4F8FC] rounded-lg border border-slate-200 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#12365B]">{days[s.dayOfWeek]}</p>
                      <p className="text-xs text-[#4A627D] tabular-nums">{s.slots.join(', ')}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleDayActive(s)}
                      className={`shrink-0 min-h-[42px] px-3.5 py-2 text-xs font-semibold rounded-lg ${
                        s.active ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-[#4A627D]'
                      }`}
                    >
                      {s.active ? 'Active' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'profile' && doctor && (
            <form onSubmit={handleProfileSave} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4 max-w-xl">
              <h1 className="text-lg font-bold text-[#12365B]">Profile &amp; Availability</h1>
              <div>
                <label className="block text-xs font-semibold mb-1">Availability Status</label>
                <select
                  value={doctor.availabilityStatus}
                  onChange={(e) => setDoctor({ ...doctor, availabilityStatus: e.target.value as Doctor['availabilityStatus'] })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Available">Available</option>
                  <option value="Limited Slots">Limited Slots</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Qualification Summary</label>
                <input
                  value={doctor.qualification}
                  onChange={(e) => setDoctor({ ...doctor, qualification: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Consultation Timings</label>
                <input
                  value={doctor.timings}
                  onChange={(e) => setDoctor({ ...doctor, timings: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Bio</label>
                <textarea
                  rows={3}
                  value={doctor.bio}
                  onChange={(e) => setDoctor({ ...doctor, bio: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <button type="submit" className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                Save Profile
              </button>
            </form>
          )}

          {tab === 'notifications' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
              <h1 className="text-lg font-bold text-[#12365B]">Doctor Notifications</h1>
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
