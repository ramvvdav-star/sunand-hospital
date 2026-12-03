import type {
  Appointment,
  Article,
  AuditLog,
  CareerOpening,
  ContentPage,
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
  SharedDocument,
  Testimonial,
  Treatment,
  UserAccount,
} from '../shared/types.ts';
import {
  IMG_CLINICAL,
  IMG_DOC_FEMALE,
  IMG_DOC_MALE,
  IMG_HERO,
  IMG_MATERNITY,
  IMG_RECEPTION,
  buildDemoDepartments,
  buildDemoDoctors,
  buildDemoFacilities,
  buildDemoTreatments,
} from './seedContentA.ts';
import {
  buildDemoArticles,
  buildDemoCareers,
  buildDemoGallery,
  buildDemoHealthPackages,
  buildDemoNewsEvents,
  buildDemoTestimonials,
} from './seedContentB.ts';

export { IMG_HERO, IMG_MATERNITY, IMG_CLINICAL, IMG_DOC_MALE, IMG_DOC_FEMALE, IMG_RECEPTION };

export const CURRENT_SEED_VERSION = 4;

export interface StoredUserRecord extends UserAccount {
  passwordHash: string;
}

export interface HospitalDatabase {
  seedVersion?: number;
  settings: HospitalSettings;
  adminClaimed: boolean;
  users: StoredUserRecord[];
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
  sharedDocuments: SharedDocument[];
}

function isoDateOffset(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

export function createInitialSettings(): HospitalSettings {
  return {
    hospitalName: 'Sunand Hospital',
    shortName: 'Sunand',
    tagline: 'Care That Puts You First.',
    supportingMessage: 'Compassionate Healthcare. Better Tomorrows.',
    operatingEntity: 'Sunand Hospital',
    detailsConfirmed: false,
    addressLine1: 'Official hospital address awaiting confirmation',
    addressLine2: 'Configurable in Admin Settings',
    cityStatePin: 'Location details updated upon confirmation',
    country: 'India',
    phone: 'Phone number awaiting management confirmation',
    contactEmail: 'contact@sunandhospital.demo',
    listedHours: 'Timings awaiting official hospital confirmation',
    hoursNote: 'Department timings, consultation schedules, and emergency scope are published once verified by hospital management.',
    directionsNote: 'Exact landmark directions and map coordinates will be published once official address details are confirmed in Admin Settings.',
    mapEmbedUrl: '',
    demoMode: true,
    whatsappEnabled: false,
    whatsappNumber: '',
    emailNotificationsEnabled: false,
    notificationEmail: '',
    analyticsId: '',
    seoTitle: 'Sunand Hospital — Care That Puts You First.',
    seoDescription:
      'At Sunand Hospital, quality healthcare begins with compassion, trust, and a commitment to every patient’s well-being. Explore medical departments, services, health awareness, and appointments.',
    heroHeadline: 'Your Health Deserves the Best Care.',
    heroSubheadline:
      "At Sunand Hospital, we believe that quality healthcare begins with compassion, trust and a commitment to every patient's well-being.",
    heroNotice:
      'Preview & Setup Mode · Official hospital address, phone, departments, and clinicians are configurable and confirmed via the Super Admin Portal.',
    announcementBarText:
      'Sunand Hospital · Care That Puts You First. · Hospital address, timings, and specialities are managed & confirmed by administration.',
    homepage: {
      welcomeEyebrow: 'Welcome to Sunand Hospital',
      welcomeTitle: 'Compassionate Healthcare. Better Tomorrows.',
      welcomeParagraphs: [
        'At Sunand Hospital, every aspect of care is designed around clarity, clinical responsibility, and genuine human warmth. From the moment a patient checks in until follow-up guidance at home, we work to ensure families feel heard, respected, and well informed.',
        'Our care philosophy centres on thoughtful communication, structured outpatient scheduling, and evidence-based medical judgement—without rushed appointments or unclear guidance.',
      ],
      philosophyTitle: 'Our Healthcare Philosophy',
      philosophyDescription:
        'Quality care relies on trust between patient and clinician. We focus on attentive listening, hygienic clinical surroundings, and transparent coordination across every stage of consultation.',
      whyChooseTitle: 'Why Choose Sunand Hospital?',
      whyChooseSubtitle:
        'Key principles shaping our patient experience—all statements remain directly editable by hospital management.',
      whyChooseCards: [
        {
          id: 'wc-1',
          title: 'Patient-Centred Healthcare',
          description: 'Care plans and conversations tailored respectfully around each patient’s comfort, privacy, and questions.',
          iconKey: 'HeartHandshake',
        },
        {
          id: 'wc-2',
          title: 'Experienced Medical Professionals',
          description: 'Structured clinical directory connecting patients with specialists once verified and scheduled by management.',
          iconKey: 'Stethoscope',
        },
        {
          id: 'wc-3',
          title: 'Convenient Appointments',
          description: 'Simple online consultation requests, live slot checks, and clear booking reference tracking.',
          iconKey: 'CalendarCheck',
        },
        {
          id: 'wc-4',
          title: 'Comprehensive Healthcare Information',
          description: 'Plain-language department overviews, visit preparation guidance, and seasonal wellness education.',
          iconKey: 'BookOpen',
        },
        {
          id: 'wc-5',
          title: 'Patient Support',
          description: 'Attentive front-desk coordination, bilingual English and Hindi guidance, and clear admission/visit notes.',
          iconKey: 'Users',
        },
        {
          id: 'wc-6',
          title: 'Commitment to Responsible Medical Care',
          description: 'Honest, verified communication—advertising only services, facilities, and schedules confirmed by leadership.',
          iconKey: 'ShieldCheck',
        },
      ],
      appointmentSectionTitle: 'Request a Consultation',
      appointmentSectionSubtitle:
        'Submit an appointment request online in minutes. Reception verifies clinician rosters and confirms your scheduled visit.',
      contactSectionNote:
        'Hospital contact details and location map below update automatically once verified in the Super Admin Portal.',
    },
    updatedAt: new Date().toISOString(),
  };
}

export function createSeedData(hashFn: (plain: string) => string): HospitalDatabase {
  const now = new Date().toISOString();

  const departments = buildDemoDepartments();
  const treatments = buildDemoTreatments();
  const doctors = buildDemoDoctors();
  const facilities = buildDemoFacilities();
  const healthPackages = buildDemoHealthPackages();
  const articles = buildDemoArticles();
  const gallery = buildDemoGallery();
  const testimonials = buildDemoTestimonials();
  const newsEvents = buildDemoNewsEvents();
  const careerOpenings = buildDemoCareers();

  const defaultMorningSlots = ['09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00'];
  const defaultAfternoonSlots = ['14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];
  const schedules: DoctorSchedule[] = [];
  doctors.forEach((doc, idx) => {
    const slots = idx % 2 === 0 ? defaultMorningSlots : defaultAfternoonSlots;
    for (let day = 0; day <= 6; day++) {
      if (day === 0 && !['doc-1', 'doc-3'].includes(doc.id)) continue;
      schedules.push({
        id: `sched-${doc.id}-${day}`,
        doctorId: doc.id,
        dayOfWeek: day,
        startTime: slots[0],
        endTime: slots[slots.length - 1],
        slotDurationMinutes: 30,
        slots: [...slots],
        active: true,
        isDemo: true,
      });
    }
  });

  const demoStaffHash = hashFn('SunandDemo#2026');
  const demoPatientHash = hashFn('PatientDemo#2026');

  const users: StoredUserRecord[] = [
    {
      id: 'user-admin-1',
      email: 'admin@sunandhospital.demo',
      fullName: 'Sunand Super Administrator',
      phone: '+91 00000 00000',
      role: 'super_admin',
      isDemo: true,
      active: true,
      createdAt: now,
      passwordHash: '',
    },
    {
      id: 'user-rec-1',
      email: 'reception1@sunandhospital.demo',
      fullName: 'Priya Nair (Demo Receptionist)',
      phone: '+91 98110 10001',
      role: 'receptionist',
      isDemo: true,
      active: true,
      createdAt: now,
      passwordHash: demoStaffHash,
    },
    {
      id: 'user-rec-2',
      email: 'reception2@sunandhospital.demo',
      fullName: 'Rakesh Joshi (Demo Receptionist)',
      phone: '+91 98110 10002',
      role: 'receptionist',
      isDemo: true,
      active: true,
      createdAt: now,
      passwordHash: demoStaffHash,
    },
  ];

  doctors.forEach((doc, idx) => {
    users.push({
      id: `user-doc-${idx + 1}`,
      email: `${doc.slug}@sunandhospital.demo`,
      fullName: doc.name,
      phone: `+91 98110 200${String(idx + 1).padStart(2, '0')}`,
      role: 'doctor',
      doctorId: doc.id,
      isDemo: true,
      active: true,
      createdAt: now,
      passwordHash: demoStaffHash,
    });
  });

  const samplePatientNames = [
    'Aarav Mehta',
    'Sunita Devi',
    'Rohan Kapoor',
    'Pooja Sharma',
    'Deepak Yadav',
    'Nisha Verma',
    'Harish Chander',
    'Rekha Bansal',
  ];

  samplePatientNames.forEach((name, idx) => {
    users.push({
      id: `user-pat-${idx + 1}`,
      email: `patient${idx + 1}@sunandhospital.demo`,
      fullName: `${name} (Demo Patient)`,
      phone: `+91 98111 300${String(idx + 1).padStart(2, '0')}`,
      role: 'patient',
      age: 26 + ((idx * 4) % 42),
      gender: idx % 2 === 0 ? 'Male' : 'Female',
      address: 'Sample Patient Address (Demo)',
      bloodGroup: ['O+', 'A+', 'B+', 'AB+'][idx % 4],
      isDemo: true,
      active: true,
      createdAt: now,
      passwordHash: demoPatientHash,
    });
  });

  const statuses: Appointment['status'][] = [
    'CONFIRMED',
    'PENDING',
    'COMPLETED',
    'CONFIRMED',
    'RESCHEDULE_REQUESTED',
    'CANCELLED',
    'PENDING',
    'CONFIRMED',
  ];
  const reasons = [
    'Routine adult health checkup and BP review',
    'Women’s health consultation and antenatal wellness check',
    'Child growth review and seasonal fever guidance',
    'Knee discomfort and posture mobility consultation',
    'Preventive cardiovascular risk review',
    'Skin allergy and seasonal rash consultation',
    'Sinus discomfort and ear evaluation',
    'Post-injury physiotherapy mobility session',
  ];

  const appointments: Appointment[] = Array.from({ length: 16 }).map((_, idx) => {
    const doc = doctors[idx % doctors.length];
    const pat = users.find((u) => u.id === `user-pat-${(idx % samplePatientNames.length) + 1}`)!;
    const dayOffset = (idx % 5) - 1;
    const dateStr = isoDateOffset(dayOffset);
    const slotList = idx % 2 === 0 ? defaultMorningSlots : defaultAfternoonSlots;
    const slot = slotList[(idx * 2) % slotList.length];
    const status = dayOffset < 0 && idx % 3 === 0 ? 'COMPLETED' : statuses[idx % statuses.length];
    return {
      id: `appt-${idx + 1}`,
      referenceNumber: `SH-${dateStr.replace(/-/g, '')}-${String(1001 + idx)}`,
      patientUserId: pat.id,
      patientName: pat.fullName,
      patientPhone: pat.phone,
      patientEmail: pat.email,
      patientAge: pat.age || 32,
      patientGender: pat.gender || 'Female',
      departmentId: doc.departmentId,
      departmentName: doc.departmentName,
      doctorId: doc.id,
      doctorName: doc.name,
      appointmentDate: dateStr,
      timeSlot: slot,
      appointmentType: idx % 3 === 0 ? 'Follow-up' : 'New Consultation',
      reasonForVisit: `${reasons[idx % reasons.length]} (Demo Record)`,
      status,
      requestedRescheduleDate: status === 'RESCHEDULE_REQUESTED' ? isoDateOffset(dayOffset + 2) : undefined,
      requestedRescheduleSlot: status === 'RESCHEDULE_REQUESTED' ? '11:30' : undefined,
      rescheduleReason: status === 'RESCHEDULE_REQUESTED' ? 'Schedule adjustment requested (Demo)' : undefined,
      queueToken: status === 'CONFIRMED' ? `Q-${String(idx + 10)}` : undefined,
      consentAccepted: true,
      isDemo: true,
      createdAt: now,
      updatedAt: now,
    };
  });

  const enquiries: Enquiry[] = Array.from({ length: 6 }).map((_, idx) => ({
    id: `enq-${idx + 1}`,
    name: `${['Rakesh', 'Seema', 'Deepak', 'Nandini', 'Alok', 'Komal'][idx]} Verma (Demo)`,
    phone: `+91 98112 400${String(idx + 10)}`,
    email: `enquiry${idx + 1}@example.demo`,
    enquiryType: (['Health Package', 'General Enquiry', 'Department Query', 'Feedback', 'Newsletter', 'General Enquiry'] as const)[idx],
    relatedItem: idx === 0 ? healthPackages[0].name : undefined,
    message:
      idx === 4
        ? 'Subscribed to Sunand Hospital preventive health articles (Demo).'
        : `Sample enquiry #${idx + 1} requesting outpatient timings and visit information.`,
    status: (['New', 'In Progress', 'Resolved'] as const)[idx % 3],
    isDemo: true,
    createdAt: now,
  }));

  const notifications: NotificationItem[] = Array.from({ length: 12 }).map((_, idx) => ({
    id: `notif-${idx + 1}`,
    targetRole: (['receptionist', 'super_admin', 'doctor', 'patient'] as const)[idx % 4],
    targetUserId: idx % 4 === 2 ? 'user-doc-1' : idx % 4 === 3 ? 'user-pat-1' : undefined,
    title: [
      'New Appointment Request (Demo)',
      'Appointment Confirmed (Demo)',
      'Reschedule Request Received (Demo)',
      'General Enquiry Logged (Demo)',
    ][idx % 4],
    message: `Demo notification #${idx + 1}: Reference SH-${isoDateOffset(0).replace(/-/g, '')}-${1001 + idx} updated in preview sandbox.`,
    category: (['Appointment', 'Schedule', 'Enquiry', 'System'] as const)[idx % 4],
    read: idx > 4,
    isDemo: true,
    createdAt: now,
  }));

  const contentPages: ContentPage[] = [
    {
      id: 'page-about',
      slug: 'about',
      title: 'About Sunand Hospital',
      subtitle: 'Care That Puts You First. · Compassionate Healthcare. Better Tomorrows.',
      sections: [
        {
          heading: 'Patient-First Healthcare Philosophy',
          body: 'Sunand Hospital is established around a clear healthcare commitment: treating every visitor with empathy, respect, clinical clarity, and responsible communication.',
        },
        {
          heading: 'Transparent Information Standards',
          body: 'All hospital addresses, telephone numbers, medical specialities, clinician profiles, and facility listings are managed directly by leadership and published only once confirmed.',
        },
      ],
      contentStatus: 'published',
      isDemo: true,
      published: true,
      updatedAt: now,
    },
    {
      id: 'page-patient-care',
      slug: 'patient-care',
      title: 'Patient Care & Visit Guidelines',
      subtitle: 'Helpful preparation, registration, and support guidance for visiting patients and families',
      sections: [
        {
          heading: 'Appointment Confirmation & Reception Desk',
          body: 'Online appointment requests create a pending entry confirmed by the Sunand Hospital Reception Desk once clinician schedules are verified.',
        },
      ],
      contentStatus: 'published',
      isDemo: true,
      published: true,
      updatedAt: now,
    },
  ];

  const sharedDocuments: SharedDocument[] = [
    {
      id: 'sdoc-1',
      patientUserId: 'user-pat-1',
      title: 'Pre-Visit Preparation Checklist (Demo)',
      category: 'Care Instructions',
      issuedDate: isoDateOffset(-1),
      summary: 'Sample preparation checklist reminding patients to bring past prescriptions, lab reports, and valid photo ID.',
      isDemo: true,
    },
    {
      id: 'sdoc-2',
      patientUserId: 'user-pat-1',
      title: 'Consultation Request Slip Summary (Demo)',
      category: 'Appointment Slip',
      issuedDate: isoDateOffset(0),
      summary: 'Sample consultation confirmation document issued via Reception Portal.',
      isDemo: true,
    },
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'audit-1',
      actorId: 'system',
      actorName: 'Platform Initialiser',
      actorRole: 'super_admin',
      action: 'SUNAND_DATASET_SEEDED',
      targetType: 'System',
      targetId: 'seed-v4',
      details: 'Initialised Sunand Hospital configurable specialities, sample clinicians, and multi-role workflows.',
      createdAt: now,
    },
  ];

  const jobApplications: JobApplication[] = [];

  return {
    seedVersion: CURRENT_SEED_VERSION,
    settings: createInitialSettings(),
    adminClaimed: Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0),
    users,
    departments,
    treatments,
    doctors,
    schedules,
    appointments,
    facilities,
    healthPackages,
    articles,
    gallery,
    testimonials,
    newsEvents,
    careerOpenings,
    jobApplications,
    enquiries,
    notifications,
    auditLogs,
    contentPages,
    sharedDocuments,
  };
}
