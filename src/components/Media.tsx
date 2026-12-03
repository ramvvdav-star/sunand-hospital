import { useState } from 'react';
import { Building2 } from 'lucide-react';
import type { AppointmentStatus } from '../shared/types';

export function HospitalImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EAF3FB] via-[#F4F8FC] to-[#E3F5F4] text-[#192C43] p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 text-[#2878B9] mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-[#55687F] text-center max-w-[200px]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading={loading}
    />
  );
}

export function AppointmentStatusText({ status }: { status: AppointmentStatus }) {
  const map: Record<AppointmentStatus, { label: string; colorClass: string }> = {
    PENDING: { label: 'Pending Reception Confirmation', colorClass: 'text-amber-700' },
    CONFIRMED: { label: 'Confirmed', colorClass: 'text-emerald-700' },
    COMPLETED: { label: 'Completed', colorClass: 'text-[#2878B9]' },
    CANCELLED: { label: 'Cancelled', colorClass: 'text-[#55687F]' },
    REJECTED: { label: 'Declined', colorClass: 'text-rose-700' },
    RESCHEDULE_REQUESTED: { label: 'Reschedule Requested', colorClass: 'text-amber-700' },
  };
  const info = map[status] || { label: status, colorClass: 'text-[#192C43]' };
  return <span className={`font-semibold text-xs tabular-nums ${info.colorClass}`}>{info.label}</span>;
}

export function PageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse">
      <div className="h-10 bg-slate-200 rounded w-1/3" />
      <div className="h-64 bg-slate-200 rounded-xl w-full" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-44 bg-slate-200 rounded-xl" />
        <div className="h-44 bg-slate-200 rounded-xl" />
        <div className="h-44 bg-slate-200 rounded-xl" />
      </div>
    </div>
  );
}
