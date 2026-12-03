import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout as PublicLayout } from './components/Layout';
import { HospitalProvider } from './context/HospitalContext';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import { DepartmentDetailPage, DepartmentsListPage } from './pages/DepartmentsPages';
import { DoctorDirectoryPage, DoctorProfilePage } from './pages/DoctorsPages';
import { FacilitiesListPage, FacilityDetailPage } from './pages/FacilitiesPages';
import PatientCarePage from './pages/PatientCarePage';
import HealthPackagesPage, { PackageComparePage } from './pages/HealthPackagesPage';
import { BlogDetailPage, BlogListPage } from './pages/BlogPages';
import { CareersPage, GalleryPage, NewsEventsPage, TestimonialsPage } from './pages/CommunityPages';
import ContactPage from './pages/ContactPage';
import BookAppointmentPage from './pages/BookAppointmentPage';
import TreatmentsPage from './pages/TreatmentsPage';
import {
  AccessibilityPage,
  CancellationPolicyPage,
  CookiePolicyPage,
  MedicalDisclaimerPage,
  PatientConsentPage,
  PrivacyPolicyPage,
  SitemapPage,
  TermsPage,
} from './pages/LegalAndSitemapPages';
import PortalLoginPage from './pages/PortalLoginPage';
import PatientPortal from './pages/PatientPortal';
import DoctorPortal from './pages/DoctorPortal';
import ReceptionPortal from './pages/ReceptionPortal';
import AdminPortal from './pages/AdminPortal';

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F4F8FC] p-6">
          <div className="bg-white p-8 rounded-xl border border-slate-200 max-w-md w-full text-center space-y-4">
            <h1 className="text-xl font-bold text-[#12365B]">Something went wrong</h1>
            <p className="text-xs text-[#4A627D]">{this.state.message || 'An unexpected interface error occurred.'}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#2878B9] hover:bg-[#12365B] rounded-lg"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <HospitalProvider>
        <BrowserRouter>
          <Routes>
            {/* Role Portal Routes */}
            <Route path="/portal/admin" element={<AdminPortal />} />
            <Route path="/portal/reception" element={<ReceptionPortal />} />
            <Route path="/portal/doctor" element={<DoctorPortal />} />
            <Route path="/portal/patient" element={<PatientPortal />} />

            {/* Public Sunand Hospital Website Routes */}
            <Route
              path="*"
              element={
                <PublicLayout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/about/:section" element={<AboutPage />} />
                    <Route path="/faqs" element={<AboutPage defaultSection="faq" />} />
                    <Route path="/departments" element={<DepartmentsListPage />} />
                    <Route path="/departments/:slug" element={<DepartmentDetailPage />} />
                    <Route path="/treatments" element={<TreatmentsPage />} />
                    <Route path="/medical-services" element={<TreatmentsPage />} />
                    <Route path="/doctors" element={<DoctorDirectoryPage />} />
                    <Route path="/doctors/:slug" element={<DoctorProfilePage />} />
                    <Route path="/facilities" element={<FacilitiesListPage />} />
                    <Route path="/facilities/:slug" element={<FacilityDetailPage />} />
                    <Route path="/patient-care" element={<PatientCarePage />} />
                    <Route path="/patient-guidelines" element={<PatientCarePage />} />
                    <Route path="/patient-care/:sectionSlug" element={<PatientCarePage />} />
                    <Route path="/health-packages" element={<HealthPackagesPage />} />
                    <Route path="/health-packages/compare" element={<PackageComparePage />} />
                    <Route path="/blog" element={<BlogListPage />} />
                    <Route path="/blog/:slug" element={<BlogDetailPage />} />
                    <Route path="/news-events" element={<NewsEventsPage />} />
                    <Route path="/gallery" element={<GalleryPage />} />
                    <Route path="/testimonials" element={<TestimonialsPage />} />
                    <Route path="/careers" element={<CareersPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/book-appointment" element={<BookAppointmentPage />} />
                    <Route path="/appointments/status" element={<BookAppointmentPage />} />
                    <Route path="/appointments/cancel" element={<BookAppointmentPage />} />
                    <Route path="/appointments/reschedule" element={<BookAppointmentPage />} />
                    <Route path="/appointments/faq" element={<BookAppointmentPage />} />
                    <Route path="/appointments/confirmation/:ref" element={<BookAppointmentPage />} />
                    <Route path="/portal/login" element={<PortalLoginPage />} />
                    <Route path="/legal/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/legal/terms" element={<TermsPage />} />
                    <Route path="/legal/medical-disclaimer" element={<MedicalDisclaimerPage />} />
                    <Route path="/legal/cancellation-policy" element={<CancellationPolicyPage />} />
                    <Route path="/legal/cookie-policy" element={<CookiePolicyPage />} />
                    <Route path="/legal/accessibility" element={<AccessibilityPage />} />
                    <Route path="/legal/patient-consent" element={<PatientConsentPage />} />
                    <Route path="/sitemap" element={<SitemapPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </PublicLayout>
              }
            />
          </Routes>
        </BrowserRouter>
      </HospitalProvider>
    </AppErrorBoundary>
  );
}
