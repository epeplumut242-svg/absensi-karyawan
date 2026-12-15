import React from 'react';
import { AttendanceStatus, LeaveStatus, LeaveType } from '../../types';

interface AttendanceBadgeProps {
  status: AttendanceStatus;
  size?: 'sm' | 'md';
}

const ATTENDANCE_STYLES: Record<AttendanceStatus, { label: string; classes: string; dot: string }> = {
  hadir: {
    label: 'Hadir',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  terlambat: {
    label: 'Terlambat',
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  izin: {
    label: 'Izin',
    classes: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-sky-500',
  },
  sakit: {
    label: 'Sakit',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    dot: 'bg-rose-500',
  },
  cuti: {
    label: 'Cuti',
    classes: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dot: 'bg-indigo-500',
  },
};

export const AttendanceStatusBadge: React.FC<AttendanceBadgeProps> = ({
  status,
  size = 'sm',
}) => {
  const cfg = ATTENDANCE_STYLES[status];
  const sizeClass = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${cfg.classes} ${sizeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

const LEAVE_STATUS_STYLES: Record<LeaveStatus, { label: string; classes: string }> = {
  pending: {
    label: 'Menunggu',
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  approved: {
    label: 'Disetujui',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  rejected: {
    label: 'Ditolak',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const LeaveStatusBadge: React.FC<{ status: LeaveStatus }> = ({ status }) => {
  const cfg = LEAVE_STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
};

const LEAVE_TYPE_STYLES: Record<LeaveType, { label: string; classes: string }> = {
  izin: {
    label: 'Izin',
    classes: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  sakit: {
    label: 'Sakit',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  cuti: {
    label: 'Cuti',
    classes: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
};

export const LeaveTypeBadge: React.FC<{ type: LeaveType }> = ({ type }) => {
  const cfg = LEAVE_TYPE_STYLES[type];
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${cfg.classes}`}
    >
      {cfg.label}
    </span>
  );
};
