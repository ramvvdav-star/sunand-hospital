import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  Activity,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  Copy,
  Download,
  FileText,
  FolderOpen,
  Globe,
  Hospital,
  Image,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Newspaper,
  Package,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  Stethoscope,
  Users,
} from 'lucide-react';
import { PortalShell } from '../components/PortalShell';
import { AppointmentStatusText, HospitalImage } from '../components/Media';
import { useHospital } from '../context/HospitalContext';
import {
  IMG_CLINICAL,
  IMG_DOC_FEMALE,
  IMG_DOC_MALE,
  IMG_HERO,
  IMG_MATERNITY,
  IMG_RECEPTION,
} from '../shared/mediaUrls';
import type {
  Appointment,
  Article,
  AuditLog,
  CareerOpening,
  ContentPage,
  ContentStatus,
  Department,
  Doctor,
  DoctorSchedule,
  Enquiry,
  FacilityInfo,
  GalleryItem,
  HealthPackage,
  HospitalSettings,
  JobApplication,
  NewsEvent,
  NotificationItem,
  Testimonial,
  Treatment,
  TreatmentCategory,
  UserAccount,
  UserRole,
} from '../shared/types';

interface AdminOverviewData {
  settings: HospitalSettings;
  users: UserAccount[];
  departments: Department[];
  treatments: Treatment[];
  doctors: Doctor[];
  schedules: DoctorSchedule[];
  appointments: Appointment[];
  facilities: FacilityInfo[];
  healthPackages: HealthPackage[];
  articles: Article[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  newsEvents: NewsEvent[];
  careerOpenings: CareerOpening[];
  jobApplications: JobApplication[];
  enquiries: Enquiry[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  contentPages: ContentPage[];
}

const MEDIA_LIBRARY_ASSETS = [
  { label: 'Sunand Hospital Architectural Exterior', url: IMG_HERO },
  { label: 'Maternity & Paediatric Care Environment', url: IMG_MATERNITY },
  { label: 'Clinical Care & Specialist Consultation', url: IMG_CLINICAL },
  { label: 'Sunand Reception & Patient Lounge', url: IMG_RECEPTION },
  { label: 'Clinician Portrait (Male)', url: IMG_DOC_MALE },
  { label: 'Clinician Portrait (Female)', url: IMG_DOC_FEMALE },
];

const TREATMENT_CATEGORIES: TreatmentCategory[] = [
  'General Medicine',
  'Gynaecology & Obstetrics',
  'Paediatrics',
  'Orthopaedics',
  'Cardiology',
  'Dermatology',
  'ENT',
  'General Surgery',
  'Physiotherapy',
  'Emergency Medicine',
];

const GALLERY_CATEGORIES: GalleryItem['category'][] = [
  'Hospital Exterior',
  'Reception',
  'Consultation Rooms',
  'Patient Waiting Area',
  'Departments',
  'Hospital Facilities',
];

const PAGE_SIZE = 15;

export default function AdminPortal() {
  const { user, authFetch, token, refreshPublic } = useHospital();
  const [tab, setTab] = useState('dashboard');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  const [globalSearch, setGlobalSearch] = useState('');
  const [search, setSearch] = useState('');
  const [apptPage, setApptPage] = useState(1);
  const [enqPage, setEnqPage] = useState(1);
  const [treatmentFilter, setTreatmentFilter] = useState<'All' | TreatmentCategory>('All');

  const [selectedApptIds, setSelectedApptIds] = useState<string[]>([]);
  const [selectedEnqIds, setSelectedEnqIds] = useState<string[]>([]);

  const [newDept, setNewDept] = useState({
    name: '',
    shortDescription: '',
    demoPhoneExt: 'Reception Desk',
    confirmedByManagement: true,
  });
  const [newFacility, setNewFacility] = useState({
    name: '',
    summary: '',
    description: '',
    availabilityNote: 'Confirmed by Sunand Hospital management',
    imageUrl: IMG_RECEPTION,
    confirmedByManagement: true,
  });
  const [newDoc, setNewDoc] = useState({
    name: '',
    departmentId: 'dept-1',
    speciality: '',
    qualification: '',
    experienceYears: '8',
  });
  const [newUser, setNewUser] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: 'receptionist' as UserRole,
    password: '',
  });
  const [newArticle, setNewArticle] = useState({
    title: '',
    category: 'Preventive Healthcare',
    excerpt: '',
    body: '',
  });
  const [newPkg, setNewPkg] = useState({
    name: '',
    category: 'General Preventive',
    demoPriceInr: '1999',
    description: '',
  });
  const [newTestimonial, setNewTestimonial] = useState({
    patientName: '',
    visitArea: 'Outpatient',
    quote: '',
  });
  const [newNews, setNewNews] = useState({
    title: '',
    kind: 'Announcement' as NewsEvent['kind'],
    dateLabel: 'December 2026',
    summary: '',
  });
  const [newJob, setNewJob] = useState({
    title: '',
    department: 'Nursing Services',
    experienceRequired: '1–3 years',
    description: '',
  });
  const [newGallery, setNewGallery] = useState<{
    title: string;
    category: GalleryItem['category'];
    caption: string;
    imageUrl: string;
  }>({
    title: '',
    category: 'Hospital Exterior',
    caption: '',
    imageUrl: IMG_HERO,
  });
  const [newTreatment, setNewTreatment] = useState<{
    name: string;
    category: TreatmentCategory;
    departmentSlug: string;
    shortDescription: string;
    details: string;
    indicationsText: string;
    hospitalApproved: boolean;
  }>({
    name: '',
    category: 'General Medicine',
    departmentSlug: '',
    shortDescription: '',
    details: '',
    indicationsText: '',
    hospitalApproved: true,
  });
  const [editingTreatmentId, setEditingTreatmentId] = useState<string | null>(null);
  const [editTreatmentDraft, setEditTreatmentDraft] = useState<{
    name: string;
    category: TreatmentCategory;
    departmentSlug: string;
    shortDescription: string;
    details: string;
    indicationsText: string;
    hospitalApproved: boolean;
  } | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<HospitalSettings | null>(null);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/overview');
      if (res.ok) {
        const json = (await res.json()) as AdminOverviewData;
        setData(json);
        setSettingsDraft(json.settings);
        if (json.departments.length > 0) {
          setNewDoc((prev) => ({
            ...prev,
            departmentId: json.departments.some((d) => d.id === prev.departmentId)
              ? prev.departmentId
              : json.departments[0].id,
          }));
          setNewTreatment((prev) => ({
            ...prev,
            departmentSlug:
              prev.departmentSlug && json.departments.some((d) => d.slug === prev.departmentSlug)
                ? prev.departmentSlug
                : json.departments[0].slug,
          }));
        }
      }
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    if (user?.role === 'super_admin') loadOverview();
  }, [user, loadOverview]);

  const deptStats = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    data.appointments.forEach((a) => {
      counts.set(a.departmentName, (counts.get(a.departmentName) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [data]);

  const globalResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q || !data) return null;
    return {
      appointments: data.appointments
        .filter(
          (a) =>
            a.referenceNumber.toLowerCase().includes(q) ||
            a.patientName.toLowerCase().includes(q) ||
            a.doctorName.toLowerCase().includes(q)
        )
        .slice(0, 5),
      doctors: data.doctors
        .filter((d) => d.name.toLowerCase().includes(q) || d.departmentName.toLowerCase().includes(q))
        .slice(0, 5),
      departments: data.departments.filter((d) => d.name.toLowerCase().includes(q)).slice(0, 5),
      treatments: (data.treatments || [])
        .filter((t) => t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q))
        .slice(0, 5),
      articles: data.articles
        .filter((a) => a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q))
        .slice(0, 5),
    };
  }, [globalSearch, data]);

  if (!user || user.role !== 'super_admin') {
    return <Navigate to="/portal/login" replace />;
  }

  const notifyAndReload = async (message: string) => {
    setMsg(message);
    await loadOverview();
    await refreshPublic();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    const res = await authFetch('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settingsDraft),
    });
    if (res.ok) notifyAndReload('Hospital details, homepage CMS copy, SEO, and portal settings saved.');
  };

  const handleResetDemo = async () => {
    const res = await authFetch('/api/admin/demo/reset', { method: 'POST' });
    if (res.ok) notifyAndReload('Demo records reset to defaults while preserving real hospital records.');
  };

  const handleBulkAppointments = async (status: 'CONFIRMED' | 'CANCELLED' | 'COMPLETED') => {
    if (selectedApptIds.length === 0) return;
    const res = await authFetch('/api/admin/bulk/appointments', {
      method: 'POST',
      body: JSON.stringify({ ids: selectedApptIds, status }),
    });
    if (res.ok) {
      const json = await res.json();
      setSelectedApptIds([]);
      notifyAndReload(`Bulk updated ${json.updatedCount} appointments to ${status}.`);
    }
  };

  const handleBulkEnquiries = async (status: 'New' | 'In Progress' | 'Resolved') => {
    if (selectedEnqIds.length === 0) return;
    const res = await authFetch('/api/admin/bulk/enquiries', {
      method: 'POST',
      body: JSON.stringify({ ids: selectedEnqIds, status }),
    });
    if (res.ok) {
      const json = await res.json();
      setSelectedEnqIds([]);
      notifyAndReload(`Bulk updated ${json.updatedCount} enquiries to ${status}.`);
    }
  };

  const updateContentStatus = async (endpoint: string, status: ContentStatus) => {
    const published = status === 'published';
    await authFetch(endpoint, {
      method: 'PATCH',
      body: JSON.stringify({ contentStatus: status, published }),
    });
    notifyAndReload(`Status changed to ${status}.`);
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
      a.download = 'sunand-hospital-appointments.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'appointments', label: 'Appointments', icon: <Calendar className="w-4 h-4" /> },
    { id: 'doctors', label: 'Doctors', icon: <Stethoscope className="w-4 h-4" /> },
    { id: 'departments', label: 'Specialities', icon: <Building2 className="w-4 h-4" /> },
    { id: 'facilities', label: 'Facilities', icon: <Hospital className="w-4 h-4" /> },
    { id: 'treatments', label: 'Medical Services', icon: <Activity className="w-4 h-4" /> },
    { id: 'users', label: 'Users & Staff', icon: <Users className="w-4 h-4" /> },
    { id: 'schedules', label: 'Schedules', icon: <Clock className="w-4 h-4" /> },
    { id: 'pages', label: 'Homepage & Pages', icon: <Globe className="w-4 h-4" /> },
    { id: 'blog', label: 'Health Awareness', icon: <FileText className="w-4 h-4" /> },
    { id: 'news', label: 'News & Advisories', icon: <Newspaper className="w-4 h-4" /> },
    { id: 'gallery', label: 'Gallery', icon: <Image className="w-4 h-4" /> },
    { id: 'media', label: 'Media Library', icon: <FolderOpen className="w-4 h-4" /> },
    { id: 'testimonials', label: 'Testimonials', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'careers', label: 'Careers', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'enquiries', label: 'Enquiries & Feedback', icon: <Mail className="w-4 h-4" /> },
    { id: 'packages', label: 'Health Packages', icon: <Package className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports & Audit', icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'settings', label: 'Hospital Info & Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  const today = new Date().toISOString().slice(0, 10);

  const filteredAppointments = data
    ? data.appointments.filter(
        (a) =>
          !search ||
          a.referenceNumber.toLowerCase().includes(search.toLowerCase()) ||
          a.patientName.toLowerCase().includes(search.toLowerCase()) ||
          a.doctorName.toLowerCase().includes(search.toLowerCase())
      )
    : [];
  const totalApptPages = Math.max(1, Math.ceil(filteredAppointments.length / PAGE_SIZE));
  const pagedAppointments = filteredAppointments.slice((apptPage - 1) * PAGE_SIZE, apptPage * PAGE_SIZE);

  const filteredEnquiries = data ? data.enquiries : [];
  const totalEnqPages = Math.max(1, Math.ceil(filteredEnquiries.length / PAGE_SIZE));
  const pagedEnquiries = filteredEnquiries.slice((enqPage - 1) * PAGE_SIZE, enqPage * PAGE_SIZE);

  const filteredTreatments = data
    ? (data.treatments || []).filter((t) => treatmentFilter === 'All' || t.category === treatmentFilter)
    : [];

  return (
    <PortalShell
      portalTitle="Super Admin Enterprise Console"
      roleLabel="Super Administrator"
      navItems={navItems}
      activeTab={tab}
      onTabChange={setTab}
    >
      {/* Global CMS Search Bar */}
      <div className="mb-5 relative max-w-xl">
        <Search className="w-4 h-4 text-[#4A627D] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
        <input
          type="search"
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
          placeholder="Global Admin Search (appointments, doctors, specialities, services, articles)..."
          aria-label="Global Admin Search"
          className="w-full min-h-[42px] pl-10 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#2878B9]"
        />
        {globalResults && (
          <div className="mt-2 bg-white border border-slate-200 rounded-xl p-4 shadow-md space-y-3 text-xs">
            <div className="flex justify-between items-center">
              <p className="font-bold text-[#12365B]">Search Matches</p>
              <button type="button" onClick={() => setGlobalSearch('')} className="text-[#4A627D]">
                Clear
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <p className="font-semibold text-[#2878B9] mb-1">Appointments ({globalResults.appointments.length})</p>
                {globalResults.appointments.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setTab('appointments');
                      setSearch(a.referenceNumber);
                      setGlobalSearch('');
                    }}
                    className="block text-left hover:underline text-[#12365B]"
                  >
                    {a.referenceNumber} · {a.patientName}
                  </button>
                ))}
              </div>
              <div>
                <p className="font-semibold text-[#2878B9] mb-1">
                  Doctors &amp; Specialities ({globalResults.doctors.length + globalResults.departments.length})
                </p>
                {globalResults.doctors.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setTab('doctors');
                      setGlobalSearch('');
                    }}
                    className="block text-left hover:underline text-[#12365B]"
                  >
                    {d.name} ({d.departmentName})
                  </button>
                ))}
                {globalResults.departments.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setTab('departments');
                      setGlobalSearch('');
                    }}
                    className="block text-left hover:underline text-[#12365B]"
                  >
                    Speciality: {d.name}
                  </button>
                ))}
              </div>
              <div>
                <p className="font-semibold text-[#2878B9] mb-1">
                  Services &amp; Articles ({globalResults.treatments.length + globalResults.articles.length})
                </p>
                {globalResults.treatments.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTab('treatments');
                      setGlobalSearch('');
                    }}
                    className="block text-left hover:underline text-[#12365B]"
                  >
                    {t.name} ({t.category})
                  </button>
                ))}
                {globalResults.articles.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setTab('blog');
                      setGlobalSearch('');
                    }}
                    className="block text-left hover:underline text-[#12365B]"
                  >
                    {a.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {msg && (
        <div className="mb-4 p-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#2878B9] flex justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg(null)}>
            Dismiss
          </button>
        </div>
      )}

      {loading || !data ? (
        <p className="text-sm text-[#4A627D]">Loading administration console...</p>
      ) : (
        <>
          {tab === 'dashboard' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Total Appointments</p>
                  <p className="text-2xl font-bold text-[#12365B] tabular-nums mt-1">{data.appointments.length}</p>
                  <p className="text-[11px] text-[#4A627D] mt-1">Demo + Live Requests</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Pending Review</p>
                  <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
                    {data.appointments.filter((a) => a.status === 'PENDING' || a.status === 'RESCHEDULE_REQUESTED').length}
                  </p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Confirmed Appointments</p>
                  <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
                    {data.appointments.filter((a) => a.status === 'CONFIRMED').length}
                  </p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-200">
                  <p className="text-xs text-[#4A627D]">Completed / Today ({data.appointments.filter((a) => a.appointmentDate === today).length})</p>
                  <p className="text-2xl font-bold text-[#2878B9] tabular-nums mt-1">
                    {data.appointments.filter((a) => a.status === 'COMPLETED').length}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <p className="text-[#4A627D]">Total Doctors</p>
                  <p className="text-lg font-bold text-[#12365B] tabular-nums">{data.doctors.length}</p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <p className="text-[#4A627D]">Confirmed Specialities</p>
                  <p className="text-lg font-bold text-[#12365B] tabular-nums">
                    {data.departments.filter((d) => d.confirmedByManagement).length} / {data.departments.length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <p className="text-[#4A627D]">Confirmed Facilities</p>
                  <p className="text-lg font-bold text-[#12365B] tabular-nums">
                    {(data.facilities || []).filter((f) => f.confirmedByManagement).length} / {(data.facilities || []).length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <p className="text-[#4A627D]">Enquiries</p>
                  <p className="text-lg font-bold text-[#12365B] tabular-nums">{data.enquiries.length}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 bg-white p-6 rounded-xl border border-slate-200">
                  <h2 className="text-base font-bold text-[#12365B] mb-4">Speciality Booking Volume</h2>
                  <div className="space-y-3">
                    {deptStats.map((d) => (
                      <div key={d.name}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-medium text-[#12365B]">{d.name}</span>
                          <span className="tabular-nums font-semibold text-[#2878B9]">{d.count}</span>
                        </div>
                        <div className="h-2 bg-[#F4F8FC] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#2878B9] rounded-full"
                            style={{ width: `${Math.min(100, (d.count / Math.max(1, data.appointments.length)) * 300)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-6 bg-white p-6 rounded-xl border border-slate-200">
                  <h2 className="text-base font-bold text-[#12365B] mb-4">Recent Audit Activity</h2>
                  <div className="space-y-3 max-h-60 overflow-y-auto text-xs">
                    {data.auditLogs.slice(0, 8).map((log) => (
                      <div key={log.id} className="pb-2.5 border-b border-slate-100 last:border-0">
                        <p className="font-semibold text-[#12365B]">{log.action}</p>
                        <p className="text-[#4A627D]">{log.details}</p>
                        <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                          {log.actorName} · {log.createdAt.slice(0, 16).replace('T', ' ')}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 bg-white p-6 rounded-xl border border-slate-200">
                  <h2 className="text-base font-bold text-[#12365B] mb-4">Latest Enquiries</h2>
                  <div className="space-y-2.5 text-xs">
                    {data.enquiries.slice(0, 5).map((e) => (
                      <div key={e.id} className="p-3 bg-[#F4F8FC] rounded-lg border border-slate-200 flex justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-bold text-[#12365B] truncate">
                            {e.name} · {e.enquiryType}
                          </p>
                          <p className="text-[#4A627D] truncate">{e.message}</p>
                        </div>
                        <span className="font-semibold text-[#2878B9] shrink-0">{e.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-6 bg-white p-6 rounded-xl border border-slate-200">
                  <h2 className="text-base font-bold text-[#12365B] mb-4">System Notifications ({data.notifications.length})</h2>
                  <div className="space-y-2.5 max-h-60 overflow-y-auto text-xs">
                    {data.notifications.slice(0, 6).map((n) => (
                      <div key={n.id} className="p-3 bg-[#F4F8FC] rounded-lg border border-slate-200">
                        <p className="font-bold text-[#12365B]">{n.title}</p>
                        <p className="text-[#4A627D]">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'appointments' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h1 className="text-xl font-bold text-[#12365B]">All Appointments ({filteredAppointments.length})</h1>
                <div className="flex flex-wrap items-center gap-2">
                  {selectedApptIds.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleBulkAppointments('CONFIRMED')}
                        className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 rounded-lg"
                      >
                        Bulk Confirm ({selectedApptIds.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBulkAppointments('CANCELLED')}
                        className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-white bg-rose-700 rounded-lg"
                      >
                        Bulk Cancel ({selectedApptIds.length})
                      </button>
                    </>
                  )}
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setApptPage(1);
                    }}
                    placeholder="Filter by reference, patient or doctor..."
                    className="w-full sm:w-64 min-h-[42px] px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              {/* Mobile Appointments Cards */}
              <div className="md:hidden space-y-3">
                {pagedAppointments.map((a) => (
                  <div key={a.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          className="mt-0.5 w-4 h-4 rounded"
                          checked={selectedApptIds.includes(a.id)}
                          onChange={(e) => {
                            setSelectedApptIds((prev) =>
                              e.target.checked ? [...prev, a.id] : prev.filter((x) => x !== a.id)
                            );
                          }}
                        />
                        <div>
                          <p className="font-mono font-bold text-[#12365B]">{a.referenceNumber}</p>
                          <p className="font-semibold text-[#12365B]">{a.patientName}</p>
                        </div>
                      </label>
                      <AppointmentStatusText status={a.status} />
                    </div>
                    <p className="text-[#4A627D]">{a.doctorName}</p>
                    <p className="tabular-nums text-[#4A627D]">{a.appointmentDate} · {a.timeSlot}</p>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      {a.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/reception/appointments/${a.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ status: 'CONFIRMED' }),
                            });
                            notifyAndReload('Appointment confirmed.');
                          }}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold"
                        >
                          Confirm
                        </button>
                      )}
                      {a.status !== 'CANCELLED' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/reception/appointments/${a.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ status: 'CANCELLED' }),
                            });
                            notifyAndReload('Appointment cancelled.');
                          }}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 font-semibold"
                        >
                          Cancel
                        </button>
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
                      <th className="p-3 w-8">
                        <input
                          type="checkbox"
                          aria-label="Select visible appointments"
                          checked={pagedAppointments.length > 0 && pagedAppointments.every((a) => selectedApptIds.includes(a.id))}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedApptIds(pagedAppointments.map((a) => a.id));
                            } else {
                              setSelectedApptIds([]);
                            }
                          }}
                        />
                      </th>
                      <th className="p-3">Ref</th>
                      <th className="p-3">Patient</th>
                      <th className="p-3">Doctor</th>
                      <th className="p-3">Date &amp; Slot</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pagedAppointments.map((a) => (
                      <tr key={a.id}>
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={selectedApptIds.includes(a.id)}
                            onChange={(e) => {
                              setSelectedApptIds((prev) =>
                                e.target.checked ? [...prev, a.id] : prev.filter((x) => x !== a.id)
                              );
                            }}
                          />
                        </td>
                        <td className="p-3 font-mono font-semibold">{a.referenceNumber}</td>
                        <td className="p-3">{a.patientName}</td>
                        <td className="p-3">{a.doctorName}</td>
                        <td className="p-3 tabular-nums">
                          {a.appointmentDate} · {a.timeSlot}
                        </td>
                        <td className="p-3">
                          <AppointmentStatusText status={a.status} />
                        </td>
                        <td className="p-3 text-right space-x-2">
                          {a.status === 'PENDING' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await authFetch(`/api/reception/appointments/${a.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ status: 'CONFIRMED' }),
                                });
                                notifyAndReload('Appointment confirmed.');
                              }}
                              className="text-emerald-700 font-semibold"
                            >
                              Confirm
                            </button>
                          )}
                          {a.status !== 'CANCELLED' && (
                            <button
                              type="button"
                              onClick={async () => {
                                await authFetch(`/api/reception/appointments/${a.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ status: 'CANCELLED' }),
                                });
                                notifyAndReload('Appointment cancelled.');
                              }}
                              className="text-rose-700 font-semibold"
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

              <div className="flex items-center justify-between text-xs text-[#4A627D]">
                <span className="tabular-nums">
                  Page {apptPage} of {totalApptPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={apptPage <= 1}
                    onClick={() => setApptPage((p) => Math.max(1, p - 1))}
                    className="min-h-[40px] px-3.5 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={apptPage >= totalApptPages}
                    onClick={() => setApptPage((p) => Math.min(totalApptPages, p + 1))}
                    className="min-h-[40px] px-3.5 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'doctors' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/doctors', {
                    method: 'POST',
                    body: JSON.stringify({ ...newDoc, experienceYears: Number(newDoc.experienceYears), isDemo: false }),
                  });
                  if (res.ok) {
                    setNewDoc((prev) => ({ ...prev, name: '', speciality: '', qualification: '', experienceYears: '8' }));
                    notifyAndReload('Doctor profile added.');
                  }
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  required
                  placeholder="Doctor Name"
                  value={newDoc.name}
                  onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <select
                  value={newDoc.departmentId}
                  onChange={(e) => setNewDoc({ ...newDoc, departmentId: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  {data.departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Speciality"
                  value={newDoc.speciality}
                  onChange={(e) => setNewDoc({ ...newDoc, speciality: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  required
                  placeholder="Qualification"
                  value={newDoc.qualification}
                  onChange={(e) => setNewDoc({ ...newDoc, qualification: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <button type="submit" className="min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  + Add Doctor
                </button>
              </form>

              {/* Mobile Doctors Cards */}
              <div className="md:hidden space-y-3">
                {data.doctors.map((d) => (
                  <div key={d.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#12365B]">{d.name}</p>
                        <p className="text-[#4A627D]">{d.departmentName} · {d.availabilityStatus}</p>
                      </div>
                      <span className="font-semibold text-[#2878B9]">{d.published ? 'Published' : 'Hidden'}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/doctors/${d.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ published: !d.published }),
                          });
                          notifyAndReload('Updated doctor visibility.');
                        }}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#F4F8FC] border border-slate-200 text-[#2878B9] font-semibold"
                      >
                        {d.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/doctors/${d.id}`, { method: 'DELETE' });
                          notifyAndReload('Doctor removed.');
                        }}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F4F8FC] border-b border-slate-200 text-[#4A627D]">
                    <tr>
                      <th className="p-3">Doctor</th>
                      <th className="p-3">Speciality</th>
                      <th className="p-3">Status</th>
                      <th className="p-3">Published</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.doctors.map((d) => (
                      <tr key={d.id}>
                        <td className="p-3 font-semibold text-[#12365B]">{d.name}</td>
                        <td className="p-3">{d.departmentName}</td>
                        <td className="p-3">{d.availabilityStatus}</td>
                        <td className="p-3">{d.published ? 'Published' : 'Hidden'}</td>
                        <td className="p-3 text-right space-x-3">
                          <button
                            type="button"
                            onClick={async () => {
                              await authFetch(`/api/admin/doctors/${d.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ published: !d.published }),
                              });
                              notifyAndReload('Updated doctor visibility.');
                            }}
                            className="text-[#2878B9] font-semibold"
                          >
                            {d.published ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await authFetch(`/api/admin/doctors/${d.id}`, { method: 'DELETE' });
                              notifyAndReload('Doctor removed.');
                            }}
                            className="text-rose-700 font-semibold"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'departments' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/departments', {
                    method: 'POST',
                    body: JSON.stringify({ ...newDept, isDemo: false }),
                  });
                  if (res.ok) {
                    setNewDept({
                      name: '',
                      shortDescription: '',
                      demoPhoneExt: 'Reception Desk',
                      confirmedByManagement: true,
                    });
                    notifyAndReload('Speciality department created.');
                  }
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-3 items-center"
              >
                <input
                  required
                  placeholder="Speciality Name"
                  value={newDept.name}
                  onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  required
                  placeholder="Short Description"
                  value={newDept.shortDescription}
                  onChange={(e) => setNewDept({ ...newDept, shortDescription: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg sm:col-span-2"
                />
                <label className="inline-flex items-center gap-2 min-h-[38px] text-xs font-semibold text-[#12365B]">
                  <input
                    type="checkbox"
                    checked={newDept.confirmedByManagement}
                    onChange={(e) => setNewDept({ ...newDept, confirmedByManagement: e.target.checked })}
                  />
                  Confirmed Available
                </label>
                <button type="submit" className="min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  + Add Speciality
                </button>
              </form>

              {/* Mobile Departments Cards */}
              <div className="md:hidden space-y-3">
                {data.departments.map((d) => (
                  <div key={d.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#12365B]">{d.name}</p>
                        <p className="text-[#4A627D] tabular-nums">{d.demoPhoneExt}</p>
                      </div>
                      <span className={`font-semibold ${d.confirmedByManagement ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {d.confirmedByManagement ? 'Confirmed' : 'Proposed'}
                      </span>
                    </div>
                    <label className="flex items-center gap-2.5 min-h-[36px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded"
                        checked={Boolean(d.confirmedByManagement)}
                        onChange={async (e) => {
                          await authFetch(`/api/admin/departments/${d.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({ confirmedByManagement: e.target.checked }),
                          });
                          notifyAndReload(
                            e.target.checked
                              ? `${d.name} marked confirmed available.`
                              : `${d.name} marked pending confirmation.`
                          );
                        }}
                      />
                      <span>Management Confirmed</span>
                    </label>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <select
                        value={d.contentStatus || (d.published ? 'published' : 'draft')}
                        onChange={(e) => updateContentStatus(`/api/admin/departments/${d.id}`, e.target.value as ContentStatus)}
                        className="min-h-[40px] px-2.5 py-1.5 border border-slate-200 rounded-lg bg-white text-xs"
                      >
                        <option value="published">published</option>
                        <option value="draft">draft</option>
                        <option value="archived">archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/departments/${d.id}`, { method: 'DELETE' });
                          notifyAndReload('Speciality deleted.');
                        }}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F4F8FC] border-b border-slate-200 text-[#4A627D]">
                    <tr>
                      <th className="p-3">Speciality</th>
                      <th className="p-3">Desk Routing</th>
                      <th className="p-3">Management Confirmation</th>
                      <th className="p-3">Workflow State</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.departments.map((d) => (
                      <tr key={d.id}>
                        <td className="p-3 font-semibold text-[#12365B]">{d.name}</td>
                        <td className="p-3 tabular-nums">{d.demoPhoneExt}</td>
                        <td className="p-3">
                          <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(d.confirmedByManagement)}
                              onChange={async (e) => {
                                await authFetch(`/api/admin/departments/${d.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ confirmedByManagement: e.target.checked }),
                                });
                                notifyAndReload(
                                  e.target.checked
                                    ? `${d.name} marked confirmed available.`
                                    : `${d.name} marked pending confirmation.`
                                );
                              }}
                            />
                            <span className={d.confirmedByManagement ? 'text-emerald-700' : 'text-amber-700'}>
                              {d.confirmedByManagement ? 'Confirmed' : 'Proposed'}
                            </span>
                          </label>
                        </td>
                        <td className="p-3">
                          <select
                            value={d.contentStatus || (d.published ? 'published' : 'draft')}
                            onChange={(e) => updateContentStatus(`/api/admin/departments/${d.id}`, e.target.value as ContentStatus)}
                            className="px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                          >
                            <option value="published">published</option>
                            <option value="draft">draft</option>
                            <option value="archived">archived</option>
                          </select>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              await authFetch(`/api/admin/departments/${d.id}`, { method: 'DELETE' });
                              notifyAndReload('Speciality deleted.');
                            }}
                            className="text-rose-700 font-semibold"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'facilities' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/facilities', {
                    method: 'POST',
                    body: JSON.stringify({ ...newFacility, isDemo: false }),
                  });
                  if (res.ok) {
                    setNewFacility({
                      name: '',
                      summary: '',
                      description: '',
                      availabilityNote: 'Confirmed by Sunand Hospital management',
                      imageUrl: IMG_RECEPTION,
                      confirmedByManagement: true,
                    });
                    notifyAndReload('Hospital facility added.');
                  }
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
              >
                <h1 className="text-base font-bold text-[#12365B]">
                  Hospital Facilities ({(data.facilities || []).length} Configured)
                </h1>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="Facility Name"
                    value={newFacility.name}
                    onChange={(e) => setNewFacility({ ...newFacility, name: e.target.value })}
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                  <input
                    required
                    placeholder="Short Summary"
                    value={newFacility.summary}
                    onChange={(e) => setNewFacility({ ...newFacility, summary: e.target.value })}
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg sm:col-span-2"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  placeholder="Detailed facility overview..."
                  value={newFacility.description}
                  onChange={(e) => setNewFacility({ ...newFacility, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={newFacility.imageUrl}
                    onChange={(e) => setNewFacility({ ...newFacility, imageUrl: e.target.value })}
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    {MEDIA_LIBRARY_ASSETS.map((a) => (
                      <option key={a.url} value={a.url}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#12365B]">
                    <input
                      type="checkbox"
                      checked={newFacility.confirmedByManagement}
                      onChange={(e) => setNewFacility({ ...newFacility, confirmedByManagement: e.target.checked })}
                    />
                    Confirmed by Management
                  </label>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg"
                  >
                    + Add Facility
                  </button>
                </div>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs">
                {(data.facilities || []).map((f) => (
                  <div key={f.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="max-w-xl">
                      <p className="font-bold text-[#12365B]">{f.name}</p>
                      <p className="text-[#4A627D] mt-0.5">{f.summary}</p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(f.confirmedByManagement)}
                          onChange={async (e) => {
                            await authFetch(`/api/admin/facilities/${f.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ confirmedByManagement: e.target.checked }),
                            });
                            notifyAndReload('Facility confirmation updated.');
                          }}
                        />
                        <span className={f.confirmedByManagement ? 'text-emerald-700' : 'text-amber-700'}>
                          {f.confirmedByManagement ? 'Confirmed' : 'Pending Confirmation'}
                        </span>
                      </label>
                      <select
                        value={f.contentStatus || (f.published ? 'published' : 'draft')}
                        onChange={(e) => updateContentStatus(`/api/admin/facilities/${f.id}`, e.target.value as ContentStatus)}
                        className="px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                      >
                        <option value="published">published</option>
                        <option value="draft">draft</option>
                        <option value="archived">archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/facilities/${f.id}`, { method: 'DELETE' });
                          notifyAndReload('Facility deleted.');
                        }}
                        className="text-rose-700 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'treatments' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const indications = newTreatment.indicationsText
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean);
                  const res = await authFetch('/api/admin/treatments', {
                    method: 'POST',
                    body: JSON.stringify({
                      name: newTreatment.name,
                      category: newTreatment.category,
                      departmentSlug: newTreatment.departmentSlug,
                      shortDescription: newTreatment.shortDescription,
                      details: newTreatment.details,
                      indications,
                      hospitalApproved: newTreatment.hospitalApproved,
                      isDemo: false,
                    }),
                  });
                  if (res.ok) {
                    setNewTreatment((prev) => ({
                      ...prev,
                      name: '',
                      shortDescription: '',
                      details: '',
                      indicationsText: '',
                    }));
                    notifyAndReload('Medical service added.');
                  }
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h1 className="text-base font-bold text-[#12365B]">
                    Medical Services Management ({(data.treatments || []).length} Total)
                  </h1>
                  <select
                    value={treatmentFilter}
                    onChange={(e) => setTreatmentFilter(e.target.value as 'All' | TreatmentCategory)}
                    className="px-3 py-1.5 text-xs bg-[#F4F8FC] border border-slate-200 rounded-lg"
                  >
                    <option value="All">All Categories</option>
                    {TREATMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="Service / Care Pathway Name"
                    value={newTreatment.name}
                    onChange={(e) => setNewTreatment({ ...newTreatment, name: e.target.value })}
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                  <select
                    value={newTreatment.category}
                    onChange={(e) => setNewTreatment({ ...newTreatment, category: e.target.value as TreatmentCategory })}
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    {TREATMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newTreatment.departmentSlug}
                    onChange={(e) => setNewTreatment({ ...newTreatment, departmentSlug: e.target.value })}
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    {data.departments.map((d) => (
                      <option key={d.id} value={d.slug}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  required
                  placeholder="Short Description"
                  value={newTreatment.shortDescription}
                  onChange={(e) => setNewTreatment({ ...newTreatment, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Detailed overview & clinical pathway note"
                  value={newTreatment.details}
                  onChange={(e) => setNewTreatment({ ...newTreatment, details: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    placeholder="Common indications (comma-separated)"
                    value={newTreatment.indicationsText}
                    onChange={(e) => setNewTreatment({ ...newTreatment, indicationsText: e.target.value })}
                    className="flex-1 min-w-[220px] px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#12365B]">
                    <input
                      type="checkbox"
                      checked={newTreatment.hospitalApproved}
                      onChange={(e) => setNewTreatment({ ...newTreatment, hospitalApproved: e.target.checked })}
                    />
                    Hospital Approved
                  </label>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg"
                  >
                    + Add Service
                  </button>
                </div>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs">
                {filteredTreatments.map((t) => (
                  <div key={t.id} className="p-4 space-y-3">
                    {editingTreatmentId === t.id && editTreatmentDraft ? (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          const dept = data.departments.find((d) => d.slug === editTreatmentDraft.departmentSlug);
                          const indications = editTreatmentDraft.indicationsText
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean);
                          const res = await authFetch(`/api/admin/treatments/${t.id}`, {
                            method: 'PATCH',
                            body: JSON.stringify({
                              name: editTreatmentDraft.name,
                              category: editTreatmentDraft.category,
                              departmentSlug: editTreatmentDraft.departmentSlug,
                              departmentName: dept?.name || t.departmentName,
                              shortDescription: editTreatmentDraft.shortDescription,
                              details: editTreatmentDraft.details,
                              indications,
                              hospitalApproved: editTreatmentDraft.hospitalApproved,
                            }),
                          });
                          if (res.ok) {
                            setEditingTreatmentId(null);
                            setEditTreatmentDraft(null);
                            notifyAndReload('Service updated.');
                          }
                        }}
                        className="space-y-3 bg-[#F4F8FC] p-4 rounded-lg border border-slate-200"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            required
                            value={editTreatmentDraft.name}
                            onChange={(e) => setEditTreatmentDraft({ ...editTreatmentDraft, name: e.target.value })}
                            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                          />
                          <select
                            value={editTreatmentDraft.category}
                            onChange={(e) =>
                              setEditTreatmentDraft({
                                ...editTreatmentDraft,
                                category: e.target.value as TreatmentCategory,
                              })
                            }
                            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                          >
                            {TREATMENT_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          <select
                            value={editTreatmentDraft.departmentSlug}
                            onChange={(e) =>
                              setEditTreatmentDraft({ ...editTreatmentDraft, departmentSlug: e.target.value })
                            }
                            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                          >
                            {data.departments.map((d) => (
                              <option key={d.id} value={d.slug}>
                                {d.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <input
                          required
                          value={editTreatmentDraft.shortDescription}
                          onChange={(e) =>
                            setEditTreatmentDraft({ ...editTreatmentDraft, shortDescription: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                        />
                        <textarea
                          rows={2}
                          required
                          value={editTreatmentDraft.details}
                          onChange={(e) => setEditTreatmentDraft({ ...editTreatmentDraft, details: e.target.value })}
                          className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                        />
                        <div className="flex flex-wrap items-center gap-3">
                          <input
                            value={editTreatmentDraft.indicationsText}
                            onChange={(e) =>
                              setEditTreatmentDraft({ ...editTreatmentDraft, indicationsText: e.target.value })
                            }
                            placeholder="Comma-separated indications"
                            className="flex-1 min-w-[200px] px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
                          />
                          <label className="inline-flex items-center gap-2 font-semibold text-[#12365B]">
                            <input
                              type="checkbox"
                              checked={editTreatmentDraft.hospitalApproved}
                              onChange={(e) =>
                                setEditTreatmentDraft({ ...editTreatmentDraft, hospitalApproved: e.target.checked })
                              }
                            />
                            Hospital Approved
                          </label>
                          <button type="submit" className="px-3 py-1.5 font-semibold text-white bg-[#2878B9] rounded-lg">
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTreatmentId(null);
                              setEditTreatmentDraft(null);
                            }}
                            className="px-3 py-1.5 font-semibold text-[#4A627D] bg-white border border-slate-200 rounded-lg"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="max-w-2xl">
                          <p className="font-bold text-[#12365B]">
                            {t.name}{' '}
                            <span className="font-normal text-[#4A627D]">
                              · {t.category} · {t.departmentName} ·{' '}
                              {t.hospitalApproved ? 'Hospital Approved' : 'Draft Template'}
                            </span>
                          </p>
                          <p className="text-[#4A627D] mt-0.5">{t.shortDescription}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                          <select
                            value={t.contentStatus || (t.published ? 'published' : 'draft')}
                            onChange={(e) =>
                              updateContentStatus(`/api/admin/treatments/${t.id}`, e.target.value as ContentStatus)
                            }
                            className="px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                          >
                            <option value="published">published</option>
                            <option value="draft">draft</option>
                            <option value="archived">archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTreatmentId(t.id);
                              setEditTreatmentDraft({
                                name: t.name,
                                category: t.category,
                                departmentSlug: t.departmentSlug,
                                shortDescription: t.shortDescription,
                                details: t.details,
                                indicationsText: (t.indications || []).join(', '),
                                hospitalApproved: t.hospitalApproved,
                              });
                            }}
                            className="text-[#2878B9] font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await authFetch(`/api/admin/treatments/${t.id}`, { method: 'DELETE' });
                              notifyAndReload('Service deleted.');
                            }}
                            className="text-rose-700 font-semibold"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/users', {
                    method: 'POST',
                    body: JSON.stringify({ ...newUser, isDemo: false }),
                  });
                  const json = await res.json();
                  if (res.ok) {
                    setNewUser({ fullName: '', email: '', phone: '', role: 'receptionist', password: '' });
                    notifyAndReload('User account created.');
                  } else {
                    setMsg(json.error || 'Could not create user.');
                  }
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-6 gap-3"
              >
                <input
                  required
                  placeholder="Full Name"
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  type="email"
                  required
                  placeholder="staff@sunandhospital.demo"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  placeholder="Phone"
                  value={newUser.phone}
                  onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as UserRole })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  <option value="receptionist">Receptionist</option>
                  <option value="doctor">Doctor</option>
                  <option value="patient">Patient</option>
                  <option value="super_admin">Super Admin</option>
                </select>
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="Password (8+)"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <button type="submit" className="min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  + Create Account
                </button>
              </form>

              {/* Mobile Users Cards */}
              <div className="md:hidden space-y-3">
                {data.users.map((u) => (
                  <div key={u.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-[#12365B]">{u.fullName}</p>
                        <p className="text-[#4A627D] break-all">{u.email}</p>
                      </div>
                      <span className="font-semibold text-[#2878B9] shrink-0">{u.role}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <span className="font-semibold text-[#4A627D]">{u.active ? 'Active' : 'Suspended'}</span>
                      {u.id !== user.id && (
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/users/${u.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ active: !u.active }),
                            });
                            notifyAndReload('Account status updated.');
                          }}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#F4F8FC] border border-slate-200 text-[#2878B9] font-semibold"
                        >
                          {u.active ? 'Suspend' : 'Activate'}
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
                      <th className="p-3">Name</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">Role</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.users.map((u) => (
                      <tr key={u.id}>
                        <td className="p-3 font-semibold text-[#12365B]">{u.fullName}</td>
                        <td className="p-3">{u.email}</td>
                        <td className="p-3">{u.role}</td>
                        <td className="p-3">{u.active ? 'Active' : 'Suspended'}</td>
                        <td className="p-3 text-right">
                          {u.id !== user.id && (
                            <button
                              type="button"
                              onClick={async () => {
                                await authFetch(`/api/admin/users/${u.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ active: !u.active }),
                                });
                                notifyAndReload('Account status updated.');
                              }}
                              className="text-[#2878B9] font-semibold"
                            >
                              {u.active ? 'Suspend' : 'Activate'}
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

          {tab === 'schedules' && (
            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <h1 className="text-lg font-bold text-[#12365B] mb-4">Doctor Schedules Overview ({data.schedules.length} Entries)</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                {data.schedules.slice(0, 24).map((s) => {
                  const doc = data.doctors.find((d) => d.id === s.doctorId);
                  return (
                    <div key={s.id} className="p-3 bg-[#F4F8FC] rounded-lg border border-slate-200">
                      <p className="font-bold text-[#12365B]">{doc?.name || s.doctorId}</p>
                      <p className="text-[#4A627D] tabular-nums">
                        Day {s.dayOfWeek} · {s.startTime}–{s.endTime}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'pages' && settingsDraft && (
            <div className="space-y-6">
              <form onSubmit={handleSaveSettings} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <h1 className="text-lg font-bold text-[#12365B]">Homepage Content &amp; Hero CMS Editor</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Top Announcement Bar Text</label>
                    <input
                      value={settingsDraft.announcementBarText || ''}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, announcementBarText: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Hero Headline</label>
                    <input
                      value={settingsDraft.heroHeadline}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Welcome Section Title</label>
                    <input
                      value={settingsDraft.homepage.welcomeTitle}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          homepage: { ...settingsDraft.homepage, welcomeTitle: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Hero Supporting Copy</label>
                    <textarea
                      rows={2}
                      value={settingsDraft.heroSubheadline}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, heroSubheadline: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Healthcare Philosophy Title</label>
                    <input
                      value={settingsDraft.homepage.philosophyTitle}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          homepage: { ...settingsDraft.homepage, philosophyTitle: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Healthcare Philosophy Description</label>
                    <textarea
                      rows={2}
                      value={settingsDraft.homepage.philosophyDescription}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          homepage: { ...settingsDraft.homepage, philosophyDescription: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
                <button type="submit" className="px-5 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  Save Homepage Content
                </button>
              </form>

              <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
                <h2 className="text-base font-bold text-[#12365B]">Content Pages</h2>
                {data.contentPages.map((p) => (
                  <div key={p.id} className="p-4 bg-[#F4F8FC] rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[#12365B]">{p.title}</p>
                      <p className="text-[#4A627D]">
                        /{p.slug} · {p.published ? 'Published' : 'Draft'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/pages/${p.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ published: !p.published }),
                        });
                        notifyAndReload('Page status updated.');
                      }}
                      className="text-[#2878B9] font-semibold"
                    >
                      Toggle Publish
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'blog' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/articles', {
                    method: 'POST',
                    body: JSON.stringify({
                      title: newArticle.title,
                      category: newArticle.category,
                      excerpt: newArticle.excerpt,
                      content: [newArticle.body],
                      contentStatus: 'published',
                      isDemo: false,
                    }),
                  });
                  if (res.ok) {
                    setNewArticle({ title: '', category: 'Preventive Healthcare', excerpt: '', body: '' });
                    notifyAndReload('Article published.');
                  }
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
              >
                <h1 className="text-base font-bold text-[#12365B]">Create Health Awareness Article ({data.articles.length} Total)</h1>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Article Title"
                    value={newArticle.title}
                    onChange={(e) => setNewArticle({ ...newArticle, title: e.target.value })}
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                  />
                  <select
                    value={newArticle.category}
                    onChange={(e) => setNewArticle({ ...newArticle, category: e.target.value })}
                    className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Preventive Healthcare">Preventive Healthcare</option>
                    <option value="General Wellness">General Wellness</option>
                    <option value="Women's Health">Women&apos;s Health</option>
                    <option value="Child Healthcare">Child Healthcare</option>
                    <option value="Seasonal Health Awareness">Seasonal Health Awareness</option>
                    <option value="Lifestyle & Nutrition">Lifestyle &amp; Nutrition</option>
                  </select>
                </div>
                <input
                  required
                  placeholder="Short Excerpt"
                  value={newArticle.excerpt}
                  onChange={(e) => setNewArticle({ ...newArticle, excerpt: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Article Body Paragraph"
                  value={newArticle.body}
                  onChange={(e) => setNewArticle({ ...newArticle, body: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  + Publish Article
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs">
                {data.articles.map((a) => (
                  <div key={a.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-[#12365B]">{a.title}</p>
                      <p className="text-[#4A627D]">
                        {a.category} · {a.publishedDate}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <select
                        value={a.contentStatus || (a.published ? 'published' : 'draft')}
                        onChange={(e) => updateContentStatus(`/api/admin/articles/${a.id}`, e.target.value as ContentStatus)}
                        className="px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                      >
                        <option value="published">published</option>
                        <option value="draft">draft</option>
                        <option value="archived">archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/articles/${a.id}`, { method: 'DELETE' });
                          notifyAndReload('Article deleted.');
                        }}
                        className="text-rose-700 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'news' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/news', {
                    method: 'POST',
                    body: JSON.stringify({ ...newNews, contentStatus: 'published', isDemo: false }),
                  });
                  if (res.ok) {
                    setNewNews({ title: '', kind: 'Announcement', dateLabel: 'December 2026', summary: '' });
                    notifyAndReload('News item added.');
                  }
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  required
                  placeholder="Headline"
                  value={newNews.title}
                  onChange={(e) => setNewNews({ ...newNews, title: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <select
                  value={newNews.kind}
                  onChange={(e) => setNewNews({ ...newNews, kind: e.target.value as NewsEvent['kind'] })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  <option value="Announcement">Announcement</option>
                  <option value="Awareness Camp">Awareness Camp</option>
                  <option value="Hospital Update">Hospital Update</option>
                  <option value="Seasonal Advisory">Seasonal Advisory</option>
                </select>
                <input
                  required
                  placeholder="Summary"
                  value={newNews.summary}
                  onChange={(e) => setNewNews({ ...newNews, summary: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  + Add Update
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs">
                {data.newsEvents.map((n) => (
                  <div key={n.id} className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-[#12365B]">{n.title}</p>
                      <p className="text-[#4A627D]">
                        {n.kind} · {n.dateLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <select
                        value={n.contentStatus || (n.published ? 'published' : 'draft')}
                        onChange={(e) => updateContentStatus(`/api/admin/news/${n.id}`, e.target.value as ContentStatus)}
                        className="px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                      >
                        <option value="published">published</option>
                        <option value="draft">draft</option>
                        <option value="archived">archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/news/${n.id}`, { method: 'DELETE' });
                          notifyAndReload('News item removed.');
                        }}
                        className="text-rose-700 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'gallery' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/gallery', {
                    method: 'POST',
                    body: JSON.stringify({ ...newGallery, isDemo: false }),
                  });
                  if (res.ok) {
                    setNewGallery({ title: '', category: 'Hospital Exterior', caption: '', imageUrl: IMG_HERO });
                    notifyAndReload('Gallery item added.');
                  }
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  required
                  placeholder="Photo Title"
                  value={newGallery.title}
                  onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <select
                  value={newGallery.category}
                  onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value as GalleryItem['category'] })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  {GALLERY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={newGallery.imageUrl}
                  onChange={(e) => setNewGallery({ ...newGallery, imageUrl: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
                >
                  {MEDIA_LIBRARY_ASSETS.map((a) => (
                    <option key={a.url} value={a.url}>
                      {a.label}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Caption"
                  value={newGallery.caption}
                  onChange={(e) => setNewGallery({ ...newGallery, caption: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  + Add Photo
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <h1 className="text-lg font-bold text-[#12365B]">Gallery Items ({data.gallery.length})</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {data.gallery.map((g) => (
                    <div key={g.id} className="p-4 bg-[#F4F8FC] rounded-lg border border-slate-200 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold text-[#12365B] truncate">{g.title}</p>
                        <p className="text-[#4A627D]">
                          {g.category} · {g.published ? 'Published' : 'Hidden'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/gallery/${g.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ published: !g.published }),
                            });
                            notifyAndReload('Gallery item updated.');
                          }}
                          className="text-[#2878B9] font-semibold"
                        >
                          {g.published ? 'Hide' : 'Show'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/gallery/${g.id}`, { method: 'DELETE' });
                            notifyAndReload('Gallery item deleted.');
                          }}
                          className="text-rose-700 font-semibold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'media' && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
              <div>
                <h1 className="text-lg font-bold text-[#12365B]">Media Library (Verified Brand Assets)</h1>
                <p className="text-xs text-[#4A627D]">
                  Copy imagery asset paths for reuse across Sunand Hospital articles, specialities, or gallery entries.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {MEDIA_LIBRARY_ASSETS.map((asset) => (
                  <div key={asset.url} className="rounded-xl border border-slate-200 overflow-hidden bg-[#F4F8FC]">
                    <div className="aspect-video bg-slate-100">
                      <HospitalImage src={asset.url} alt={asset.label} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-4 space-y-2">
                      <p className="text-xs font-bold text-[#12365B]">{asset.label}</p>
                      <p className="text-[11px] font-mono text-[#4A627D] truncate">{asset.url}</p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(asset.url);
                          setMsg(`Copied asset path: ${asset.url}`);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#12365B] bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
                      >
                        <Copy className="w-3.5 h-3.5 text-[#2878B9]" />
                        Copy Asset Path
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'testimonials' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/testimonials', {
                    method: 'POST',
                    body: JSON.stringify({ ...newTestimonial, approved: true, isDemo: false }),
                  });
                  if (res.ok) {
                    setNewTestimonial({ patientName: '', visitArea: 'Outpatient', quote: '' });
                    notifyAndReload('Consent-approved testimonial added.');
                  }
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  required
                  placeholder="Patient Name (Consent Verified)"
                  value={newTestimonial.patientName}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, patientName: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  required
                  placeholder="Visit Area"
                  value={newTestimonial.visitArea}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, visitArea: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  required
                  placeholder="Approved Patient Quote"
                  value={newTestimonial.quote}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  + Add Testimonial
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs">
                {data.testimonials.length === 0 ? (
                  <p className="p-4 text-[#4A627D]">No testimonials published yet. Promote consent-verified feedback from Enquiries or add approved patient feedback above.</p>
                ) : (
                  data.testimonials.map((t) => (
                    <div key={t.id} className="p-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-[#12365B]">
                          {t.patientName} ({t.visitArea})
                        </p>
                        <p className="text-[#4A627D]">“{t.quote}”</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/testimonials/${t.id}`, { method: 'DELETE' });
                          notifyAndReload('Testimonial removed.');
                        }}
                        className="text-rose-700 font-semibold shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'careers' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/careers', {
                    method: 'POST',
                    body: JSON.stringify({ ...newJob, isDemo: false }),
                  });
                  if (res.ok) {
                    setNewJob({ title: '', department: 'Nursing Services', experienceRequired: '1–3 years', description: '' });
                    notifyAndReload('Job opening added.');
                  }
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  required
                  placeholder="Job Title"
                  value={newJob.title}
                  onChange={(e) => setNewJob({ ...newJob, title: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  required
                  placeholder="Department"
                  value={newJob.department}
                  onChange={(e) => setNewJob({ ...newJob, department: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  required
                  placeholder="Description"
                  value={newJob.description}
                  onChange={(e) => setNewJob({ ...newJob, description: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  + Post Opening
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                <h2 className="text-base font-bold text-[#12365B]">Received Job Applications ({data.jobApplications.length})</h2>
                {data.jobApplications.length === 0 ? (
                  <p className="text-xs text-[#4A627D]">No candidate applications submitted yet.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {data.jobApplications.map((app) => (
                      <div key={app.id} className="p-3 bg-[#F4F8FC] rounded-lg border border-slate-200 flex justify-between">
                        <div>
                          <p className="font-bold text-[#12365B]">
                            {app.applicantName} — {app.openingTitle}
                          </p>
                          <p className="text-[#4A627D]">
                            {app.email} · {app.phone} · Resume: {app.resumeFileName}
                          </p>
                        </div>
                        <span className="font-semibold text-[#2878B9]">{app.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'enquiries' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-xl font-bold text-[#12365B]">Enquiries &amp; Feedback ({filteredEnquiries.length})</h1>
                {selectedEnqIds.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleBulkEnquiries('In Progress')}
                      className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-white bg-[#2878B9] rounded-lg"
                    >
                      Mark In Progress ({selectedEnqIds.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkEnquiries('Resolved')}
                      className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 rounded-lg"
                    >
                      Mark Resolved ({selectedEnqIds.length})
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Enquiries Cards */}
              <div className="md:hidden space-y-3">
                {pagedEnquiries.map((e) => (
                  <div key={e.id} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          className="mt-0.5 w-4 h-4 rounded"
                          checked={selectedEnqIds.includes(e.id)}
                          onChange={(ev) => {
                            setSelectedEnqIds((prev) =>
                              ev.target.checked ? [...prev, e.id] : prev.filter((x) => x !== e.id)
                            );
                          }}
                        />
                        <div>
                          <p className="font-bold text-[#12365B]">{e.name}</p>
                          <p className="text-[#4A627D] tabular-nums">{e.phone} · {e.enquiryType}</p>
                        </div>
                      </label>
                      <span className="font-semibold text-[#2878B9] shrink-0">{e.status}</span>
                    </div>
                    <p className="text-[#192C43] leading-relaxed">{e.message}</p>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      {(['In Progress', 'Resolved'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={async () => {
                            await authFetch(`/api/admin/enquiries/${e.id}`, {
                              method: 'PATCH',
                              body: JSON.stringify({ status: st }),
                            });
                            notifyAndReload('Enquiry status updated.');
                          }}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-[#F4F8FC] border border-slate-200 text-[#2878B9] font-semibold"
                        >
                          {st}
                        </button>
                      ))}
                      {e.enquiryType === 'Feedback' && (
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await authFetch(`/api/admin/enquiries/${e.id}/promote-testimonial`, {
                              method: 'POST',
                              body: JSON.stringify({}),
                            });
                            if (res.ok) notifyAndReload('Feedback promoted to published testimonial.');
                          }}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-emerald-700 text-white font-semibold"
                        >
                          Promote to Testimonial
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
                      <th className="p-3 w-8">
                        <input
                          type="checkbox"
                          checked={pagedEnquiries.length > 0 && pagedEnquiries.every((e) => selectedEnqIds.includes(e.id))}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedEnqIds(pagedEnquiries.map((x) => x.id));
                            else setSelectedEnqIds([]);
                          }}
                        />
                      </th>
                      <th className="p-3">Sender</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">Message</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pagedEnquiries.map((e) => (
                      <tr key={e.id}>
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={selectedEnqIds.includes(e.id)}
                            onChange={(ev) => {
                              setSelectedEnqIds((prev) =>
                                ev.target.checked ? [...prev, e.id] : prev.filter((x) => x !== e.id)
                              );
                            }}
                          />
                        </td>
                        <td className="p-3">
                          <p className="font-semibold text-[#12365B]">{e.name}</p>
                          <p className="text-[#4A627D] tabular-nums">{e.phone}</p>
                        </td>
                        <td className="p-3">{e.enquiryType}</td>
                        <td className="p-3 max-w-sm">{e.message}</td>
                        <td className="p-3 font-semibold">{e.status}</td>
                        <td className="p-3 text-right space-x-2">
                          {(['In Progress', 'Resolved'] as const).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={async () => {
                                await authFetch(`/api/admin/enquiries/${e.id}`, {
                                  method: 'PATCH',
                                  body: JSON.stringify({ status: st }),
                                });
                                notifyAndReload('Enquiry status updated.');
                              }}
                              className="text-[#2878B9] font-semibold"
                            >
                              {st}
                            </button>
                          ))}
                          {e.enquiryType === 'Feedback' && (
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await authFetch(`/api/admin/enquiries/${e.id}/promote-testimonial`, {
                                  method: 'POST',
                                  body: JSON.stringify({}),
                                });
                                if (res.ok) notifyAndReload('Feedback promoted to published testimonial.');
                              }}
                              className="text-emerald-700 font-semibold"
                            >
                              Promote to Testimonial
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-xs text-[#4A627D]">
                <span className="tabular-nums">
                  Page {enqPage} of {totalEnqPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={enqPage <= 1}
                    onClick={() => setEnqPage((p) => Math.max(1, p - 1))}
                    className="min-h-[40px] px-3.5 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={enqPage >= totalEnqPages}
                    onClick={() => setEnqPage((p) => Math.min(totalEnqPages, p + 1))}
                    className="min-h-[40px] px-3.5 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'packages' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/packages', {
                    method: 'POST',
                    body: JSON.stringify({ ...newPkg, demoPriceInr: Number(newPkg.demoPriceInr), contentStatus: 'published', isDemo: true }),
                  });
                  if (res.ok) {
                    setNewPkg({ name: '', category: 'General Preventive', demoPriceInr: '1999', description: '' });
                    notifyAndReload('Health package added.');
                  }
                }}
                className="bg-white p-5 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input
                  required
                  placeholder="Package Name"
                  value={newPkg.name}
                  onChange={(e) => setNewPkg({ ...newPkg, name: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  required
                  type="number"
                  placeholder="Price INR"
                  value={newPkg.demoPriceInr}
                  onChange={(e) => setNewPkg({ ...newPkg, demoPriceInr: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <input
                  required
                  placeholder="Description"
                  value={newPkg.description}
                  onChange={(e) => setNewPkg({ ...newPkg, description: e.target.value })}
                  className="px-3 py-2 text-xs border border-slate-200 rounded-lg"
                />
                <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  + Add Package
                </button>
              </form>

              <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs">
                {data.healthPackages.map((p) => (
                  <div key={p.id} className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-bold text-[#12365B]">
                        {p.name} · <span className="tabular-nums">₹{p.demoPriceInr}</span>
                      </p>
                      <p className="text-[#4A627D]">
                        {p.category} · {p.includedTests.length} tests
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        value={p.contentStatus || (p.published ? 'published' : 'draft')}
                        onChange={(e) => updateContentStatus(`/api/admin/packages/${p.id}`, e.target.value as ContentStatus)}
                        className="px-2 py-1 border border-slate-200 rounded bg-white text-xs"
                      >
                        <option value="published">published</option>
                        <option value="draft">draft</option>
                        <option value="archived">archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={async () => {
                          await authFetch(`/api/admin/packages/${p.id}`, { method: 'DELETE' });
                          notifyAndReload('Package deleted.');
                        }}
                        className="text-rose-700 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'reports' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <h1 className="text-lg font-bold text-[#12365B]">Export Appointment Report</h1>
                  <p className="text-xs text-[#4A627D]">Download CSV summary of all appointments with formula-safe escaping.</p>
                </div>
                <button
                  type="button"
                  onClick={downloadCsv}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg"
                >
                  <Download className="w-4 h-4" /> Export CSV
                </button>
              </div>

              <div className="bg-white p-6 rounded-xl border border-slate-200">
                <h2 className="text-base font-bold text-[#12365B] mb-4">Audit Logs ({data.auditLogs.length})</h2>
                <div className="space-y-2 max-h-96 overflow-y-auto text-xs">
                  {data.auditLogs.map((l) => (
                    <div key={l.id} className="p-3 bg-[#F4F8FC] rounded-lg border border-slate-200 flex justify-between gap-4">
                      <div>
                        <p className="font-bold text-[#12365B]">
                          {l.action} · {l.targetType}
                        </p>
                        <p className="text-[#4A627D]">{l.details}</p>
                      </div>
                      <span className="text-[#4A627D] tabular-nums shrink-0">
                        {l.actorName} · {l.createdAt.slice(0, 16).replace('T', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'settings' && settingsDraft && (
            <div className="space-y-6">
              <form onSubmit={handleSaveSettings} className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
                <div>
                  <h1 className="text-lg font-bold text-[#12365B]">Hospital Info, Contact Details &amp; Settings</h1>
                  <p className="text-xs text-[#4A627D]">
                    Enable Confirmed Contact Details only after entering real Sunand Hospital address, helpline, email, and map coordinates.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Hospital Name</label>
                    <input
                      value={settingsDraft.hospitalName}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, hospitalName: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Tagline</label>
                    <input
                      value={settingsDraft.tagline || ''}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Address Line 1</label>
                    <input
                      value={settingsDraft.addressLine1}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, addressLine1: e.target.value })}
                      placeholder="Verified street / building address"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">City, State &amp; PIN</label>
                    <input
                      value={settingsDraft.cityStatePin}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, cityStatePin: e.target.value })}
                      placeholder="City, State – PIN"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Confirmed Phone Helpline</label>
                    <input
                      value={settingsDraft.phone}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                      placeholder="+91 ..."
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Official Contact Email</label>
                    <input
                      type="email"
                      value={settingsDraft.contactEmail}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })}
                      placeholder="care@hospital-domain.in"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Consultation / Visiting Hours</label>
                    <input
                      value={settingsDraft.listedHours}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, listedHours: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Verified Map Embed URL (Optional HTTPS)</label>
                    <input
                      value={settingsDraft.mapEmbedUrl}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, mapEmbedUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">SEO Page Title</label>
                    <input
                      value={settingsDraft.seoTitle}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, seoTitle: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Google Analytics Measurement ID (Optional)</label>
                    <input
                      value={settingsDraft.analyticsId}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, analyticsId: e.target.value })}
                      placeholder="G-XXXXXXXXXX"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">Top Announcement Bar Text</label>
                    <input
                      value={settingsDraft.announcementBarText || ''}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, announcementBarText: e.target.value })}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">WhatsApp Enquiry Number (Authorised)</label>
                    <input
                      value={settingsDraft.whatsappNumber}
                      onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })}
                      placeholder="+91..."
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-3">
                    <label className="flex items-center gap-2 min-h-[40px] text-xs font-semibold text-[#12365B] cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded"
                        checked={Boolean(settingsDraft.detailsConfirmed)}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, detailsConfirmed: e.target.checked })}
                      />
                      Publish Contact Details as Confirmed
                    </label>
                    <label className="flex items-center gap-2 min-h-[40px] text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded"
                        checked={settingsDraft.whatsappEnabled}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappEnabled: e.target.checked })}
                      />
                      Show WhatsApp Button
                    </label>
                    <label className="flex items-center gap-2 min-h-[40px] text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded"
                        checked={settingsDraft.demoMode}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, demoMode: e.target.checked })}
                      />
                      Demo Mode Active
                    </label>
                  </div>
                </div>
                <button type="submit" className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg">
                  Save Settings
                </button>
              </form>

              <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-[#12365B]">One-Click Demo Data Reset</h2>
                  <p className="text-xs text-[#4A627D]">
                    Restores sample specialities, services, doctors, facilities, appointments, and articles without deleting real hospital records (`isDemo: false`).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#2878B9] hover:bg-[#12365B] rounded-lg shrink-0"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset Demo Data
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </PortalShell>
  );
}
