import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DICT } from '../shared/i18n';
import type {
  Article,
  CareerOpening,
  ContentPage,
  Department,
  Doctor,
  FacilityInfo,
  GalleryItem,
  HealthPackage,
  HospitalSettings,
  Language,
  NewsEvent,
  Testimonial,
  Treatment,
  UserAccount,
  UserRole,
} from '../shared/types';

interface PublicDataState {
  settings: HospitalSettings | null;
  departments: Department[];
  treatments: Treatment[];
  doctors: Doctor[];
  facilities: FacilityInfo[];
  healthPackages: HealthPackage[];
  articles: Article[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
  newsEvents: NewsEvent[];
  careerOpenings: CareerOpening[];
  contentPages: ContentPage[];
}

interface HospitalContextValue extends PublicDataState {
  loading: boolean;
  error: string | null;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (typeof DICT)['en'];
  refreshPublic: () => Promise<void>;
  user: UserAccount | null;
  token: string | null;
  authStatus: { adminClaimed: boolean; envAdminConfigured: boolean; demoMode: boolean };
  refreshAuthStatus: () => Promise<void>;
  login: (email: string, password: string) => Promise<UserAccount>;
  register: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    age?: number;
    gender?: string;
  }) => Promise<UserAccount>;
  claimAdmin: (payload: { email: string; password: string; fullName: string }) => Promise<UserAccount>;
  demoLogin: (role: Extract<UserRole, 'receptionist' | 'doctor' | 'patient'>) => Promise<UserAccount>;
  logout: () => void;
  authFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const HospitalContext = createContext<HospitalContextValue | undefined>(undefined);

async function parseJsonResponse<T>(res: Response, fallbackError: string): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(res.ok ? 'API returned an unexpected response format.' : fallbackError);
  }
  const json = await res.json();
  if (!res.ok) {
    throw new Error((json as { error?: string })?.error || fallbackError);
  }
  return json as T;
}

export function HospitalProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicDataState>({
    settings: null,
    departments: [],
    treatments: [],
    doctors: [],
    facilities: [],
    healthPackages: [],
    articles: [],
    gallery: [],
    testimonials: [],
    newsEvents: [],
    careerOpenings: [],
    contentPages: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('en');

  // Bearer token held strictly in React memory (never persisted to localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserAccount | null>(null);
  const [authStatus, setAuthStatus] = useState({
    adminClaimed: false,
    envAdminConfigured: false,
    demoMode: true,
  });

  const refreshPublic = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/public/bootstrap');
      const json = await parseJsonResponse<PublicDataState>(res, 'Unable to load Sunand Hospital portal data.');
      setData({
        ...json,
        treatments: json.treatments || [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error loading hospital data.');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const json = await res.json();
        setAuthStatus(json);
      }
    } catch {
      // Ignore transient status fetch failure
    }
  }, []);

  useEffect(() => {
    refreshPublic();
    refreshAuthStatus();
  }, [refreshPublic, refreshAuthStatus]);

  useEffect(() => {
    if (data.settings?.seoTitle) {
      document.title = data.settings.seoTitle;
    }
    const gaId = data.settings?.analyticsId?.trim();
    if (gaId && /^G-[A-Z0-9]+$/i.test(gaId) && !document.getElementById('sunand-ga-script')) {
      const s = document.createElement('script');
      s.id = 'sunand-ga-script';
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(s);
    }
  }, [data.settings]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = await parseJsonResponse<{ token: string; user: UserAccount }>(res, 'Sign in failed.');
    setToken(json.token);
    setUser(json.user);
    return json.user;
  }, []);

  const register = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      phone: string;
      password: string;
      age?: number;
      gender?: string;
    }) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await parseJsonResponse<{ token: string; user: UserAccount }>(res, 'Registration failed.');
      setToken(json.token);
      setUser(json.user);
      return json.user;
    },
    []
  );

  const claimAdmin = useCallback(
    async (payload: { email: string; password: string; fullName: string }) => {
      const res = await fetch('/api/auth/claim-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await parseJsonResponse<{ token: string; user: UserAccount }>(
        res,
        'Could not claim Super Admin account.'
      );
      setToken(json.token);
      setUser(json.user);
      await refreshAuthStatus();
      return json.user;
    },
    [refreshAuthStatus]
  );

  const demoLogin = useCallback(
    async (role: Extract<UserRole, 'receptionist' | 'doctor' | 'patient'>) => {
      const res = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const json = await parseJsonResponse<{ token: string; user: UserAccount }>(res, 'Demo sign in failed.');
      setToken(json.token);
      setUser(json.user);
      return json.user;
    },
    []
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const authFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(url, { ...init, headers });
    },
    [token]
  );

  return (
    <HospitalContext.Provider
      value={{
        ...data,
        loading,
        error,
        language,
        setLanguage,
        t: DICT[language],
        refreshPublic,
        user,
        token,
        authStatus,
        refreshAuthStatus,
        login,
        register,
        claimAdmin,
        demoLogin,
        logout,
        authFetch,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
}

export function useHospital() {
  const ctx = useContext(HospitalContext);
  if (!ctx) throw new Error('useHospital must be used inside HospitalProvider.');
  return ctx;
}
