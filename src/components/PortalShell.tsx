import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useHospital } from '../context/HospitalContext';
import { BrandLogo } from './BrandLogo';

export interface PortalNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export function PortalShell({
  portalTitle,
  roleLabel,
  navItems,
  activeTab,
  onTabChange,
  children,
}: {
  portalTitle: string;
  roleLabel: string;
  navItems: PortalNavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  children: React.ReactNode;
}) {
  const { user, logout, settings } = useHospital();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  const activeLabel = navItems.find((n) => n.id === activeTab)?.label || 'Overview';

  const sidebarContent = (isMobileDrawer: boolean) => (
    <>
      <div className="flex flex-col min-h-0 flex-1">
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center gap-2.5 text-white min-w-0">
            <BrandLogo size={34} variant="light" layout="compact" />
            <div className="min-w-0">
              <span className="text-sm font-bold block leading-tight tracking-tight">Sunand Hospital</span>
              <span className="text-[11px] text-[#D6B56D] font-medium block truncate">{roleLabel}</span>
            </div>
          </Link>
          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close portal menu"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-slate-200 hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <nav className="p-3 space-y-1 flex-1 overflow-y-auto" aria-label="Portal Navigation">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id);
                  setDrawerOpen(false);
                }}
                className={`w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2.5 text-xs font-semibold rounded-lg transition-colors text-left ${
                  active
                    ? 'bg-[#2878B9] text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div
        className="p-4 border-t border-white/10 space-y-3"
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        <div className="text-xs">
          <p className="font-semibold text-white truncate">{user?.fullName}</p>
          <p className="text-slate-400 truncate">{user?.email}</p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <Link to="/" className="inline-flex items-center min-h-[40px] text-xs text-[#16A6A1] hover:text-white">
            ← Public Site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 text-xs text-slate-300 hover:text-white rounded-md hover:bg-white/10"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F4F8FC] flex flex-col lg:flex-row text-[#192C43]">
      {/* Sticky Single Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-3 sm:px-4 h-14 flex items-center justify-between gap-2 no-print">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open portal menu"
            aria-expanded={drawerOpen}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg border border-slate-200 text-[#12365B] shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="font-bold text-sm text-[#12365B] leading-tight truncate">{portalTitle}</p>
            <p className="text-[11px] text-[#55687F] leading-tight truncate">{activeLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {settings?.demoMode && (
            <span className="hidden xs:inline text-[10px] font-bold text-[#12365B] bg-[#D6B56D]/25 px-2 py-0.5 rounded">
              DEMO
            </span>
          )}
          <Link
            to="/"
            className="inline-flex items-center min-h-[40px] px-2.5 text-xs font-semibold text-[#2878B9] whitespace-nowrap"
          >
            Public Site
          </Link>
        </div>
      </header>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print" role="dialog" aria-modal="true" aria-label="Portal Navigation">
          <div
            className="fixed inset-0 bg-[#12365B]/60 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full bg-[#12365B] text-slate-200 flex flex-col justify-between shadow-2xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:w-64 shrink-0 bg-[#12365B] text-slate-200 flex-col justify-between lg:sticky lg:top-0 lg:h-screen no-print">
        {sidebarContent(false)}
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="hidden lg:flex bg-white border-b border-slate-200 px-6 h-16 items-center justify-between gap-4 no-print">
          <div className="min-w-0">
            <p className="text-xs text-[#55687F] truncate">
              {portalTitle} / {activeLabel}
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            {settings?.demoMode && (
              <span className="text-xs font-semibold text-[#12365B] bg-[#D6B56D]/20 border border-[#D6B56D]/50 px-2.5 py-1 rounded-md">
                DEMO PREVIEW ACTIVE
              </span>
            )}
            <span className="text-xs font-medium text-[#192C43]">{user?.fullName}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
