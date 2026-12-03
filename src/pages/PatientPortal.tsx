import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Bell, Calendar, FileText, LayoutDashboard, MessageSquare, Printer, User } from 'lucide-react';
import { PortalShell } from '../components/PortalShell';
import { AppointmentStatusText } from '../components/Media';
import { useHospital } from '../context/HospitalContext';
import type { Appointment, NotificationItem, SharedDocument, UserAccount } from '../shared/types';

export default function PatientPortal() {
  const { user, authFetch } = useHospital();
  const [tab, setTab] = useState('overview');
  const [profile, setProfile] = useState<UserAccount | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [documents, setDocuments] = useState<SharedDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [feedbackForm, setFeedbackForm] = useState({ visitArea: 'Outpatient Visit', quote: '' });
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [rescheduleData, setRescheduleData] = useState({ requestedDate: '', requestedSlot: '11:00', reason: '' });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/patient/dashboard');
      if (res.ok) {
        const json = await res.json();
        setProfile(json.profile);
        setAppointments(json.appointments || []);
        setNotifications(json.notifications || []);
        setDocuments(json.documents || []);
      }
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (user?.role === 'patient') {
      loadData();
    }
  }, [user, loadData]);

  if (!user || user.role !== 'patient') {
    return <Navigate to="/portal/login" replace />;
  }

  const handleCancel = async (id: string) => {
    const res = await authFetch(`/api/patient/appointments/${id}/cancel`, { method: 'POST' });
    if (res.ok) {
      setStatusMsg('Appointment cancelled.');
      loadData();
    }
  };

  const handleReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    const res = await authFetch(`/api/patient/appointments/${rescheduleTarget.id}/reschedule`, {
      method: 'POST',
      body: JSON.stringify(rescheduleData),
    });
    const json = await res.json();
    if (res.ok) {
      setRescheduleTarget(null);
      setStatusMsg('Reschedule request sent to Reception.');
      loadData();
    } else {
      setStatusMsg(json.error || 'Could not request reschedule.');
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const res = await authFetch('/api/patient/profile', {
      method: 'PATCH',
      body: JSON.stringify(profile),
    });
    if (res.ok) {
      setStatusMsg('Patient profile saved.');
      loadData();
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/patient/feedback', {
      method: 'POST',
      body: JSON.stringify(feedbackForm),
    });
    if (res.ok) {
      setFeedbackForm({ visitArea: 'Outpatient Visit', quote: '' });
      setStatusMsg('Thank you. Your feedback has been submitted for administration review.');
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'appointments', label: 'Appointments', icon: <Calendar className="w-4 h-4" /> },
    { id: 'documents', label: 'Shared Documents', icon: <FileText className="w-4 h-4" /> },
    { id: 'notifications', label: `Notifications (${notifications.filter((n) => !n.read).length})`, icon: <Bell className="w-4 h-4" /> },
    { id: 'profile', label: 'My Profile', icon: <User className="w-4 h-4" /> },
    { id: 'feedback', label: 'Submit Feedback', icon: <MessageSquare className="w-4 h-4" /> },
  ];

  const upcoming = appointments.filter((a) => ['PENDING', 'CONFIRMED', 'RESCHEDULE_REQUESTED'].includes(a.status));

  return (
    <PortalShell
      portalTitle="Patient Portal"
      roleLabel="Patient Account"
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
    >
      {statusMsg && (
        <div className="mb-4 p-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#2878B9] flex justify-between">
          <span>{statusMsg}</span>
          <button type="button" onClick={() => setStatusMsg(null)}>Dismiss</button>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#4A627D]">Loading your portal...</p>
      ) : (
        <>
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Upcoming / Active Requests</p>
                  <p className="text-2xl font-bold text-[#12365B] tabular-nums mt-1">{upcoming.length}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Total Visits &amp; Bookings</p>
                  <p className="text-2xl font-bold text-[#12365B] tabular-nums mt-1">{appointments.length}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Shared Documents</p>
                  <p className="text-2xl font-bold text-[#12365B] tabular-nums mt-1">{documents.length}</p>
                </div>
              </div>

              <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-[#12365B]">Need a New Consultation?</h2>
                  <p className="text-xs text-[#4A627D]">Book an appointment request online with live slot availability.</p>
                </div>
                <Link
                  to="/book-appointment"
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg whitespace-nowrap"
                >
                  Book New Appointment
                </Link>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200">
                <h2 className="text-base font-bold text-[#12365B] mb-4">Recent Appointments</h2>
                <div className="space-y-3">
                  {appointments.slice(0, 5).map((a) => (
                    <div key={a.id} className="p-4 bg-[#F4F8FC] rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-mono font-bold text-[#12365B]">{a.referenceNumber}</p>
                        <p className="text-[#192C43] font-medium mt-0.5">{a.doctorName} · {a.departmentName}</p>
                        <p className="text-[#4A627D] tabular-nums">{a.appointmentDate} at {a.timeSlot}</p>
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
                <h1 className="text-xl font-bold text-[#12365B]">My Appointments</h1>
                <Link
                  to="/book-appointment"
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg"
                >
                  + Book Appointment
                </Link>
              </div>

              {/* Mobile Appointment Cards */}
              <div className="md:hidden space-y-3">
                {appointments.map((a) => (
                  <div key={a.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono font-bold text-[#12365B]">{a.referenceNumber}</p>
                        <p className="font-semibold text-[#12365B] mt-0.5">{a.doctorName}</p>
                        <p className="text-[#4A627D]">{a.departmentName}</p>
                      </div>
                      <AppointmentStatusText status={a.status} />
                    </div>
                    <p className="tabular-nums text-[#4A627D]">
                      {a.appointmentDate} · {a.timeSlot}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-[#2878B9] font-semibold inline-flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Slip
                      </button>
                      {['PENDING', 'CONFIRMED'].includes(a.status) && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setRescheduleTarget(a);
                              setRescheduleData({ requestedDate: a.appointmentDate, requestedSlot: a.timeSlot, reason: '' });
                            }}
                            className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#F4F8FC] border border-slate-200 text-[#12365B] font-semibold"
                          >
                            Reschedule
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancel(a.id)}
                            className="min-h-[40px] px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 font-semibold"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F4F8FC] border-b border-slate-200 text-[#4A627D]">
                    <tr>
                      <th className="p-3">Reference</th>
                      <th className="p-3">Doctor &amp; Dept</th>
                      <th className="p-3">Date &amp; Slot</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {appointments.map((a) => (
                      <tr key={a.id}>
                        <td className="p-3 font-mono font-semibold text-[#12365B]">{a.referenceNumber}</td>
                        <td className="p-3">
                          <p className="font-semibold text-[#12365B]">{a.doctorName}</p>
                          <p className="text-[#4A627D]">{a.departmentName}</p>
                        </td>
                        <td className="p-3 tabular-nums">{a.appointmentDate} · {a.timeSlot}</td>
                        <td className="p-3"><AppointmentStatusText status={a.status} /></td>
                        <td className="p-3 text-right space-x-2 whitespace-nowrap">
                          <button type="button" onClick={() => window.print()} className="text-[#2878B9] font-semibold">
                            <Printer className="w-3.5 h-3.5 inline mr-1" />
                            Slip
                          </button>
                          {['PENDING', 'CONFIRMED'].includes(a.status) && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setRescheduleTarget(a);
                                  setRescheduleData({ requestedDate: a.appointmentDate, requestedSlot: a.timeSlot, reason: '' });
                                }}
                                className="text-[#12365B] font-semibold"
                              >
                                Reschedule
                              </button>
                              <button type="button" onClick={() => handleCancel(a.id)} className="text-rose-700 font-semibold">
                                Cancel
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {rescheduleTarget && (
                <form onSubmit={handleReschedule} className="bg-white p-5 rounded-xl border border-slate-200 space-y-3 max-w-md">
                  <h2 className="text-sm font-bold text-[#12365B]">Request Reschedule ({rescheduleTarget.referenceNumber})</h2>
                  <input
                    type="date"
                    required
                    value={rescheduleData.requestedDate}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, requestedDate: e.target.value })}
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-lg tabular-nums"
                  />
                  <input
                    type="text"
                    required
                    value={rescheduleData.requestedSlot}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, requestedSlot: e.target.value })}
                    placeholder="Preferred slot e.g. 11:30"
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-lg tabular-nums"
                  />
                  <input
                    type="text"
                    value={rescheduleData.reason}
                    onChange={(e) => setRescheduleData({ ...rescheduleData, reason: e.target.value })}
                    placeholder="Reason (optional)"
                    className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-lg"
                  />
                  <div className="flex flex-col sm:flex-row gap-2">
                    <button type="submit" className="min-h-[44px] px-4 py-2 text-xs font-semibold text-white bg-[#12365B] rounded-lg">
                      Submit Request
                    </button>
                    <button type="button" onClick={() => setRescheduleTarget(null)} className="min-h-[44px] px-4 py-2 text-xs border border-slate-200 rounded-lg">
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {tab === 'documents' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
              <h1 className="text-lg font-bold text-[#12365B]">Documents Explicitly Shared With You</h1>
              {documents.length === 0 ? (
                <p className="text-xs text-[#4A627D]">No shared documents yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {documents.map((doc) => (
                    <div key={doc.id} className="p-4 bg-[#F4F8FC] rounded-lg border border-slate-200">
                      <p className="text-xs text-[#4A627D] tabular-nums">{doc.category} · {doc.issuedDate}</p>
                      <h2 className="text-sm font-bold text-[#12365B] mt-1">{doc.title}</h2>
                      <p className="text-xs text-[#192C43]/85 mt-1">{doc.summary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'notifications' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
              <h1 className="text-lg font-bold text-[#12365B]">Notification Centre</h1>
              {notifications.map((n) => (
                <div key={n.id} className="p-4 rounded-lg bg-[#F4F8FC] border border-slate-200 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-bold text-[#12365B]">{n.title}</p>
                    <p className="text-[#4A627D] mt-0.5">{n.message}</p>
                  </div>
                  {!n.read && (
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/notifications/${n.id}/read`, { method: 'PATCH' });
                        loadData();
                      }}
                      className="text-[#2878B9] font-semibold shrink-0"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'profile' && profile && (
            <form onSubmit={handleProfileSave} className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 space-y-4 max-w-xl">
              <h1 className="text-lg font-bold text-[#12365B]">My Profile</h1>
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name</label>
                <input
                  value={profile.fullName}
                  onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Phone</label>
                  <input
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Age</label>
                  <input
                    type="number"
                    value={profile.age || ''}
                    onChange={(e) => setProfile({ ...profile, age: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Address</label>
                <input
                  value={profile.address || ''}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <button type="submit" className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                Save Profile
              </button>
            </form>
          )}

          {tab === 'feedback' && (
            <form onSubmit={handleFeedbackSubmit} className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 space-y-4 max-w-xl">
              <h1 className="text-lg font-bold text-[#12365B]">Submit Patient Feedback</h1>
              <p className="text-xs text-[#4A627D]">Feedback is reviewed privately by hospital administration before any approved publication.</p>
              <input
                value={feedbackForm.visitArea}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, visitArea: e.target.value })}
                placeholder="Department or Visit Area"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <textarea
                rows={4}
                required
                minLength={10}
                value={feedbackForm.quote}
                onChange={(e) => setFeedbackForm({ ...feedbackForm, quote: e.target.value })}
                placeholder="Share your experience..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
              <button type="submit" className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                Submit Feedback
              </button>
            </form>
          )}
        </>
      )}
    </PortalShell>
  );
}
