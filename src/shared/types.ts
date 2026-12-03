export type UserRole = 'super_admin' | 'receptionist' | 'doctor' | 'patient';

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'RESCHEDULE_REQUESTED';

export type AppointmentType = 'New Consultation' | 'Follow-up';

export type ContentStatus = 'draft' | 'published' | 'archived';

export type Language = 'en' | 'hi';

export type TreatmentCategory =
  | 'General Medicine'
  | 'Gynaecology & Obstetrics'
  | 'Paediatrics'
  | 'Orthopaedics'
  | 'Cardiology'
  | 'Dermatology'
  | 'ENT'
  | 'General Surgery'
  | 'Physiotherapy'
  | 'Emergency Medicine';

export interface WhyChooseCard {
  id: string;
  title: string;
  description: string;
  iconKey: string;
}

export interface HomepageContent {
  welcomeEyebrow: string;
  welcomeTitle: string;
  welcomeParagraphs: string[];
  philosophyTitle: string;
  philosophyDescription: string;
  whyChooseTitle: string;
  whyChooseSubtitle: string;
  whyChooseCards: WhyChooseCard[];
  appointmentSectionTitle: string;
  appointmentSectionSubtitle: string;
  contactSectionNote: string;
}

export interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  doctorId?: string;
  age?: number;
  gender?: string;
  address?: string;
  bloodGroup?: string;
  isDemo: boolean;
  active: boolean;
  createdAt: string;
}

export interface HospitalSettings {
  hospitalName: string;
  shortName?: string;
  tagline?: string;
  supportingMessage?: string;
  operatingEntity: string;
  detailsConfirmed: boolean;
  addressLine1: string;
  addressLine2: string;
  cityStatePin: string;
  country: string;
  phone: string;
  contactEmail: string;
  listedHours: string;
  hoursNote: string;
  directionsNote: string;
  mapEmbedUrl: string;
  demoMode: boolean;
  whatsappEnabled: boolean;
  whatsappNumber: string;
  emailNotificationsEnabled: boolean;
  notificationEmail: string;
  analyticsId: string;
  seoTitle: string;
  seoDescription: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroNotice: string;
  announcementBarText?: string;
  homepage: HomepageContent;
  updatedAt: string;
}

export interface Department {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  overview: string;
  scopeOfSpeciality?: string;
  services: string[];
  conditionsTreated: string[];
  symptomsWarningSigns?: string[];
  diagnosticApproaches?: string[];
  treatmentCategories?: string[];
  availableProcedures?: string[];
  preparationGuidance?: string;
  consultationInfo?: string;
  patientGuidance?: string;
  facilities: string[];
  faqs: { q: string; a: string }[];
  demoPhoneExt: string;
  iconKey: string;
  imageUrl: string;
  confirmedByManagement: boolean;
  contentStatus?: ContentStatus;
  isDemo: boolean;
  published: boolean;
  displayOrder: number;
}

export interface Treatment {
  id: string;
  slug: string;
  name: string;
  category: TreatmentCategory;
  departmentSlug: string;
  departmentName: string;
  shortDescription: string;
  details: string;
  indications: string[];
  hospitalApproved: boolean;
  contentStatus?: ContentStatus;
  isDemo: boolean;
  published: boolean;
  displayOrder: number;
}

export interface Doctor {
  id: string;
  slug: string;
  name: string;
  departmentId: string;
  departmentName: string;
  qualification: string;
  speciality: string;
  experienceYears: number;
  timings: string;
  languages: string[];
  availabilityStatus: 'Available' | 'Limited Slots' | 'On Leave';
  consultationFeeDemo: number;
  bio: string;
  areasOfInterest?: string[];
  consultationApproach?: string;
  imageUrl: string;
  contentStatus?: ContentStatus;
  isDemo: boolean;
  published: boolean;
}

export interface DoctorSchedule {
  id: string;
  doctorId: string;
  dayOfWeek: number; // 0 (Sun) - 6 (Sat)
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  slots: string[];
  active: boolean;
  isDemo: boolean;
}

export interface Appointment {
  id: string;
  referenceNumber: string;
  patientUserId?: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  patientAge: number;
  patientGender?: string;
  departmentId: string;
  departmentName: string;
  doctorId: string;
  doctorName: string;
  appointmentDate: string;
  timeSlot: string;
  appointmentType: AppointmentType;
  reasonForVisit: string;
  additionalMessage?: string;
  status: AppointmentStatus;
  requestedRescheduleDate?: string;
  requestedRescheduleSlot?: string;
  rescheduleReason?: string;
  receptionistNotes?: string;
  doctorNotes?: string;
  queueToken?: string;
  consentAccepted: boolean;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FacilityInfo {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  serviceExplanation?: string;
  patientGuidance?: string;
  relatedDepartmentSlugs?: string[];
  highlights: string[];
  availabilityNote: string;
  imageUrl: string;
  confirmedByManagement: boolean;
  contentStatus?: ContentStatus;
  isDemo: boolean;
  published: boolean;
}

export interface HealthPackage {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  ageSuitability: string;
  includedTests: string[];
  preparationInstructions?: string;
  demoPriceInr: number;
  durationEstimate: string;
  fastingRequired: boolean;
  contentStatus?: ContentStatus;
  isDemo: boolean;
  published: boolean;
}

export interface ArticleSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string[];
  sections?: ArticleSection[];
  keyTakeaways?: string[];
  whenToSeekCare?: string;
  suggestedDepartmentSlug?: string;
  authorName: string;
  authorRole: string;
  medicalReviewStatus: string;
  publishedDate: string;
  readingTimeMinutes: number;
  imageUrl: string;
  contentStatus?: ContentStatus;
  isDemo: boolean;
  published: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category:
    | 'Hospital Exterior'
    | 'Reception'
    | 'Consultation Rooms'
    | 'Patient Waiting Area'
    | 'Departments'
    | 'Hospital Facilities'
    | 'Waiting Area'
    | 'Patient Rooms'
    | 'Medical Equipment'
    | 'Diagnostic Areas'
    | 'Awareness Events'
    | 'Community Activities';
  caption: string;
  imageUrl: string;
  contentStatus?: ContentStatus;
  isDemo: boolean;
  published: boolean;
}

export interface Testimonial {
  id: string;
  patientName: string;
  visitArea: string;
  quote: string;
  outcomeSummary: string;
  dateLabel: string;
  approved?: boolean;
  contentStatus?: ContentStatus;
  isDemo: boolean;
  published: boolean;
}

export interface NewsEvent {
  id: string;
  title: string;
  kind: 'Announcement' | 'Awareness Camp' | 'Hospital Update' | 'Seasonal Advisory';
  dateLabel: string;
  location: string;
  summary: string;
  contentStatus?: ContentStatus;
  isDemo: boolean;
  published: boolean;
}

export interface CareerOpening {
  id: string;
  title: string;
  department: string;
  employmentType: 'Full-Time' | 'Part-Time' | 'Contract';
  experienceRequired: string;
  location: string;
  description: string;
  responsibilities?: string[];
  requirements: string[];
  contentStatus?: ContentStatus;
  isDemo: boolean;
  published: boolean;
}

export interface JobApplication {
  id: string;
  openingId: string;
  openingTitle: string;
  applicantName: string;
  email: string;
  phone: string;
  experienceYears: string;
  coverNote: string;
  resumeFileName: string;
  resumeSizeBytes: number;
  status: 'Received' | 'Under Review' | 'Shortlisted' | 'Archived';
  createdAt: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  enquiryType: 'Health Package' | 'General Enquiry' | 'Department Query' | 'Feedback' | 'Newsletter';
  relatedItem?: string;
  message: string;
  status: 'New' | 'In Progress' | 'Resolved';
  isDemo: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  targetRole: UserRole | 'all';
  targetUserId?: string;
  title: string;
  message: string;
  category: 'Appointment' | 'System' | 'Enquiry' | 'Schedule';
  read: boolean;
  isDemo: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole | 'public';
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface ContentPage {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  sections: { heading: string; body: string }[];
  contentStatus?: ContentStatus;
  isDemo: boolean;
  published: boolean;
  updatedAt: string;
}

export interface SharedDocument {
  id: string;
  patientUserId: string;
  title: string;
  category: 'Appointment Slip' | 'Care Instructions' | 'Receipt Summary';
  issuedDate: string;
  summary: string;
  isDemo: boolean;
}
