import fs from 'fs';
import os from 'os';
import path from 'path';
import { hashPassword } from './auth.ts';
import { CURRENT_SEED_VERSION, createInitialSettings, createSeedData, type HospitalDatabase } from './seed.ts';
import type { AuditLog, UserRole } from '../shared/types.ts';

const IS_SERVERLESS_RO = Boolean(
  process.env.VERCEL || process.env.VERCEL_ENV || process.env.NOW_REGION || process.env.AWS_LAMBDA_FUNCTION_NAME
);

let activeDataDir = IS_SERVERLESS_RO
  ? path.join(os.tmpdir(), 'sunand-hospital-data')
  : path.resolve(process.cwd(), 'data');

function getDbFilePath(): string {
  return path.join(activeDataDir, 'hospital-db.json');
}

export function getUploadDir(): string {
  const dir = path.join(activeDataDir, 'uploads');
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  } catch {
    activeDataDir = path.join(os.tmpdir(), 'sunand-hospital-data');
    const fallbackDir = path.join(activeDataDir, 'uploads');
    if (!fs.existsSync(fallbackDir)) {
      fs.mkdirSync(fallbackDir, { recursive: true });
    }
    return fallbackDir;
  }
  return dir;
}

let memoryDb: HospitalDatabase | null = null;

function ensureDataDir(): boolean {
  try {
    if (!fs.existsSync(activeDataDir)) {
      fs.mkdirSync(activeDataDir, { recursive: true });
    }
    return true;
  } catch {
    try {
      activeDataDir = path.join(os.tmpdir(), 'sunand-hospital-data');
      if (!fs.existsSync(activeDataDir)) {
        fs.mkdirSync(activeDataDir, { recursive: true });
      }
      return true;
    } catch (err) {
      console.warn('Database directory unavailable, using in-memory store:', err);
      return false;
    }
  }
}

function preserveRealAndMergeSeed<T extends { id?: string; isDemo?: boolean }>(existing: T[], seeded: T[]): T[] {
  const realItems = (existing || []).filter((item) => item.isDemo === false);
  const realIds = new Set(realItems.map((item) => item.id));
  const filteredSeed = seeded.filter((item) => !realIds.has(item.id));
  return [...realItems, ...filteredSeed];
}

function upgradeExistingDbIfNeeded(parsed: HospitalDatabase): { db: HospitalDatabase; upgraded: boolean } {
  const currentVersion = parsed.seedVersion || 1;
  const isLegacyBrand = parsed.settings?.hospitalName !== 'Sunand Hospital';

  if (currentVersion >= CURRENT_SEED_VERSION && !isLegacyBrand && Array.isArray(parsed.treatments)) {
    return { db: parsed, upgraded: false };
  }

  const freshSeed = createSeedData(hashPassword);
  const existingAdmin = parsed.users?.find((u) => u.id === 'user-admin-1');
  const mergedUsers = preserveRealAndMergeSeed(parsed.users || [], freshSeed.users).map((u) => {
    if (u.id === 'user-admin-1' && existingAdmin?.passwordHash) {
      return { ...u, passwordHash: existingAdmin.passwordHash };
    }
    return u;
  });

  const defaults = createInitialSettings();
  const upgradedDb: HospitalDatabase = {
    seedVersion: CURRENT_SEED_VERSION,
    settings: isLegacyBrand
      ? defaults
      : {
          ...defaults,
          ...parsed.settings,
          homepage: {
            ...defaults.homepage,
            ...(parsed.settings?.homepage || {}),
          },
        },
    adminClaimed: parsed.adminClaimed,
    users: mergedUsers,
    departments: preserveRealAndMergeSeed(parsed.departments || [], freshSeed.departments),
    treatments: preserveRealAndMergeSeed(parsed.treatments || [], freshSeed.treatments),
    doctors: preserveRealAndMergeSeed(parsed.doctors || [], freshSeed.doctors),
    schedules: preserveRealAndMergeSeed(parsed.schedules || [], freshSeed.schedules),
    appointments: preserveRealAndMergeSeed(parsed.appointments || [], freshSeed.appointments),
    facilities: preserveRealAndMergeSeed(parsed.facilities || [], freshSeed.facilities),
    healthPackages: preserveRealAndMergeSeed(parsed.healthPackages || [], freshSeed.healthPackages),
    articles: preserveRealAndMergeSeed(parsed.articles || [], freshSeed.articles),
    gallery: preserveRealAndMergeSeed(parsed.gallery || [], freshSeed.gallery),
    testimonials: preserveRealAndMergeSeed(parsed.testimonials || [], freshSeed.testimonials),
    newsEvents: preserveRealAndMergeSeed(parsed.newsEvents || [], freshSeed.newsEvents),
    careerOpenings: preserveRealAndMergeSeed(parsed.careerOpenings || [], freshSeed.careerOpenings),
    jobApplications: parsed.jobApplications || [],
    enquiries: preserveRealAndMergeSeed(parsed.enquiries || [], freshSeed.enquiries),
    notifications: preserveRealAndMergeSeed(parsed.notifications || [], freshSeed.notifications),
    auditLogs: isLegacyBrand ? freshSeed.auditLogs : parsed.auditLogs || freshSeed.auditLogs,
    contentPages: preserveRealAndMergeSeed(parsed.contentPages || [], freshSeed.contentPages),
    sharedDocuments: preserveRealAndMergeSeed(parsed.sharedDocuments || [], freshSeed.sharedDocuments),
  };

  return { db: upgradedDb, upgraded: true };
}

export function getDb(): HospitalDatabase {
  if (memoryDb) return memoryDb;

  const canUseDisk = ensureDataDir();
  const dbFile = getDbFilePath();
  if (canUseDisk && fs.existsSync(dbFile)) {
    try {
      const raw = fs.readFileSync(dbFile, 'utf8');
      const parsed = JSON.parse(raw) as HospitalDatabase;
      if (parsed && Array.isArray(parsed.departments) && Array.isArray(parsed.doctors)) {
        const { db, upgraded } = upgradeExistingDbIfNeeded(parsed);
        memoryDb = db;
        if (upgraded) {
          saveDb();
        }
        return memoryDb;
      }
    } catch (err) {
      console.error('Failed to read existing database file, re-initializing seed:', err);
    }
  }

  memoryDb = createSeedData(hashPassword);
  saveDb();
  return memoryDb;
}

export function saveDb(): void {
  if (!memoryDb) return;
  if (!ensureDataDir()) return;
  const dbFile = getDbFilePath();
  const payload = JSON.stringify(memoryDb, null, 2);
  try {
    const tempFile = `${dbFile}.tmp`;
    fs.writeFileSync(tempFile, payload, 'utf8');
    fs.renameSync(tempFile, dbFile);
  } catch {
    try {
      fs.writeFileSync(dbFile, payload, 'utf8');
    } catch (err) {
      console.warn('Could not persist database to disk; keeping updates in memory:', err);
    }
  }
}

export function appendAuditLog(
  actor: { id: string; name: string; role: UserRole | 'public' },
  action: string,
  targetType: string,
  targetId: string,
  details: string
): void {
  const db = getDb();
  const entry: AuditLog = {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actorId: actor.id,
    actorName: actor.name,
    actorRole: actor.role,
    action,
    targetType,
    targetId,
    details,
    createdAt: new Date().toISOString(),
  };
  db.auditLogs.unshift(entry);
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
  saveDb();
}

export function resetDemoDataOnly(actor: { id: string; name: string; role: UserRole }): HospitalDatabase {
  const current = getDb();
  const freshSeed = createSeedData(hashPassword);

  const existingAdmin = current.users.find((u) => u.id === 'user-admin-1');
  const mergedUsers = preserveRealAndMergeSeed(current.users, freshSeed.users).map((u) => {
    if (u.id === 'user-admin-1' && existingAdmin?.passwordHash) {
      return { ...u, passwordHash: existingAdmin.passwordHash };
    }
    return u;
  });

  memoryDb = {
    seedVersion: CURRENT_SEED_VERSION,
    settings: current.settings,
    adminClaimed: current.adminClaimed,
    users: mergedUsers,
    departments: preserveRealAndMergeSeed(current.departments, freshSeed.departments),
    treatments: preserveRealAndMergeSeed(current.treatments || [], freshSeed.treatments),
    doctors: preserveRealAndMergeSeed(current.doctors, freshSeed.doctors),
    schedules: preserveRealAndMergeSeed(current.schedules, freshSeed.schedules),
    appointments: preserveRealAndMergeSeed(current.appointments, freshSeed.appointments),
    facilities: preserveRealAndMergeSeed(current.facilities, freshSeed.facilities),
    healthPackages: preserveRealAndMergeSeed(current.healthPackages, freshSeed.healthPackages),
    articles: preserveRealAndMergeSeed(current.articles, freshSeed.articles),
    gallery: preserveRealAndMergeSeed(current.gallery, freshSeed.gallery),
    testimonials: preserveRealAndMergeSeed(current.testimonials, freshSeed.testimonials),
    newsEvents: preserveRealAndMergeSeed(current.newsEvents, freshSeed.newsEvents),
    careerOpenings: preserveRealAndMergeSeed(current.careerOpenings, freshSeed.careerOpenings),
    jobApplications: current.jobApplications,
    enquiries: preserveRealAndMergeSeed(current.enquiries, freshSeed.enquiries),
    notifications: preserveRealAndMergeSeed(current.notifications, freshSeed.notifications),
    auditLogs: current.auditLogs,
    contentPages: preserveRealAndMergeSeed(current.contentPages, freshSeed.contentPages),
    sharedDocuments: preserveRealAndMergeSeed(current.sharedDocuments, freshSeed.sharedDocuments),
  };

  appendAuditLog(
    actor,
    'DEMO_DATA_RESET',
    'System',
    'demo-seed',
    'Reset demonstration records to default while preserving all real Sunand Hospital records.'
  );
  saveDb();
  return memoryDb;
}
