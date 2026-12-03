import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Globe,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { BrandLogo } from './BrandLogo';

export function Layout({ children }: { children: React.ReactNode }) {
  const { settings, departments, language, setLanguage, t, user } = useHospital();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [newsletterSending, setNewsletterSending] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const phoneDisplay = settings?.detailsConfirmed && settings?.phone ? settings.phone : 'Contact awaiting confirmation';
  const addressDisplay = settings?.detailsConfirmed
    ? [settings.addressLine1, settings.addressLine2, settings.cityStatePin].filter(Boolean).join(', ')
    : 'Hospital address configurable & confirmed via Administration';
  const hoursDisplay = settings?.detailsConfirmed && settings?.listedHours ? settings.listedHours : 'Timings confirmed upon announcement';

  const portalLink =
    user?.role === 'super_admin'
      ? '/portal/admin'
      : user?.role === 'receptionist'
        ? '/portal/reception'
        : user?.role === 'doctor'
          ? '/portal/doctor'
          : user?.role === 'patient'
            ? '/portal/patient'
            : '/portal/login';

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterSending(true);
    setNewsletterMsg(null);
    try {
      const res = await fetch('/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType: 'Newsletter',
          email: newsletterEmail,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not subscribe.');
      setNewsletterMsg({ ok: true, text: 'Subscribed to Sunand Hospital health updates.' });
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterMsg({ ok: false, text: err instanceof Error ? err.message : 'Subscription failed.' });
    } finally {
      setNewsletterSending(false);
    }
  };

  const mobileNavGroups = [
    {
      heading: 'Clinical Care & Booking',
      links: [
        { to: '/', label: t.navHome },
        { to: '/departments', label: t.navSpecialities },
        { to: '/treatments', label: t.servicesTitle },
        { to: '/doctors', label: t.navDoctors },
        { to: '/facilities', label: t.navFacilities },
        { to: '/health-packages', label: 'Health Packages' },
      ],
    },
    {
      heading: 'Hospital & Patient Guides',
      links: [
        { to: '/about', label: 'About Sunand Hospital' },
        { to: '/about/vision-mission', label: 'Vision & Mission' },
        { to: '/patient-guidelines', label: 'Patient Care & 20 Guides' },
        { to: '/blog', label: t.navHealthLibrary },
        { to: '/news-events', label: 'News & Advisories' },
        { to: '/gallery', label: 'Visual Gallery' },
        { to: '/testimonials', label: 'Patient Testimonials' },
        { to: '/careers', label: 'Careers' },
      ],
    },
    {
      heading: 'Support & Portals',
      links: [
        { to: '/appointments/status', label: t.trackStatus },
        { to: '/contact', label: t.navContact },
        { to: portalLink, label: user ? 'Open Dashboard' : 'Staff & Patient Portals' },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FC] text-[#192C43]">
      {/* Top Utility Bar (scrolls cleanly with page so sticky header stays compact) */}
      <div className="bg-[#12365B] text-slate-100 text-xs no-print border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex items-center justify-between gap-2">
          <div className="hidden md:flex items-center gap-2 text-slate-200 min-w-0">
            <ShieldCheck className="w-3.5 h-3.5 text-[#16A6A1] shrink-0" aria-hidden="true" />
            <span className="truncate font-medium text-white">
              {settings?.announcementBarText || 'Sunand Hospital · Care That Puts You First.'}
            </span>
          </div>
          <div className="flex items-center justify-between md:justify-end gap-2 sm:gap-3 w-full md:w-auto">
            <Link
              to="/appointments/status"
              className="inline-flex items-center min-h-[36px] text-slate-200 hover:text-[#D6B56D] transition-colors whitespace-nowrap"
            >
              {t.trackStatus}
            </Link>
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <Link
                to={portalLink}
                className="inline-flex items-center gap-1 min-h-[36px] text-[#D6B56D] hover:text-white font-semibold whitespace-nowrap"
              >
                <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{user ? 'My Portal' : t.portalAccess}</span>
              </Link>
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="inline-flex items-center gap-1 px-2.5 min-h-[32px] rounded bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors whitespace-nowrap"
                aria-label="Switch Website Language"
              >
                <Globe className="w-3 h-3 text-[#16A6A1]" aria-hidden="true" />
                <span>{language === 'en' ? 'हिंदी' : 'EN'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Header (Compact 64px mobile / 72px desktop — strictly within mobile sticky cap) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Left Zone: Brand */}
          <Link to="/" className="shrink-0 focus:outline-none">
            <BrandLogo size={36} layout="horizontal" showTagline hideTaglineOnMobile />
          </Link>

          {/* Center Zone: Single-line Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5 text-[13px] font-semibold" aria-label="Main Navigation">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `px-2.5 py-2 rounded-lg transition-colors whitespace-nowrap ${
                  isActive ? 'text-[#2878B9] bg-[#F4F8FC]' : 'text-[#192C43] hover:text-[#2878B9]'
                }`
              }
            >
              {t.navHome}
            </NavLink>

            {/* About Us Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('about')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <Link
                to="/about"
                className="px-2.5 py-2 rounded-lg text-[#192C43] hover:text-[#2878B9] inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>{t.navAbout}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#55687F]" aria-hidden="true" />
              </Link>
              {openMenu === 'about' && (
                <div className="absolute left-0 top-full w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50">
                  <Link to="/about" onClick={() => setOpenMenu(null)} className="block px-3 py-2 text-xs font-semibold text-[#12365B] hover:bg-[#F4F8FC] rounded-lg">
                    About Sunand Hospital
                  </Link>
                  <Link to="/about/vision-mission" onClick={() => setOpenMenu(null)} className="block px-3 py-2 text-xs text-[#192C43] hover:bg-[#F4F8FC] rounded-lg">
                    Vision &amp; Mission
                  </Link>
                  <Link to="/about/philosophy" onClick={() => setOpenMenu(null)} className="block px-3 py-2 text-xs text-[#192C43] hover:bg-[#F4F8FC] rounded-lg">
                    Healthcare Philosophy
                  </Link>
                  <Link to="/about/core-values" onClick={() => setOpenMenu(null)} className="block px-3 py-2 text-xs text-[#192C43] hover:bg-[#F4F8FC] rounded-lg">
                    Core Values &amp; Ethics
                  </Link>
                  <Link to="/gallery" onClick={() => setOpenMenu(null)} className="block px-3 py-2 text-xs text-[#192C43] hover:bg-[#F4F8FC] rounded-lg">
                    Hospital Gallery
                  </Link>
                  <Link to="/faqs" onClick={() => setOpenMenu(null)} className="block px-3 py-2 text-xs text-[#192C43] hover:bg-[#F4F8FC] rounded-lg">
                    Frequently Asked Questions
                  </Link>
                </div>
              )}
            </div>

            {/* Specialities & Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('depts')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <Link
                to="/departments"
                className="px-2.5 py-2 rounded-lg text-[#192C43] hover:text-[#2878B9] inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>{t.navSpecialities}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#55687F]" aria-hidden="true" />
              </Link>
              {openMenu === 'depts' && (
                <div className="absolute left-0 top-full w-[480px] bg-white rounded-xl shadow-xl border border-slate-200 p-4 z-50">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                    <span className="text-xs font-bold text-[#12365B]">Medical Specialities &amp; Services</span>
                    <div className="flex items-center gap-3">
                      <Link to="/treatments" onClick={() => setOpenMenu(null)} className="text-xs font-semibold text-[#16A6A1] hover:underline">
                        Medical Services →
                      </Link>
                      <Link to="/departments" onClick={() => setOpenMenu(null)} className="text-xs font-semibold text-[#2878B9] hover:underline">
                        All Departments →
                      </Link>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {departments.slice(0, 10).map((d) => (
                      <Link
                        key={d.id}
                        to={`/departments/${d.slug}`}
                        onClick={() => setOpenMenu(null)}
                        className="px-2.5 py-2 rounded-lg hover:bg-[#F4F8FC] transition-colors flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-semibold text-[#192C43] truncate">{d.name}</span>
                        <span className="text-[10px] font-medium text-[#55687F] shrink-0">
                          {d.confirmedByManagement ? 'Active' : 'Proposed'}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <NavLink
              to="/doctors"
              className={({ isActive }) =>
                `px-2.5 py-2 rounded-lg transition-colors whitespace-nowrap ${
                  isActive ? 'text-[#2878B9] bg-[#F4F8FC]' : 'text-[#192C43] hover:text-[#2878B9]'
                }`
              }
            >
              {t.navDoctors}
            </NavLink>

            <NavLink
              to="/facilities"
              className={({ isActive }) =>
                `px-2.5 py-2 rounded-lg transition-colors whitespace-nowrap ${
                  isActive ? 'text-[#2878B9] bg-[#F4F8FC]' : 'text-[#192C43] hover:text-[#2878B9]'
                }`
              }
            >
              {t.navFacilities}
            </NavLink>

            {/* Patient Care Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenMenu('patient')}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <Link
                to="/patient-care"
                className="px-2.5 py-2 rounded-lg text-[#192C43] hover:text-[#2878B9] inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>{t.navPatientCare}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#55687F]" aria-hidden="true" />
              </Link>
              {openMenu === 'patient' && (
                <div className="absolute left-0 top-full w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-2 z-50">
                  <Link to="/patient-guidelines" onClick={() => setOpenMenu(null)} className="block px-3 py-2 text-xs font-semibold text-[#12365B] hover:bg-[#F4F8FC] rounded-lg">
                    Patient Visit Guidelines
                  </Link>
                  <Link to="/patient-care/admission-process" onClick={() => setOpenMenu(null)} className="block px-3 py-2 text-xs text-[#192C43] hover:bg-[#F4F8FC] rounded-lg">
                    Admission &amp; Discharge Process
                  </Link>
                  <Link to="/health-packages" onClick={() => setOpenMenu(null)} className="block px-3 py-2 text-xs text-[#192C43] hover:bg-[#F4F8FC] rounded-lg">
                    Preventive Health Packages
                  </Link>
                  <Link to="/appointments/status" onClick={() => setOpenMenu(null)} className="block px-3 py-2 text-xs text-[#192C43] hover:bg-[#F4F8FC] rounded-lg">
                    Check Appointment Status
                  </Link>
                  <Link to="/testimonials" onClick={() => setOpenMenu(null)} className="block px-3 py-2 text-xs text-[#192C43] hover:bg-[#F4F8FC] rounded-lg">
                    Patient Testimonials
                  </Link>
                </div>
              )}
            </div>

            <NavLink
              to="/blog"
              className={({ isActive }) =>
                `px-2.5 py-2 rounded-lg transition-colors whitespace-nowrap ${
                  isActive ? 'text-[#2878B9] bg-[#F4F8FC]' : 'text-[#192C43] hover:text-[#2878B9]'
                }`
              }
            >
              {t.navHealthLibrary}
            </NavLink>

            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `px-2.5 py-2 rounded-lg transition-colors whitespace-nowrap ${
                  isActive ? 'text-[#2878B9] bg-[#F4F8FC]' : 'text-[#192C43] hover:text-[#2878B9]'
                }`
              }
            >
              {t.navContact}
            </NavLink>
          </nav>

          {/* Right Zone: Primary CTA & Mobile Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/book-appointment"
              className="inline-flex items-center justify-center px-3 sm:px-4 min-h-[40px] sm:min-h-[42px] text-xs font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-lg transition-colors whitespace-nowrap"
            >
              <span className="sm:hidden">Book Visit</span>
              <span className="hidden sm:inline">{t.bookAppointment}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-[#192C43] hover:bg-slate-50 active:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#12365B]/55 backdrop-blur-xs"
          />

          <div className="relative w-full max-w-sm bg-white h-full shadow-2xl flex flex-col z-10">
            <div className="px-4 h-16 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <Link to="/" onClick={() => setMobileOpen(false)} className="min-w-0">
                <BrandLogo size={34} layout="horizontal" />
              </Link>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                  className="inline-flex items-center gap-1 px-2.5 min-h-[40px] rounded-lg border border-slate-200 text-xs font-semibold text-[#12365B]"
                >
                  <Globe className="w-3.5 h-3.5 text-[#16A6A1]" aria-hidden="true" />
                  <span>{language === 'en' ? 'हिंदी' : 'EN'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-[#192C43]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-6" aria-label="Mobile Navigation Links">
              {mobileNavGroups.map((group) => (
                <div key={group.heading}>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#55687F] px-2 mb-2">
                    {group.heading}
                  </p>
                  <div className="bg-[#F4F8FC] rounded-xl border border-slate-200/80 divide-y divide-slate-200/70 overflow-hidden">
                    {group.links.map((item) => {
                      const active = location.pathname === item.to;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center justify-between px-3.5 min-h-[46px] text-sm font-semibold transition-colors ${
                            active
                              ? 'bg-white text-[#2878B9]'
                              : 'text-[#192C43] active:bg-white'
                          }`}
                        >
                          <span className="truncate pr-2">{item.label}</span>
                          <ChevronRight className="w-4 h-4 text-[#55687F] shrink-0" aria-hidden="true" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            <div className="p-4 border-t border-slate-200 bg-white space-y-2.5 shrink-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Link
                to="/book-appointment"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center w-full h-12 text-sm font-semibold text-white bg-[#12365B] hover:bg-[#2878B9] rounded-xl transition-colors"
              >
                {t.bookAppointment}
              </Link>
              <Link
                to="/appointments/status"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center w-full h-11 text-xs font-semibold text-[#12365B] bg-[#F4F8FC] border border-slate-200 rounded-xl"
              >
                Track SH Booking Reference
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0">{children}</main>

      {/* Footer */}
      <footer className="bg-[#12365B] text-slate-300 mt-12 sm:mt-16 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          <div>
            <BrandLogo size={40} variant="light" layout="horizontal" showTagline className="mb-4" />
            <p className="text-sm text-slate-200 leading-relaxed mb-2">
              {settings?.supportingMessage || 'Compassionate Healthcare. Better Tomorrows.'}
            </p>
            <p className="text-xs text-slate-400 leading-relaxed mb-5">
              A patient-centred healthcare institution focused on clinical clarity, dignity, and responsible medical communication.
            </p>
            <form onSubmit={handleNewsletter} className="space-y-2">
              <label htmlFor="footer-newsletter" className="block text-xs font-semibold text-white">
                Health Awareness Updates
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="flex-1 min-w-0 px-3 min-h-[44px] sm:min-h-[38px] text-sm sm:text-xs rounded-lg bg-white/10 border border-white/15 text-white placeholder:text-slate-400 focus:outline-none focus:border-[#16A6A1]"
                />
                <button
                  type="submit"
                  disabled={newsletterSending}
                  className="px-4 min-h-[44px] sm:min-h-[38px] text-xs font-semibold bg-[#16A6A1] hover:bg-[#2878B9] text-white rounded-lg transition-colors shrink-0 disabled:opacity-50"
                >
                  Subscribe
                </button>
              </div>
              {newsletterMsg && (
                <p className={`text-[11px] ${newsletterMsg.ok ? 'text-[#16A6A1]' : 'text-amber-300'}`}>
                  {newsletterMsg.text}
                </p>
              )}
            </form>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3 sm:mb-4">{t.quickLinks}</h3>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about" className="inline-block py-0.5 hover:text-white transition-colors">About Sunand Hospital</Link></li>
              <li><Link to="/about/vision-mission" className="inline-block py-0.5 hover:text-white transition-colors">Vision &amp; Mission</Link></li>
              <li><Link to="/departments" className="inline-block py-0.5 hover:text-white transition-colors">Our Specialities</Link></li>
              <li><Link to="/treatments" className="inline-block py-0.5 hover:text-white transition-colors">Medical Services</Link></li>
              <li><Link to="/doctors" className="inline-block py-0.5 hover:text-white transition-colors">Our Doctors</Link></li>
              <li><Link to="/facilities" className="inline-block py-0.5 hover:text-white transition-colors">Hospital Facilities</Link></li>
              <li><Link to="/health-packages" className="inline-block py-0.5 hover:text-white transition-colors">Health Packages</Link></li>
              <li><Link to="/careers" className="inline-block py-0.5 hover:text-white transition-colors">Careers</Link></li>
              <li><Link to="/sitemap" className="inline-block py-0.5 hover:text-white transition-colors">Sitemap</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3 sm:mb-4">{t.patientResources}</h3>
            <ul className="space-y-2 text-xs">
              <li><Link to="/book-appointment" className="inline-block py-0.5 hover:text-white transition-colors">Book an Appointment</Link></li>
              <li><Link to="/appointments/status" className="inline-block py-0.5 hover:text-white transition-colors">Track Appointment Status</Link></li>
              <li><Link to="/patient-guidelines" className="inline-block py-0.5 hover:text-white transition-colors">Patient Guidelines</Link></li>
              <li><Link to="/blog" className="inline-block py-0.5 hover:text-white transition-colors">Health Awareness</Link></li>
              <li><Link to="/faqs" className="inline-block py-0.5 hover:text-white transition-colors">Frequently Asked Questions</Link></li>
              <li><Link to="/legal/privacy-policy" className="inline-block py-0.5 hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/legal/terms" className="inline-block py-0.5 hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link to="/legal/medical-disclaimer" className="inline-block py-0.5 hover:text-white transition-colors">Medical Disclaimer</Link></li>
              <li><Link to="/portal/login" className="inline-block py-0.5 text-[#D6B56D] hover:text-white font-semibold">Staff &amp; Patient Portals</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white mb-3 sm:mb-4">{t.hospitalLocation}</h3>
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#16A6A1] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{addressDisplay}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#D6B56D] shrink-0 mt-0.5" aria-hidden="true" />
                {settings?.detailsConfirmed && settings?.phone ? (
                  <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="text-white font-semibold hover:underline">
                    {phoneDisplay}
                  </a>
                ) : (
                  <span className="text-slate-300">{phoneDisplay}</span>
                )}
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#2878B9] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="text-slate-300 break-all">
                  {settings?.detailsConfirmed && settings?.contactEmail ? settings.contactEmail : 'Email configurable by Admin'}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{hoursDisplay}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 bg-[#0D2947] pb-[env(safe-area-inset-bottom)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[11px] text-slate-400">
            <p className="max-w-3xl leading-relaxed">{t.footerDisclaimer}</p>
            <p className="shrink-0 text-slate-300 whitespace-nowrap">
              © {new Date().getFullYear()} Sunand Hospital. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Conditional Floating WhatsApp Button — shown strictly if Admin enables & provides an official WhatsApp number */}
      {settings?.whatsappEnabled && settings?.whatsappNumber?.trim() && (
        <a
          href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Consultation Support"
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 inline-flex items-center gap-2 px-3.5 sm:px-4 min-h-[44px] rounded-xl bg-[#16A6A1] hover:bg-[#12365B] text-white text-xs font-semibold shadow-lg transition-colors no-print"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span className="hidden xs:inline sm:inline">WhatsApp Support</span>
        </a>
      )}
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-[#55687F] mb-4 sm:mb-6">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link to="/" className="hover:text-[#2878B9] font-medium inline-flex items-center min-h-[28px]">
            Home
          </Link>
        </li>
        {items.map((item) => (
          <li key={item.label} className="inline-flex items-center gap-1.5 min-w-0">
            <span aria-hidden="true">/</span>
            {item.to ? (
              <Link to={item.to} className="hover:text-[#2878B9] font-medium inline-flex items-center min-h-[28px]">
                {item.label}
              </Link>
            ) : (
              <span className="text-[#192C43] font-semibold truncate max-w-[200px] sm:max-w-none">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
