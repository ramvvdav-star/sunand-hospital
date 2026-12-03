import express from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import {
  hashPassword,
  optionalAuth,
  rateLimit,
  requireAuth,
  requireRole,
  signSessionToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './auth.ts';
import { appendAuditLog, getDb, getUploadDir, resetDemoDataOnly, saveDb } from './db.ts';
import { IMG_CLINICAL, IMG_DOC_MALE, IMG_HERO, IMG_RECEPTION } from '../shared/mediaUrls.ts';
import type {
  Appointment,
  AppointmentStatus,
  Article,
  CareerOpening,
  Department,
  Doctor,
  FacilityInfo,
  GalleryItem,
  HealthPackage,
  NewsEvent,
  Testimonial,
  Treatment,
  UserAccount,
  UserRole,
} from '../shared/types.ts';

dotenv.config();

function sanitizeUser(u: UserAccount & { passwordHash?: string }): UserAccount {
  const { passwordHash: _ignored, ...rest } = u;
  return rest;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string): boolean {
  return /^[+\d\s()-]{7,20}$/.test(phone);
}

function generateBookingRef(dateStr: string): string {
  const compact = dateStr.replace(/-/g, '').slice(0, 8);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SH-${compact}-${rand}`;
}

function getSlotsForDoctorDate(doctorId: string, dateStr: string): string[] {
  const db = getDb();
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return [];
  const dayOfWeek = parsed.getDay();
  const sched = db.schedules.find((s) => s.doctorId === doctorId && s.dayOfWeek === dayOfWeek && s.active);
  if (sched && sched.slots.length > 0) return sched.slots;
  const fallback = db.schedules.find((s) => s.doctorId === doctorId && s.active);
  return fallback ? fallback.slots : ['10:00', '10:30', '11:00', '11:30', '12:00', '16:00', '16:30'];
}

function isSlotTaken(doctorId: string, dateStr: string, slot: string, excludeApptId?: string): boolean {
  const db = getDb();
  return db.appointments.some(
    (a) =>
      a.id !== excludeApptId &&
      a.doctorId === doctorId &&
      a.appointmentDate === dateStr &&
      a.timeSlot === slot &&
      a.status !== 'CANCELLED' &&
      a.status !== 'REJECTED'
  );
}

function csvSafeCell(val: unknown): string {
  const raw = String(val ?? '');
  const neutralized = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function createApiApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  getDb();

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'sunand-hospital-api',
      runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-server',
    });
  });

  app.get('/robots.txt', (req, res) => {
    const base = `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /portal/\nDisallow: /api/\nSitemap: ${base}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const db = getDb();
    const base = `${req.protocol}://${req.get('host')}`;
    const staticPaths = [
      '/',
      '/about',
      '/about/our-story',
      '/about/vision-mission',
      '/about/mission-vision',
      '/about/core-values',
      '/about/philosophy',
      '/about/leadership',
      '/about/infrastructure',
      '/about/patient-commitment',
      '/about/quality-safety',
      '/about/community-healthcare',
      '/about/future-vision',
      '/about/faq',
      '/faqs',
      '/departments',
      '/treatments',
      '/doctors',
      '/facilities',
      '/patient-care',
      '/patient-guidelines',
      '/patient-care/patient-guide',
      '/patient-care/admission-process',
      '/patient-care/discharge-process',
      '/patient-care/visitor-guidelines',
      '/patient-care/patient-rights',
      '/patient-care/insurance-cashless',
      '/patient-care/downloads',
      '/health-packages',
      '/health-packages/compare',
      '/blog',
      '/news-events',
      '/gallery',
      '/testimonials',
      '/careers',
      '/contact',
      '/book-appointment',
      '/appointments/status',
      '/appointments/cancel',
      '/appointments/reschedule',
      '/appointments/faq',
      '/sitemap',
      '/legal/privacy-policy',
      '/legal/terms',
      '/legal/medical-disclaimer',
      '/legal/cancellation-policy',
      '/legal/cookie-policy',
      '/legal/accessibility',
      '/legal/patient-consent',
    ];
    const isLive = (item: { published: boolean; contentStatus?: string }) =>
      item.published && item.contentStatus !== 'draft' && item.contentStatus !== 'archived';
    const dynamicPaths = [
      ...db.departments.filter(isLive).map((d) => `/departments/${d.slug}`),
      ...db.doctors.filter(isLive).map((d) => `/doctors/${d.slug}`),
      ...db.facilities.filter(isLive).map((f) => `/facilities/${f.slug}`),
      ...db.articles.filter(isLive).map((a) => `/blog/${a.slug}`),
    ];
    const urls = [...staticPaths, ...dynamicPaths]
      .map((p) => `<url><loc>${base}${p}</loc><changefreq>weekly</changefreq></url>`)
      .join('');
    res
      .type('application/xml')
      .send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  });

  // ---------------------------------------------------
  // PUBLIC BOOTSTRAP & READ ROUTES
  // ---------------------------------------------------
  app.get('/api/public/bootstrap', (_req, res) => {
    const db = getDb();
    const demoMode = db.settings.demoMode;
    const isLive = (item: { published: boolean; contentStatus?: string }) =>
      item.published && item.contentStatus !== 'draft' && item.contentStatus !== 'archived';

    res.json({
      settings: db.settings,
      departments: db.departments
        .filter((d) => isLive(d) && (demoMode || d.confirmedByManagement))
        .sort((a, b) => a.displayOrder - b.displayOrder),
      treatments: (db.treatments || [])
        .filter((t) => isLive(t) && (demoMode || t.hospitalApproved))
        .sort((a, b) => a.displayOrder - b.displayOrder),
      doctors: db.doctors.filter((d) => isLive(d) && (demoMode || !d.isDemo)),
      facilities: db.facilities.filter((f) => isLive(f) && (demoMode || f.confirmedByManagement)),
      healthPackages: db.healthPackages.filter((p) => isLive(p) && (demoMode || !p.isDemo)),
      articles: db.articles.filter(isLive),
      gallery: db.gallery.filter((g) => isLive(g) && (demoMode || !g.isDemo)),
      testimonials: db.testimonials.filter((t) => isLive(t) && t.approved !== false && (demoMode || !t.isDemo)),
      newsEvents: db.newsEvents.filter(isLive),
      careerOpenings: db.careerOpenings.filter(isLive),
      contentPages: db.contentPages.filter(isLive),
    });
  });

  app.get('/api/public/slots', (req, res) => {
    const doctorId = String(req.query.doctorId || '').trim();
    const departmentId = String(req.query.departmentId || '').trim();
    const dateStr = String(req.query.date || '').trim();
    if (!doctorId || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return res.status(400).json({ error: 'Valid doctorId and YYYY-MM-DD date are required.' });
    }
    const db = getDb();
    if (doctorId === 'any') {
      const deptDoctors = db.doctors.filter(
        (d) =>
          d.published &&
          (db.settings.demoMode || !d.isDemo) &&
          (!departmentId || d.departmentId === departmentId) &&
          d.availabilityStatus !== 'On Leave'
      );
      if (deptDoctors.length === 0) {
        return res.json({ slots: [], availabilityStatus: 'On Leave' });
      }
      const slotMap = new Map<string, boolean>();
      for (const doc of deptDoctors) {
        const docSlots = getSlotsForDoctorDate(doc.id, dateStr);
        for (const time of docSlots) {
          const free = !isSlotTaken(doc.id, dateStr, time);
          slotMap.set(time, Boolean(slotMap.get(time)) || free);
        }
      }
      const slots = Array.from(slotMap.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([time, available]) => ({ time, available }));
      return res.json({ slots, availabilityStatus: 'Available' });
    }

    const doctor = db.doctors.find((d) => d.id === doctorId && d.published);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }
    if (doctor.availabilityStatus === 'On Leave') {
      return res.json({ slots: [], availabilityStatus: doctor.availabilityStatus });
    }
    const rawSlots = getSlotsForDoctorDate(doctorId, dateStr);
    const slots = rawSlots.map((time) => ({
      time,
      available: !isSlotTaken(doctorId, dateStr, time),
    }));
    res.json({ slots, availabilityStatus: doctor.availabilityStatus });
  });

  app.post('/api/public/appointments', rateLimit(20, 60_000), optionalAuth, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const body = req.body || {};
    const patientName = String(body.patientName || '').trim();
    const patientPhone = String(body.patientPhone || '').trim();
    const patientEmail = String(body.patientEmail || '').trim();
    const rawAge = body.patientAge;
    const patientAge = rawAge === '' || rawAge === undefined || rawAge === null ? 30 : Number(rawAge);
    const patientGender = String(body.patientGender || '').trim() || 'Prefer not to say';
    const departmentId = String(body.departmentId || '').trim();
    const requestedDoctorId = String(body.doctorId || '').trim();
    const appointmentDate = String(body.appointmentDate || '').trim();
    const timeSlot = String(body.timeSlot || '').trim();
    const appointmentType = body.appointmentType === 'Follow-up' ? 'Follow-up' : 'New Consultation';
    const reasonForVisit = String(body.reasonForVisit || '').trim();
    const additionalMessage = String(body.additionalMessage || '').trim();
    const consentAccepted = Boolean(body.consentAccepted);

    if (!patientName || patientName.length < 2) {
      return res.status(400).json({ error: 'Please provide the patient full name.' });
    }
    if (!isValidPhone(patientPhone)) {
      return res.status(400).json({ error: 'Please provide a valid contact phone number.' });
    }
    if (patientEmail && !isValidEmail(patientEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email address or leave it blank.' });
    }
    if (!Number.isFinite(patientAge) || patientAge < 0 || patientAge > 120) {
      return res.status(400).json({ error: 'Please enter a valid patient age (0–120).' });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
      return res.status(400).json({ error: 'Please choose a valid appointment date.' });
    }
    if (!timeSlot) {
      return res.status(400).json({ error: 'Please select an available time slot.' });
    }
    if (!consentAccepted) {
      return res.status(400).json({ error: 'Patient consent must be accepted to submit a booking request.' });
    }

    const department = db.departments.find(
      (d) => d.id === departmentId && d.published && (db.settings.demoMode || d.confirmedByManagement)
    );
    if (!department) {
      return res.status(400).json({ error: 'Please select a valid medical department.' });
    }

    const doctor =
      requestedDoctorId && requestedDoctorId !== 'any'
        ? db.doctors.find((d) => d.id === requestedDoctorId && d.published)
        : db.doctors.find(
            (d) =>
              d.departmentId === department.id &&
              d.published &&
              d.availabilityStatus !== 'On Leave' &&
              !isSlotTaken(d.id, appointmentDate, timeSlot)
          ) || db.doctors.find((d) => d.departmentId === department.id && d.published && d.availabilityStatus !== 'On Leave');

    if (!doctor || doctor.departmentId !== department.id) {
      return res.status(400).json({ error: 'No available specialist assigned for the selected department yet.' });
    }
    if (doctor.availabilityStatus === 'On Leave') {
      return res.status(400).json({ error: 'Selected doctor is currently unavailable for bookings.' });
    }

    const allowedSlots = getSlotsForDoctorDate(doctor.id, appointmentDate);
    if (!allowedSlots.includes(timeSlot)) {
      return res.status(400).json({ error: 'Selected time slot is not part of this doctor schedule.' });
    }

    if (isSlotTaken(doctor.id, appointmentDate, timeSlot)) {
      return res.status(409).json({
        error: 'This time slot was just reserved. Please select another available slot.',
      });
    }

    const normalizedPhone = patientPhone.replace(/\D/g, '').slice(-10);
    const duplicate = db.appointments.find(
      (a) =>
        a.doctorId === doctor.id &&
        a.appointmentDate === appointmentDate &&
        a.patientPhone.replace(/\D/g, '').slice(-10) === normalizedPhone &&
        a.status !== 'CANCELLED' &&
        a.status !== 'REJECTED'
    );
    if (duplicate) {
      return res.status(409).json({
        error: `An active booking (${duplicate.referenceNumber}) already exists for this phone number with ${doctor.name} on ${appointmentDate}.`,
      });
    }

    const now = new Date().toISOString();
    let referenceNumber = generateBookingRef(appointmentDate);
    while (db.appointments.some((a) => a.referenceNumber === referenceNumber)) {
      referenceNumber = generateBookingRef(appointmentDate);
    }

    const appointment: Appointment = {
      id: `appt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      referenceNumber,
      patientUserId: req.session?.role === 'patient' ? req.session.uid : undefined,
      patientName,
      patientPhone,
      patientEmail: patientEmail || undefined,
      patientAge,
      patientGender,
      departmentId: department.id,
      departmentName: department.name,
      doctorId: doctor.id,
      doctorName: doctor.name,
      appointmentDate,
      timeSlot,
      appointmentType,
      reasonForVisit: reasonForVisit || 'General consultation request',
      additionalMessage: additionalMessage || undefined,
      status: 'PENDING',
      consentAccepted: true,
      isDemo: db.settings.demoMode,
      createdAt: now,
      updatedAt: now,
    };

    db.appointments.unshift(appointment);

    db.notifications.unshift({
      id: `notif-${Date.now()}-rec`,
      targetRole: 'receptionist',
      title: 'New Appointment Request',
      message: `${patientName} requested ${doctor.name} on ${appointmentDate} at ${timeSlot} (${referenceNumber}).`,
      category: 'Appointment',
      read: false,
      isDemo: db.settings.demoMode,
      createdAt: now,
    });
    const doctorUser = db.users.find((u) => u.doctorId === doctor.id);
    if (doctorUser) {
      db.notifications.unshift({
        id: `notif-${Date.now()}-doc`,
        targetRole: 'doctor',
        targetUserId: doctorUser.id,
        title: 'Pending Consultation Request',
        message: `New request ${referenceNumber} for ${appointmentDate} at ${timeSlot} awaiting reception confirmation.`,
        category: 'Appointment',
        read: false,
        isDemo: db.settings.demoMode,
        createdAt: now,
      });
    }

    appendAuditLog(
      {
        id: req.session?.uid || 'public',
        name: req.session?.fullName || patientName,
        role: req.session?.role || 'public',
      },
      'APPOINTMENT_REQUESTED',
      'Appointment',
      appointment.id,
      `Created PENDING booking ${referenceNumber} for ${doctor.name} on ${appointmentDate} ${timeSlot}`
    );

    saveDb();
    res.status(201).json({ appointment });
  });

  app.get('/api/public/appointments/lookup', rateLimit(30, 60_000), (req, res) => {
    const reference = String(req.query.reference || '').trim().toUpperCase();
    const phone = String(req.query.phone || '').replace(/\D/g, '').slice(-10);
    if (!reference || phone.length < 4) {
      return res.status(400).json({ error: 'Provide both booking reference and phone number (last 4+ digits).' });
    }
    const db = getDb();
    const appt = db.appointments.find(
      (a) => a.referenceNumber.toUpperCase() === reference && a.patientPhone.replace(/\D/g, '').endsWith(phone)
    );
    if (!appt) {
      return res.status(404).json({ error: 'No matching appointment found for that reference and phone.' });
    }
    res.json({
      appointment: {
        id: appt.id,
        referenceNumber: appt.referenceNumber,
        patientName: appt.patientName,
        departmentName: appt.departmentName,
        doctorName: appt.doctorName,
        doctorId: appt.doctorId,
        appointmentDate: appt.appointmentDate,
        timeSlot: appt.timeSlot,
        appointmentType: appt.appointmentType,
        status: appt.status,
        queueToken: appt.queueToken,
        requestedRescheduleDate: appt.requestedRescheduleDate,
        requestedRescheduleSlot: appt.requestedRescheduleSlot,
        isDemo: appt.isDemo,
        createdAt: appt.createdAt,
      },
    });
  });

  app.post('/api/public/appointments/request-change', rateLimit(20, 60_000), (req, res) => {
    const body = req.body || {};
    const reference = String(body.referenceNumber || '').trim().toUpperCase();
    const phone = String(body.phone || '').replace(/\D/g, '').slice(-10);
    const action = body.action === 'cancel' ? 'cancel' : 'reschedule';

    if (!reference || phone.length < 4) {
      return res.status(400).json({ error: 'Reference number and phone verification are required.' });
    }
    const db = getDb();
    const appt = db.appointments.find(
      (a) => a.referenceNumber.toUpperCase() === reference && a.patientPhone.replace(/\D/g, '').endsWith(phone)
    );
    if (!appt) {
      return res.status(404).json({ error: 'Appointment not found or phone does not match.' });
    }
    if (appt.status === 'COMPLETED' || appt.status === 'CANCELLED') {
      return res.status(400).json({ error: `Appointment is already ${appt.status}.` });
    }

    const now = new Date().toISOString();
    if (action === 'cancel') {
      appt.status = 'CANCELLED';
      appt.updatedAt = now;
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        targetRole: 'receptionist',
        title: 'Appointment Cancelled by Patient',
        message: `${appt.referenceNumber} (${appt.patientName}) was cancelled.`,
        category: 'Appointment',
        read: false,
        isDemo: appt.isDemo,
        createdAt: now,
      });
    } else {
      const newDate = String(body.requestedDate || '').trim();
      const newSlot = String(body.requestedSlot || '').trim();
      const reason = String(body.reason || '').trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate) || !newSlot) {
        return res.status(400).json({ error: 'Proposed new date and slot are required to request rescheduling.' });
      }
      if (isSlotTaken(appt.doctorId, newDate, newSlot, appt.id)) {
        return res.status(409).json({ error: 'The requested reschedule slot is already reserved.' });
      }
      appt.status = 'RESCHEDULE_REQUESTED';
      appt.requestedRescheduleDate = newDate;
      appt.requestedRescheduleSlot = newSlot;
      appt.rescheduleReason = reason || 'Requested via online portal';
      appt.updatedAt = now;
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        targetRole: 'receptionist',
        title: 'Reschedule Request Received',
        message: `${appt.referenceNumber} requested change to ${newDate} at ${newSlot}.`,
        category: 'Appointment',
        read: false,
        isDemo: appt.isDemo,
        createdAt: now,
      });
    }

    saveDb();
    res.json({ appointment: appt });
  });

  app.post('/api/public/enquiries', rateLimit(20, 60_000), (req, res) => {
    const body = req.body || {};
    const enquiryType = (['Health Package', 'General Enquiry', 'Department Query', 'Feedback', 'Newsletter'].includes(body.enquiryType)
      ? body.enquiryType
      : 'General Enquiry') as 'Health Package' | 'General Enquiry' | 'Department Query' | 'Feedback' | 'Newsletter';
    const email = String(body.email || '').trim();
    const name = String(body.name || (enquiryType === 'Newsletter' ? 'Newsletter Subscriber' : '')).trim();
    const phone = String(body.phone || (enquiryType === 'Newsletter' ? '+91 00000 00000' : '')).trim();
    const relatedItem = body.relatedItem ? String(body.relatedItem).trim() : undefined;
    const message = String(
      body.message || (enquiryType === 'Newsletter' ? 'Subscribed to preventive health articles and Sunand Hospital updates.' : '')
    ).trim();

    if (enquiryType === 'Newsletter') {
      if (!isValidEmail(email)) {
        return res.status(400).json({ error: 'Please enter a valid email address.' });
      }
    } else if (!name || !isValidPhone(phone) || !isValidEmail(email) || message.length < 5) {
      return res.status(400).json({ error: 'Please complete all required fields with valid details.' });
    }

    const db = getDb();
    const now = new Date().toISOString();
    const enquiry = {
      id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name,
      phone,
      email,
      enquiryType,
      relatedItem,
      message,
      status: 'New' as const,
      isDemo: db.settings.demoMode,
      createdAt: now,
    };
    db.enquiries.unshift(enquiry);
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      targetRole: 'super_admin',
      title: `New ${enquiryType}`,
      message: `${name} submitted an enquiry${relatedItem ? ` regarding ${relatedItem}` : ''}.`,
      category: 'Enquiry',
      read: false,
      isDemo: db.settings.demoMode,
      createdAt: now,
    });
    saveDb();
    res.status(201).json({ enquiry });
  });

  app.post('/api/public/careers/apply', rateLimit(10, 60_000), (req, res) => {
    const body = req.body || {};
    const openingId = String(body.openingId || '').trim();
    const applicantName = String(body.applicantName || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const experienceYears = String(body.experienceYears || '').trim();
    const coverNote = String(body.coverNote || '').trim();
    const resumeFileName = String(body.resumeFileName || '').trim();
    const resumeBase64 = String(body.resumeBase64 || '').trim();

    const db = getDb();
    const opening = db.careerOpenings.find((c) => c.id === openingId && c.published);
    if (!opening) {
      return res.status(404).json({ error: 'Selected job opening was not found.' });
    }
    if (!applicantName || !isValidEmail(email) || !isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please enter valid name, email, and phone details.' });
    }

    const allowedExt = /\.(pdf|doc|docx)$/i;
    const baseName = path.basename(resumeFileName).replace(/[^a-zA-Z0-9._-]/g, '_');
    if (!baseName || !allowedExt.test(baseName)) {
      return res.status(400).json({ error: 'Resume must be a PDF, DOC, or DOCX file.' });
    }
    if (!resumeBase64) {
      return res.status(400).json({ error: 'Resume file content is required.' });
    }
    const cleanBase64 = resumeBase64.replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.byteLength === 0 || buffer.byteLength > 2 * 1024 * 1024) {
      return res.status(400).json({ error: 'Resume file size must be between 1 byte and 2 MB.' });
    }

    try {
      const uploadDir = getUploadDir();
      const storedName = `${Date.now()}_${baseName}`;
      const resolvedTarget = path.resolve(uploadDir, storedName);
      if (!resolvedTarget.startsWith(uploadDir + path.sep)) {
        return res.status(400).json({ error: 'Invalid upload file path.' });
      }
      fs.writeFileSync(resolvedTarget, buffer);
    } catch (err) {
      console.warn('Resume temp storage skipped:', err);
    }

    const now = new Date().toISOString();
    const application = {
      id: `app-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      openingId: opening.id,
      openingTitle: opening.title,
      applicantName,
      email,
      phone,
      experienceYears: experienceYears || 'Not specified',
      coverNote,
      resumeFileName: baseName,
      resumeSizeBytes: buffer.byteLength,
      status: 'Received' as const,
      createdAt: now,
    };
    db.jobApplications.unshift(application);
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      targetRole: 'super_admin',
      title: 'New Career Application',
      message: `${applicantName} applied for ${opening.title}.`,
      category: 'System',
      read: false,
      isDemo: db.settings.demoMode,
      createdAt: now,
    });
    saveDb();
    res.status(201).json({ application });
  });

  // ---------------------------------------------------
  // AUTHENTICATION ROUTES
  // ---------------------------------------------------
  app.get('/api/auth/status', (_req, res) => {
    const db = getDb();
    const envAdminConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    const adminUser = db.users.find((u) => u.id === 'user-admin-1');
    res.json({
      adminClaimed: db.adminClaimed || Boolean(adminUser?.passwordHash),
      envAdminConfigured,
      demoMode: db.settings.demoMode,
    });
  });

  app.post('/api/auth/claim-admin', rateLimit(10, 60_000), (req, res) => {
    const db = getDb();
    if (process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0) {
      return res.status(403).json({ error: 'Super Admin password is managed by environment configuration.' });
    }
    const adminUser = db.users.find((u) => u.id === 'user-admin-1');
    if (!adminUser) {
      return res.status(500).json({ error: 'Admin profile missing.' });
    }
    if (db.adminClaimed && adminUser.passwordHash) {
      return res.status(409).json({ error: 'Super Admin has already been claimed. Please sign in.' });
    }
    const email = String(req.body?.email || adminUser.email).trim().toLowerCase();
    const password = String(req.body?.password || '');
    const fullName = String(req.body?.fullName || adminUser.fullName).trim();
    if (!isValidEmail(email) || password.length < 8) {
      return res.status(400).json({ error: 'Provide a valid email and a password of at least 8 characters.' });
    }
    adminUser.email = email;
    adminUser.fullName = fullName || adminUser.fullName;
    adminUser.passwordHash = hashPassword(password);
    adminUser.isDemo = false;
    db.adminClaimed = true;

    appendAuditLog(
      { id: adminUser.id, name: adminUser.fullName, role: 'super_admin' },
      'SUPER_ADMIN_CLAIMED',
      'User',
      adminUser.id,
      'Initial Super Admin credentials claimed via first-run setup.'
    );
    saveDb();

    const token = signSessionToken({
      uid: adminUser.id,
      role: adminUser.role,
      email: adminUser.email,
      fullName: adminUser.fullName,
    });
    res.json({ token, user: sanitizeUser(adminUser) });
  });

  app.post('/api/auth/login', rateLimit(25, 60_000), (req, res) => {
    const db = getDb();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !user.active) {
      return res.status(401).json({ error: 'Invalid credentials or inactive account.' });
    }

    const envPass = process.env.ADMIN_PASSCODE?.trim();
    let valid = false;
    if (user.role === 'super_admin' && envPass) {
      valid = password === envPass;
    } else {
      valid = verifyPassword(password, user.passwordHash);
    }

    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signSessionToken({
      uid: user.id,
      role: user.role,
      email: user.email,
      fullName: user.fullName,
      doctorId: user.doctorId,
    });

    appendAuditLog(
      { id: user.id, name: user.fullName, role: user.role },
      'USER_LOGIN',
      'User',
      user.id,
      `Signed in with role ${user.role}`
    );

    res.json({ token, user: sanitizeUser(user) });
  });

  app.post('/api/auth/register', rateLimit(15, 60_000), (req, res) => {
    const db = getDb();
    const body = req.body || {};
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    const age = body.age ? Number(body.age) : undefined;
    const gender = body.gender ? String(body.gender).trim() : undefined;

    if (!fullName || !isValidEmail(email) || !isValidPhone(phone) || password.length < 8) {
      return res.status(400).json({
        error: 'Provide full name, valid email, valid phone, and a password of at least 8 characters.',
      });
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const now = new Date().toISOString();
    const newUser = {
      id: `user-pat-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      email,
      fullName,
      phone,
      role: 'patient' as const,
      age: age && Number.isFinite(age) ? age : undefined,
      gender,
      isDemo: false,
      active: true,
      createdAt: now,
      passwordHash: hashPassword(password),
    };
    db.users.push(newUser);
    saveDb();

    const token = signSessionToken({
      uid: newUser.id,
      role: 'patient',
      email: newUser.email,
      fullName: newUser.fullName,
    });
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  app.post('/api/auth/demo-login', rateLimit(20, 60_000), (req, res) => {
    const db = getDb();
    if (!db.settings.demoMode) {
      return res.status(403).json({ error: 'Demo sandbox access is disabled.' });
    }
    const role = String(req.body?.role || '') as UserRole;
    if (!['receptionist', 'doctor', 'patient'].includes(role)) {
      return res.status(400).json({ error: 'Demo quick-access is available for receptionist, doctor, and patient demo profiles.' });
    }
    const demoUser = db.users.find((u) => u.role === role && u.isDemo && u.active);
    if (!demoUser) {
      return res.status(404).json({ error: 'No active demo profile found for this role.' });
    }
    const token = signSessionToken({
      uid: demoUser.id,
      role: demoUser.role,
      email: demoUser.email,
      fullName: demoUser.fullName,
      doctorId: demoUser.doctorId,
    });
    res.json({ token, user: sanitizeUser(demoUser) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.session!.uid);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user: sanitizeUser(user) });
  });

  app.patch('/api/notifications/:id/read', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const notif = db.notifications.find((n) => n.id === req.params.id);
    if (!notif) return res.status(404).json({ error: 'Notification not found.' });
    const session = req.session!;
    const allowed =
      session.role === 'super_admin' ||
      notif.targetRole === session.role ||
      notif.targetRole === 'all' ||
      notif.targetUserId === session.uid;
    if (!allowed) return res.status(403).json({ error: 'Forbidden.' });
    notif.read = true;
    saveDb();
    res.json({ notification: notif });
  });

  // ---------------------------------------------------
  // PATIENT PORTAL ROUTES
  // ---------------------------------------------------
  app.get('/api/patient/dashboard', requireAuth, requireRole('patient'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const uid = req.session!.uid;
    const user = db.users.find((u) => u.id === uid);
    if (!user) return res.status(404).json({ error: 'Patient account not found.' });

    const appointments = db.appointments.filter(
      (a) => a.patientUserId === uid || (a.patientEmail || '').toLowerCase() === user.email.toLowerCase()
    );
    const notifications = db.notifications.filter(
      (n) => n.targetUserId === uid || (n.targetRole === 'patient' && !n.targetUserId)
    );
    const documents = db.sharedDocuments.filter((d) => d.patientUserId === uid);
    res.json({
      profile: sanitizeUser(user),
      appointments,
      notifications,
      documents,
    });
  });

  app.patch('/api/patient/profile', requireAuth, requireRole('patient'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.session!.uid);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    const body = req.body || {};
    if (body.fullName) user.fullName = String(body.fullName).trim();
    if (body.phone && isValidPhone(String(body.phone))) user.phone = String(body.phone).trim();
    if (body.age !== undefined) user.age = Number(body.age) || user.age;
    if (body.gender) user.gender = String(body.gender).trim();
    if (body.address !== undefined) user.address = String(body.address).trim();
    if (body.bloodGroup !== undefined) user.bloodGroup = String(body.bloodGroup).trim();
    saveDb();
    res.json({ profile: sanitizeUser(user) });
  });

  app.post('/api/patient/appointments/:id/cancel', requireAuth, requireRole('patient'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.session!.uid);
    const appt = db.appointments.find((a) => a.id === req.params.id);
    if (!appt || !user) return res.status(404).json({ error: 'Appointment not found.' });
    if (appt.patientUserId !== user.id && (appt.patientEmail || '').toLowerCase() !== user.email.toLowerCase()) {
      return res.status(403).json({ error: 'You may only cancel your own appointments.' });
    }
    appt.status = 'CANCELLED';
    appt.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ appointment: appt });
  });

  app.post('/api/patient/appointments/:id/reschedule', requireAuth, requireRole('patient'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.session!.uid);
    const appt = db.appointments.find((a) => a.id === req.params.id);
    if (!appt || !user) return res.status(404).json({ error: 'Appointment not found.' });
    if (appt.patientUserId !== user.id && (appt.patientEmail || '').toLowerCase() !== user.email.toLowerCase()) {
      return res.status(403).json({ error: 'Forbidden.' });
    }
    const requestedDate = String(req.body?.requestedDate || '').trim();
    const requestedSlot = String(req.body?.requestedSlot || '').trim();
    const reason = String(req.body?.reason || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate) || !requestedSlot) {
      return res.status(400).json({ error: 'Valid requested date and slot are required.' });
    }
    if (isSlotTaken(appt.doctorId, requestedDate, requestedSlot, appt.id)) {
      return res.status(409).json({ error: 'Selected slot is already occupied.' });
    }
    appt.status = 'RESCHEDULE_REQUESTED';
    appt.requestedRescheduleDate = requestedDate;
    appt.requestedRescheduleSlot = requestedSlot;
    appt.rescheduleReason = reason || 'Requested from Patient Portal';
    appt.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ appointment: appt });
  });

  app.post('/api/patient/feedback', requireAuth, requireRole('patient'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.session!.uid);
    const visitArea = String(req.body?.visitArea || 'Outpatient Visit').trim();
    const quote = String(req.body?.quote || '').trim();
    if (!user || quote.length < 10) {
      return res.status(400).json({ error: 'Please share at least 10 characters of feedback.' });
    }
    const enquiry = {
      id: `enq-${Date.now()}`,
      name: user.fullName,
      phone: user.phone,
      email: user.email,
      enquiryType: 'Feedback' as const,
      relatedItem: visitArea,
      message: quote,
      status: 'New' as const,
      isDemo: false,
      createdAt: new Date().toISOString(),
    };
    db.enquiries.unshift(enquiry);
    saveDb();
    res.status(201).json({ enquiry });
  });

  // ---------------------------------------------------
  // DOCTOR PORTAL ROUTES
  // ---------------------------------------------------
  app.get('/api/doctor/dashboard', requireAuth, requireRole('doctor'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const doctorId = req.session!.doctorId;
    const doctor = db.doctors.find((d) => d.id === doctorId);
    if (!doctor) return res.status(404).json({ error: 'Doctor profile not linked.' });

    const appointments = db.appointments.filter((a) => a.doctorId === doctor.id);
    const schedules = db.schedules.filter((s) => s.doctorId === doctor.id);
    const notifications = db.notifications.filter(
      (n) => n.targetUserId === req.session!.uid || (n.targetRole === 'doctor' && !n.targetUserId)
    );
    res.json({ doctor, appointments, schedules, notifications });
  });

  app.patch('/api/doctor/appointments/:id/status', requireAuth, requireRole('doctor'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const appt = db.appointments.find((a) => a.id === req.params.id);
    if (!appt) return res.status(404).json({ error: 'Appointment not found.' });
    if (appt.doctorId !== req.session!.doctorId) {
      return res.status(403).json({ error: 'You may only update appointments assigned to you.' });
    }
    const nextStatus = req.body?.status as AppointmentStatus;
    if (!['CONFIRMED', 'COMPLETED', 'CANCELLED'].includes(nextStatus)) {
      return res.status(400).json({ error: 'Invalid status transition for doctor.' });
    }
    appt.status = nextStatus;
    if (req.body?.doctorNotes !== undefined) {
      appt.doctorNotes = String(req.body.doctorNotes).trim();
    }
    appt.updatedAt = new Date().toISOString();
    appendAuditLog(
      { id: req.session!.uid, name: req.session!.fullName, role: 'doctor' },
      'DOCTOR_UPDATED_APPOINTMENT',
      'Appointment',
      appt.id,
      `Set status to ${nextStatus} for ${appt.referenceNumber}`
    );
    saveDb();
    res.json({ appointment: appt });
  });

  app.post('/api/doctor/follow-up', requireAuth, requireRole('doctor'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const sourceId = String(req.body?.sourceAppointmentId || '').trim();
    const appointmentDate = String(req.body?.appointmentDate || '').trim();
    const timeSlot = String(req.body?.timeSlot || '').trim();
    const source = db.appointments.find((a) => a.id === sourceId && a.doctorId === req.session!.doctorId);
    if (!source) return res.status(404).json({ error: 'Source appointment not found.' });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate) || !timeSlot) {
      return res.status(400).json({ error: 'Valid date and time slot required.' });
    }
    if (isSlotTaken(source.doctorId, appointmentDate, timeSlot)) {
      return res.status(409).json({ error: 'Selected follow-up slot is already occupied.' });
    }
    const now = new Date().toISOString();
    const followUp: Appointment = {
      ...source,
      id: `appt-${Date.now()}`,
      referenceNumber: generateBookingRef(appointmentDate),
      appointmentDate,
      timeSlot,
      appointmentType: 'Follow-up',
      reasonForVisit: String(req.body?.reasonForVisit || `Follow-up after ${source.referenceNumber}`),
      status: 'CONFIRMED',
      queueToken: `F-${Math.floor(10 + Math.random() * 89)}`,
      createdAt: now,
      updatedAt: now,
    };
    db.appointments.unshift(followUp);
    saveDb();
    res.status(201).json({ appointment: followUp });
  });

  app.patch('/api/doctor/profile', requireAuth, requireRole('doctor'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const doc = db.doctors.find((d) => d.id === req.session!.doctorId);
    if (!doc) return res.status(404).json({ error: 'Doctor profile not found.' });
    const body = req.body || {};
    if (body.qualification) doc.qualification = String(body.qualification).trim();
    if (body.timings) doc.timings = String(body.timings).trim();
    if (body.bio) doc.bio = String(body.bio).trim();
    if (Array.isArray(body.languages)) doc.languages = body.languages.map(String);
    if (['Available', 'Limited Slots', 'On Leave'].includes(body.availabilityStatus)) {
      doc.availabilityStatus = body.availabilityStatus;
    }
    saveDb();
    res.json({ doctor: doc });
  });

  app.put('/api/doctor/schedules', requireAuth, requireRole('doctor'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const doctorId = req.session!.doctorId!;
    const dayOfWeek = Number(req.body?.dayOfWeek);
    const slots = Array.isArray(req.body?.slots) ? req.body.slots.map(String) : [];
    const active = req.body?.active !== false;
    if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) {
      return res.status(400).json({ error: 'Invalid dayOfWeek (0-6).' });
    }
    let sched = db.schedules.find((s) => s.doctorId === doctorId && s.dayOfWeek === dayOfWeek);
    if (!sched) {
      sched = {
        id: `sched-${doctorId}-${dayOfWeek}`,
        doctorId,
        dayOfWeek,
        startTime: slots[0] || '09:30',
        endTime: slots[slots.length - 1] || '13:00',
        slotDurationMinutes: 30,
        slots,
        active,
        isDemo: false,
      };
      db.schedules.push(sched);
    } else {
      sched.slots = slots;
      sched.active = active;
      if (slots.length > 0) {
        sched.startTime = slots[0];
        sched.endTime = slots[slots.length - 1];
      }
    }
    saveDb();
    res.json({ schedule: sched });
  });

  // ---------------------------------------------------
  // RECEPTIONIST PORTAL ROUTES
  // ---------------------------------------------------
  app.get('/api/reception/dashboard', requireAuth, requireRole('receptionist', 'super_admin'), (_req: AuthenticatedRequest, res) => {
    const db = getDb();
    const patients = db.users
      .filter((u) => u.role === 'patient')
      .map((u) => ({
        id: u.id,
        fullName: u.fullName,
        phone: u.phone,
        email: u.email,
        age: u.age,
        gender: u.gender,
        isDemo: u.isDemo,
        createdAt: u.createdAt,
      }));
    const appointments = db.appointments.map(({ doctorNotes: _omitted, ...rest }) => rest);
    const notifications = db.notifications.filter((n) => n.targetRole === 'receptionist' || n.targetRole === 'all');
    res.json({
      appointments,
      doctors: db.doctors,
      departments: db.departments,
      schedules: db.schedules,
      patients,
      notifications,
      settings: db.settings,
    });
  });

  app.post('/api/reception/patients', requireAuth, requireRole('receptionist', 'super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const body = req.body || {};
    const fullName = String(body.fullName || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const age = Number(body.age) || 30;
    const gender = String(body.gender || 'Prefer not to say').trim();
    if (!fullName || !isValidPhone(phone) || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Valid name, phone, and email are required.' });
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return res.status(409).json({ error: 'Patient email already exists.' });
    }
    const now = new Date().toISOString();
    const patient = {
      id: `user-pat-${Date.now()}`,
      email,
      fullName,
      phone,
      role: 'patient' as const,
      age,
      gender,
      isDemo: false,
      active: true,
      createdAt: now,
      passwordHash: hashPassword(`Welcome#${Math.floor(1000 + Math.random() * 9000)}`),
    };
    db.users.push(patient);
    appendAuditLog(
      { id: req.session!.uid, name: req.session!.fullName, role: req.session!.role },
      'RECEPTION_REGISTERED_PATIENT',
      'User',
      patient.id,
      `Registered patient ${patient.fullName}`
    );
    saveDb();
    res.status(201).json({ patient: sanitizeUser(patient) });
  });

  app.post('/api/reception/appointments', requireAuth, requireRole('receptionist', 'super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const body = req.body || {};
    const patientName = String(body.patientName || '').trim();
    const patientPhone = String(body.patientPhone || '').trim();
    const patientEmail = String(body.patientEmail || '').trim();
    const patientAge = Number(body.patientAge) || 30;
    const patientGender = String(body.patientGender || 'Male').trim();
    const departmentId = String(body.departmentId || '').trim();
    const doctorId = String(body.doctorId || '').trim();
    const appointmentDate = String(body.appointmentDate || '').trim();
    const timeSlot = String(body.timeSlot || '').trim();
    const appointmentType = body.appointmentType === 'Follow-up' ? 'Follow-up' : 'New Consultation';
    const reasonForVisit = String(body.reasonForVisit || 'Walk-in / Desk Appointment').trim();
    const status: AppointmentStatus = body.status === 'CONFIRMED' ? 'CONFIRMED' : 'PENDING';

    const department = db.departments.find((d) => d.id === departmentId);
    const doctor = db.doctors.find((d) => d.id === doctorId);
    if (!patientName || !isValidPhone(patientPhone) || !department || !doctor || !appointmentDate || !timeSlot) {
      return res.status(400).json({ error: 'All appointment fields are required.' });
    }
    if (isSlotTaken(doctor.id, appointmentDate, timeSlot)) {
      return res.status(409).json({ error: 'Selected time slot is already booked.' });
    }
    const now = new Date().toISOString();
    const appt: Appointment = {
      id: `appt-${Date.now()}`,
      referenceNumber: generateBookingRef(appointmentDate),
      patientUserId: body.patientUserId || undefined,
      patientName,
      patientPhone,
      patientEmail: patientEmail || 'walkin@sunandhospital.local',
      patientAge,
      patientGender,
      departmentId: department.id,
      departmentName: department.name,
      doctorId: doctor.id,
      doctorName: doctor.name,
      appointmentDate,
      timeSlot,
      appointmentType,
      reasonForVisit,
      status,
      queueToken: status === 'CONFIRMED' ? `Q-${Math.floor(10 + Math.random() * 90)}` : undefined,
      consentAccepted: true,
      isDemo: false,
      createdAt: now,
      updatedAt: now,
    };
    db.appointments.unshift(appt);
    appendAuditLog(
      { id: req.session!.uid, name: req.session!.fullName, role: req.session!.role },
      'RECEPTION_CREATED_APPOINTMENT',
      'Appointment',
      appt.id,
      `Created ${appt.status} booking ${appt.referenceNumber}`
    );
    saveDb();
    res.status(201).json({ appointment: appt });
  });

  app.patch('/api/reception/appointments/:id', requireAuth, requireRole('receptionist', 'super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const appt = db.appointments.find((a) => a.id === req.params.id);
    if (!appt) return res.status(404).json({ error: 'Appointment not found.' });
    const body = req.body || {};

    const nextDoctorId = body.doctorId ? String(body.doctorId) : appt.doctorId;
    const nextDate = body.appointmentDate ? String(body.appointmentDate) : appt.appointmentDate;
    const nextSlot = body.timeSlot ? String(body.timeSlot) : appt.timeSlot;
    const nextStatus = (body.status || appt.status) as AppointmentStatus;

    if (
      (nextDoctorId !== appt.doctorId || nextDate !== appt.appointmentDate || nextSlot !== appt.timeSlot) &&
      nextStatus !== 'CANCELLED' &&
      nextStatus !== 'REJECTED'
    ) {
      if (isSlotTaken(nextDoctorId, nextDate, nextSlot, appt.id)) {
        return res.status(409).json({ error: 'Target doctor/date/slot is already occupied.' });
      }
    }

    if (nextDoctorId !== appt.doctorId) {
      const doc = db.doctors.find((d) => d.id === nextDoctorId);
      if (!doc) return res.status(400).json({ error: 'Assigned doctor not found.' });
      appt.doctorId = doc.id;
      appt.doctorName = doc.name;
      appt.departmentId = doc.departmentId;
      appt.departmentName = doc.departmentName;
    }

    appt.appointmentDate = nextDate;
    appt.timeSlot = nextSlot;
    appt.status = nextStatus;
    if (nextStatus === 'CONFIRMED' && !appt.queueToken) {
      appt.queueToken = `Q-${Math.floor(10 + Math.random() * 89)}`;
    }
    if (nextStatus === 'CONFIRMED') {
      appt.requestedRescheduleDate = undefined;
      appt.requestedRescheduleSlot = undefined;
    }
    if (body.receptionistNotes !== undefined) {
      appt.receptionistNotes = String(body.receptionistNotes).trim();
    }
    appt.updatedAt = new Date().toISOString();

    appendAuditLog(
      { id: req.session!.uid, name: req.session!.fullName, role: req.session!.role },
      'RECEPTION_UPDATED_APPOINTMENT',
      'Appointment',
      appt.id,
      `Updated ${appt.referenceNumber} -> ${appt.status} (${appt.appointmentDate} ${appt.timeSlot})`
    );
    saveDb();
    res.json({ appointment: appt });
  });

  // ---------------------------------------------------
  // SUPER ADMIN PORTAL ROUTES
  // ---------------------------------------------------
  app.get('/api/admin/overview', requireAuth, requireRole('super_admin'), (_req, res) => {
    const db = getDb();
    res.json({
      settings: db.settings,
      users: db.users.map(sanitizeUser),
      departments: db.departments,
      treatments: db.treatments || [],
      doctors: db.doctors,
      schedules: db.schedules,
      appointments: db.appointments,
      facilities: db.facilities,
      healthPackages: db.healthPackages,
      articles: db.articles,
      gallery: db.gallery,
      testimonials: db.testimonials,
      newsEvents: db.newsEvents,
      careerOpenings: db.careerOpenings,
      jobApplications: db.jobApplications,
      enquiries: db.enquiries,
      notifications: db.notifications,
      auditLogs: db.auditLogs.slice(0, 150),
      contentPages: db.contentPages,
    });
  });

  app.put('/api/admin/settings', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const patch = req.body || {};
    db.settings = {
      ...db.settings,
      ...patch,
      homepage: {
        ...db.settings.homepage,
        ...(patch.homepage || {}),
      },
      updatedAt: new Date().toISOString(),
    };
    appendAuditLog(
      { id: req.session!.uid, name: req.session!.fullName, role: 'super_admin' },
      'SETTINGS_UPDATED',
      'HospitalSettings',
      'global',
      'Updated hospital information, SEO, notification, or homepage content settings.'
    );
    saveDb();
    res.json({ settings: db.settings });
  });

  app.post('/api/admin/demo/reset', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const updated = resetDemoDataOnly({
      id: req.session!.uid,
      name: req.session!.fullName,
      role: 'super_admin',
    });
    res.json({ ok: true, counts: { appointments: updated.appointments.length, doctors: updated.doctors.length } });
  });

  app.post('/api/admin/departments', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const body = req.body || {};
    const name = String(body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Department name is required.' });
    const slug = String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/(^-|-$)/g, '');
    const dept: Department = {
      id: `dept-${Date.now()}`,
      slug,
      name,
      shortDescription: String(body.shortDescription || ''),
      overview: String(body.overview || ''),
      services: Array.isArray(body.services) ? body.services : [],
      conditionsTreated: Array.isArray(body.conditionsTreated) ? body.conditionsTreated : [],
      facilities: Array.isArray(body.facilities) ? body.facilities : [],
      faqs: Array.isArray(body.faqs) ? body.faqs : [],
      demoPhoneExt: String(body.demoPhoneExt || 'Reception Desk'),
      iconKey: String(body.iconKey || 'Stethoscope'),
      imageUrl: String(body.imageUrl || IMG_CLINICAL),
      confirmedByManagement: Boolean(body.confirmedByManagement),
      isDemo: Boolean(body.isDemo),
      published: body.published !== false,
      displayOrder: db.departments.length + 1,
    };
    db.departments.push(dept);
    saveDb();
    res.status(201).json({ department: dept });
  });

  app.patch('/api/admin/departments/:id', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const idx = db.departments.findIndex((d) => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Department not found.' });
    db.departments[idx] = { ...db.departments[idx], ...req.body, id: db.departments[idx].id };
    saveDb();
    res.json({ department: db.departments[idx] });
  });

  app.delete('/api/admin/departments/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    db.departments = db.departments.filter((d) => d.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/facilities', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const body = req.body || {};
    const name = String(body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Facility name is required.' });
    const slug = String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/(^-|-$)/g, '');
    const facility: FacilityInfo = {
      id: `fac-${Date.now()}`,
      slug,
      name,
      summary: String(body.summary || ''),
      description: String(body.description || ''),
      serviceExplanation: body.serviceExplanation ? String(body.serviceExplanation) : undefined,
      patientGuidance: body.patientGuidance ? String(body.patientGuidance) : undefined,
      highlights: Array.isArray(body.highlights) ? body.highlights : [],
      availabilityNote: String(body.availabilityNote || 'Confirmed by hospital management.'),
      imageUrl: String(body.imageUrl || IMG_RECEPTION),
      confirmedByManagement: Boolean(body.confirmedByManagement),
      contentStatus: 'published',
      isDemo: Boolean(body.isDemo),
      published: body.published !== false,
    };
    db.facilities.unshift(facility);
    saveDb();
    res.status(201).json({ facility });
  });

  app.patch('/api/admin/facilities/:id', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const idx = db.facilities.findIndex((f) => f.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Facility not found.' });
    db.facilities[idx] = { ...db.facilities[idx], ...req.body, id: db.facilities[idx].id };
    saveDb();
    res.json({ facility: db.facilities[idx] });
  });

  app.delete('/api/admin/facilities/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    db.facilities = db.facilities.filter((f) => f.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/treatments', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    if (!Array.isArray(db.treatments)) db.treatments = [];
    const body = req.body || {};
    const name = String(body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Service name is required.' });
    const dept = db.departments.find((d) => d.slug === body.departmentSlug || d.id === body.departmentId);
    const slug = String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/(^-|-$)/g, '');
    const treatment: Treatment = {
      id: `trt-${Date.now()}`,
      slug,
      name,
      category: body.category || 'General Medicine',
      departmentSlug: dept?.slug || String(body.departmentSlug || 'general-medicine'),
      departmentName: dept?.name || String(body.departmentName || 'General Medicine'),
      shortDescription: String(body.shortDescription || ''),
      details: String(body.details || ''),
      indications: Array.isArray(body.indications) ? body.indications : [],
      hospitalApproved: Boolean(body.hospitalApproved),
      contentStatus: 'published',
      isDemo: Boolean(body.isDemo),
      published: body.published !== false,
      displayOrder: db.treatments.length + 1,
    };
    db.treatments.push(treatment);
    saveDb();
    res.status(201).json({ treatment });
  });

  app.patch('/api/admin/treatments/:id', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    if (!Array.isArray(db.treatments)) db.treatments = [];
    const idx = db.treatments.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Medical service not found.' });
    db.treatments[idx] = { ...db.treatments[idx], ...req.body, id: db.treatments[idx].id };
    saveDb();
    res.json({ treatment: db.treatments[idx] });
  });

  app.delete('/api/admin/treatments/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    db.treatments = (db.treatments || []).filter((t) => t.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/doctors', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const dept = db.departments.find((d) => d.id === body.departmentId);
    if (!name || !dept) return res.status(400).json({ error: 'Doctor name and valid department are required.' });
    const slug = String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/(^-|-$)/g, '');
    const doc: Doctor = {
      id: `doc-${Date.now()}`,
      slug,
      name,
      departmentId: dept.id,
      departmentName: dept.name,
      qualification: String(body.qualification || ''),
      speciality: String(body.speciality || dept.name),
      experienceYears: Number(body.experienceYears) || 5,
      timings: String(body.timings || 'Mon–Sat · 10:00 AM – 02:00 PM'),
      languages: Array.isArray(body.languages) ? body.languages : ['English', 'Hindi'],
      availabilityStatus: body.availabilityStatus || 'Available',
      consultationFeeDemo: Number(body.consultationFeeDemo) || 600,
      bio: String(body.bio || ''),
      imageUrl: String(body.imageUrl || IMG_DOC_MALE),
      isDemo: Boolean(body.isDemo),
      published: body.published !== false,
    };
    db.doctors.push(doc);
    saveDb();
    res.status(201).json({ doctor: doc });
  });

  app.patch('/api/admin/doctors/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const idx = db.doctors.findIndex((d) => d.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Doctor not found.' });
    const patch = req.body || {};
    if (patch.departmentId) {
      const dept = db.departments.find((d) => d.id === patch.departmentId);
      if (dept) patch.departmentName = dept.name;
    }
    db.doctors[idx] = { ...db.doctors[idx], ...patch, id: db.doctors[idx].id };
    saveDb();
    res.json({ doctor: db.doctors[idx] });
  });

  app.delete('/api/admin/doctors/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    db.doctors = db.doctors.filter((d) => d.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/users', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const body = req.body || {};
    const email = String(body.email || '').trim().toLowerCase();
    const fullName = String(body.fullName || '').trim();
    const phone = String(body.phone || '').trim();
    const role = body.role as UserRole;
    const password = String(body.password || '');

    if (!isValidEmail(email) || !fullName || !['super_admin', 'receptionist', 'doctor', 'patient'].includes(role) || password.length < 8) {
      return res.status(400).json({ error: 'Valid email, name, role, and 8+ char password are required.' });
    }
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return res.status(409).json({ error: 'Email already registered.' });
    }
    const newUser = {
      id: `user-${Date.now()}`,
      email,
      fullName,
      phone: phone || db.settings.phone || '+91 00000 00000',
      role,
      doctorId: body.doctorId || undefined,
      isDemo: Boolean(body.isDemo),
      active: true,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(password),
    };
    db.users.push(newUser);
    appendAuditLog(
      { id: req.session!.uid, name: req.session!.fullName, role: 'super_admin' },
      'ADMIN_CREATED_USER',
      'User',
      newUser.id,
      `Created user ${newUser.email} with role ${newUser.role}`
    );
    saveDb();
    res.status(201).json({ user: sanitizeUser(newUser) });
  });

  app.patch('/api/admin/users/:id', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    if (req.body?.active !== undefined) user.active = Boolean(req.body.active);
    if (req.body?.fullName) user.fullName = String(req.body.fullName).trim();
    if (req.body?.phone) user.phone = String(req.body.phone).trim();
    if (req.body?.role && ['super_admin', 'receptionist', 'doctor', 'patient'].includes(req.body.role)) {
      user.role = req.body.role;
    }
    saveDb();
    res.json({ user: sanitizeUser(user) });
  });

  app.post('/api/admin/articles', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const body = req.body || {};
    const title = String(body.title || '').trim();
    if (!title) return res.status(400).json({ error: 'Article title required.' });
    const article: Article = {
      id: `art-${Date.now()}`,
      slug: String(body.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/(^-|-$)/g, ''),
      title,
      category: String(body.category || 'Preventive healthcare'),
      excerpt: String(body.excerpt || ''),
      content: Array.isArray(body.content) ? body.content : [String(body.content || '')],
      authorName: String(body.authorName || 'Sunand Health Editorial Desk'),
      authorRole: String(body.authorRole || 'Contributor'),
      medicalReviewStatus: String(body.medicalReviewStatus || 'Pending Medical Verification'),
      publishedDate: String(body.publishedDate || new Date().toISOString().slice(0, 10)),
      readingTimeMinutes: Number(body.readingTimeMinutes) || 4,
      imageUrl: String(body.imageUrl || IMG_CLINICAL),
      isDemo: Boolean(body.isDemo),
      published: body.published !== false,
    };
    db.articles.unshift(article);
    saveDb();
    res.status(201).json({ article });
  });

  app.patch('/api/admin/articles/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const idx = db.articles.findIndex((a) => a.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Article not found.' });
    db.articles[idx] = { ...db.articles[idx], ...req.body, id: db.articles[idx].id };
    saveDb();
    res.json({ article: db.articles[idx] });
  });

  app.delete('/api/admin/articles/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    db.articles = db.articles.filter((a) => a.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/packages', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const body = req.body || {};
    const name = String(body.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Package name required.' });
    const pkg: HealthPackage = {
      id: `pkg-${Date.now()}`,
      slug: String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).replace(/(^-|-$)/g, ''),
      name,
      category: String(body.category || 'Preventive Healthcare'),
      description: String(body.description || ''),
      ageSuitability: String(body.ageSuitability || 'Adults'),
      includedTests: Array.isArray(body.includedTests) ? body.includedTests : [],
      demoPriceInr: Number(body.demoPriceInr) || 1500,
      durationEstimate: String(body.durationEstimate || '2 hours'),
      fastingRequired: Boolean(body.fastingRequired),
      isDemo: Boolean(body.isDemo),
      published: body.published !== false,
    };
    db.healthPackages.unshift(pkg);
    saveDb();
    res.status(201).json({ healthPackage: pkg });
  });

  app.patch('/api/admin/packages/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const idx = db.healthPackages.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Package not found.' });
    db.healthPackages[idx] = { ...db.healthPackages[idx], ...req.body, id: db.healthPackages[idx].id };
    saveDb();
    res.json({ healthPackage: db.healthPackages[idx] });
  });

  app.delete('/api/admin/packages/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    db.healthPackages = db.healthPackages.filter((p) => p.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/testimonials', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const body = req.body || {};
    const item: Testimonial = {
      id: `test-${Date.now()}`,
      patientName: String(body.patientName || 'Verified Patient'),
      visitArea: String(body.visitArea || 'Outpatient Consultation'),
      quote: String(body.quote || ''),
      outcomeSummary: String(body.outcomeSummary || 'Approved Patient Feedback'),
      dateLabel: String(body.dateLabel || new Date().toISOString().slice(0, 7)),
      approved: body.approved !== false,
      isDemo: Boolean(body.isDemo),
      published: body.published !== false,
    };
    db.testimonials.unshift(item);
    saveDb();
    res.status(201).json({ testimonial: item });
  });

  app.patch('/api/admin/testimonials/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const idx = db.testimonials.findIndex((t) => t.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Testimonial not found.' });
    db.testimonials[idx] = { ...db.testimonials[idx], ...req.body, id: db.testimonials[idx].id };
    saveDb();
    res.json({ testimonial: db.testimonials[idx] });
  });

  app.delete('/api/admin/testimonials/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    db.testimonials = db.testimonials.filter((t) => t.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/news', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const body = req.body || {};
    const item: NewsEvent = {
      id: `news-${Date.now()}`,
      title: String(body.title || ''),
      kind: body.kind || 'Announcement',
      dateLabel: String(body.dateLabel || ''),
      location: String(body.location || 'Sunand Hospital'),
      summary: String(body.summary || ''),
      isDemo: Boolean(body.isDemo),
      published: body.published !== false,
    };
    db.newsEvents.unshift(item);
    saveDb();
    res.status(201).json({ newsEvent: item });
  });

  app.patch('/api/admin/news/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const idx = db.newsEvents.findIndex((n) => n.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'News item not found.' });
    db.newsEvents[idx] = { ...db.newsEvents[idx], ...req.body, id: db.newsEvents[idx].id };
    saveDb();
    res.json({ newsEvent: db.newsEvents[idx] });
  });

  app.delete('/api/admin/news/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    db.newsEvents = db.newsEvents.filter((n) => n.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/gallery', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const body = req.body || {};
    const item: GalleryItem = {
      id: `gal-${Date.now()}`,
      title: String(body.title || ''),
      category: body.category || 'Hospital Exterior',
      caption: String(body.caption || ''),
      imageUrl: String(body.imageUrl || IMG_HERO),
      isDemo: Boolean(body.isDemo),
      published: body.published !== false,
    };
    db.gallery.unshift(item);
    saveDb();
    res.status(201).json({ galleryItem: item });
  });

  app.patch('/api/admin/gallery/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const idx = db.gallery.findIndex((g) => g.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Gallery item not found.' });
    db.gallery[idx] = { ...db.gallery[idx], ...req.body, id: db.gallery[idx].id };
    saveDb();
    res.json({ galleryItem: db.gallery[idx] });
  });

  app.delete('/api/admin/gallery/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    db.gallery = db.gallery.filter((g) => g.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.post('/api/admin/careers', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const body = req.body || {};
    const item: CareerOpening = {
      id: `job-${Date.now()}`,
      title: String(body.title || ''),
      department: String(body.department || ''),
      employmentType: body.employmentType || 'Full-Time',
      experienceRequired: String(body.experienceRequired || ''),
      location: String(body.location || 'Sunand Hospital'),
      description: String(body.description || ''),
      requirements: Array.isArray(body.requirements) ? body.requirements : [],
      isDemo: Boolean(body.isDemo),
      published: body.published !== false,
    };
    db.careerOpenings.unshift(item);
    saveDb();
    res.status(201).json({ opening: item });
  });

  app.patch('/api/admin/careers/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const idx = db.careerOpenings.findIndex((c) => c.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Job opening not found.' });
    db.careerOpenings[idx] = { ...db.careerOpenings[idx], ...req.body, id: db.careerOpenings[idx].id };
    saveDb();
    res.json({ opening: db.careerOpenings[idx] });
  });

  app.delete('/api/admin/careers/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    db.careerOpenings = db.careerOpenings.filter((c) => c.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  app.patch('/api/admin/enquiries/:id', requireAuth, requireRole('super_admin', 'receptionist'), (req, res) => {
    const db = getDb();
    const enq = db.enquiries.find((e) => e.id === req.params.id);
    if (!enq) return res.status(404).json({ error: 'Enquiry not found.' });
    if (['New', 'In Progress', 'Resolved'].includes(req.body?.status)) {
      enq.status = req.body.status;
    }
    saveDb();
    res.json({ enquiry: enq });
  });

  app.post('/api/admin/enquiries/:id/promote-testimonial', requireAuth, requireRole('super_admin'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const enq = db.enquiries.find((e) => e.id === req.params.id);
    if (!enq) return res.status(404).json({ error: 'Feedback entry not found.' });
    const testimonial: Testimonial = {
      id: `test-${Date.now()}`,
      patientName: String(req.body?.patientName || enq.name),
      visitArea: String(req.body?.visitArea || enq.relatedItem || 'Patient Feedback'),
      quote: String(req.body?.quote || enq.message),
      outcomeSummary: String(req.body?.outcomeSummary || 'Consent-Verified Patient Feedback'),
      dateLabel: new Date().toISOString().slice(0, 7),
      approved: true,
      contentStatus: 'published',
      isDemo: false,
      published: true,
    };
    db.testimonials.unshift(testimonial);
    enq.status = 'Resolved';
    appendAuditLog(
      { id: req.session!.uid, name: req.session!.fullName, role: 'super_admin' },
      'FEEDBACK_PROMOTED_TESTIMONIAL',
      'Testimonial',
      testimonial.id,
      `Approved feedback from ${enq.name} as public testimonial`
    );
    saveDb();
    res.status(201).json({ testimonial });
  });

  app.post('/api/admin/bulk/appointments', requireAuth, requireRole('super_admin', 'receptionist'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
    const nextStatus = req.body?.status as AppointmentStatus;
    if (ids.length === 0 || !['CONFIRMED', 'CANCELLED', 'COMPLETED'].includes(nextStatus)) {
      return res.status(400).json({ error: 'Provide appointment IDs and a valid target status.' });
    }
    let updatedCount = 0;
    const now = new Date().toISOString();
    db.appointments.forEach((a) => {
      if (ids.includes(a.id)) {
        a.status = nextStatus;
        if (nextStatus === 'CONFIRMED' && !a.queueToken) {
          a.queueToken = `Q-${Math.floor(10 + Math.random() * 89)}`;
        }
        a.updatedAt = now;
        updatedCount++;
      }
    });
    appendAuditLog(
      { id: req.session!.uid, name: req.session!.fullName, role: req.session!.role },
      'BULK_APPOINTMENTS_UPDATED',
      'Appointment',
      `${updatedCount}-items`,
      `Bulk set ${updatedCount} appointments to ${nextStatus}`
    );
    saveDb();
    res.json({ ok: true, updatedCount });
  });

  app.post('/api/admin/bulk/enquiries', requireAuth, requireRole('super_admin', 'receptionist'), (req: AuthenticatedRequest, res) => {
    const db = getDb();
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
    const nextStatus = req.body?.status;
    if (ids.length === 0 || !['New', 'In Progress', 'Resolved'].includes(nextStatus)) {
      return res.status(400).json({ error: 'Provide enquiry IDs and valid status.' });
    }
    let updatedCount = 0;
    db.enquiries.forEach((e) => {
      if (ids.includes(e.id)) {
        e.status = nextStatus;
        updatedCount++;
      }
    });
    saveDb();
    res.json({ ok: true, updatedCount });
  });

  app.patch('/api/admin/pages/:id', requireAuth, requireRole('super_admin'), (req, res) => {
    const db = getDb();
    const idx = db.contentPages.findIndex((p) => p.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Page not found.' });
    db.contentPages[idx] = {
      ...db.contentPages[idx],
      ...req.body,
      id: db.contentPages[idx].id,
      updatedAt: new Date().toISOString(),
    };
    saveDb();
    res.json({ page: db.contentPages[idx] });
  });

  app.get('/api/admin/reports/appointments.csv', requireAuth, requireRole('super_admin', 'receptionist'), (_req, res) => {
    const db = getDb();
    const headers = ['Reference', 'Patient Name', 'Phone', 'Department', 'Doctor', 'Date', 'Slot', 'Type', 'Status', 'Demo'];
    const rows = db.appointments.map((a) =>
      [
        csvSafeCell(a.referenceNumber),
        csvSafeCell(a.patientName),
        csvSafeCell(a.patientPhone),
        csvSafeCell(a.departmentName),
        csvSafeCell(a.doctorName),
        csvSafeCell(a.appointmentDate),
        csvSafeCell(a.timeSlot),
        csvSafeCell(a.appointmentType),
        csvSafeCell(a.status),
        csvSafeCell(a.isDemo ? 'DEMO' : 'REAL'),
      ].join(',')
    );
    res
      .type('text/csv')
      .setHeader('Content-Disposition', 'attachment; filename="sunand-hospital-appointments.csv"')
      .send([headers.join(','), ...rows].join('\n'));
  });

  return app;
}
