import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  LogIn,
  LogOut,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  formatDateLongID,
  formatDateShortID,
  formatLateDuration,
  getCurrentYearMonth,
  getGreetingID,
  getLocalDateString,
  getLocalTimeString,
} from '../../utils/date';
import { formatDistance } from '../../utils/geo';
import { AttendanceStatusBadge } from '../common/StatusBadge';
import { AttendanceCameraModal } from './AttendanceCameraModal';

interface EmployeeDashboardProps {
  onNavigate: (tab: 'home' | 'leave' | 'history') => void;
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ onNavigate }) => {
  const { currentUser, attendanceRecords, officeSettings } = useApp();
  const [now, setNow] = useState(() => new Date());
  const [modalMode, setModalMode] = useState<'check-in' | 'check-out' | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const todayStr = getLocalDateString(now);
  const currentYearMonth = getCurrentYearMonth(now);

  const myRecords = useMemo(
    () =>
      attendanceRecords
        .filter((r) => r.userId === currentUser?.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [attendanceRecords, currentUser?.id]
  );

  const todayRecord = useMemo(
    () => myRecords.find((r) => r.date === todayStr) || null,
    [myRecords, todayStr]
  );

  const monthlyStats = useMemo(() => {
    const thisMonth = myRecords.filter((r) => r.date.startsWith(currentYearMonth));
    return {
      hadir: thisMonth.filter((r) => r.status === 'hadir').length,
      terlambat: thisMonth.filter((r) => r.status === 'terlambat').length,
      izinCuti: thisMonth.filter((r) => ['izin', 'sakit', 'cuti'].includes(r.status)).length,
    };
  }, [myRecords, currentYearMonth]);

  const todayState: 'not-checked-in' | 'checked-in' | 'checked-out' | 'on-leave' = useMemo(() => {
    if (!todayRecord) return 'not-checked-in';
    if (['izin', 'sakit', 'cuti'].includes(todayRecord.status) && !todayRecord.checkInTime) {
      return 'on-leave';
    }
    if (todayRecord.checkInTime && todayRecord.checkOutTime) return 'checked-out';
    if (todayRecord.checkInTime) return 'checked-in';
    return 'not-checked-in';
  }, [todayRecord]);

  const statusMeta = {
    'not-checked-in': {
      badge: 'Belum Check-in',
      badgeClass: 'bg-amber-400/20 text-amber-100 border-amber-300/30',
      description: 'Silakan lakukan Check-in di area kantor sebelum jam masuk.',
    },
    'checked-in': {
      badge: 'Sudah Check-in',
      badgeClass: 'bg-emerald-400/20 text-emerald-100 border-emerald-300/30',
      description: 'Kehadiran masuk Anda telah tercatat. Jangan lupa Check-out saat pulang.',
    },
    'checked-out': {
      badge: 'Sudah Check-out',
      badgeClass: 'bg-sky-400/20 text-sky-100 border-sky-300/30',
      description: 'Absensi hari ini telah lengkap. Terima kasih atas kerja keras Anda!',
    },
    'on-leave': {
      badge: `Sedang ${todayRecord?.status?.toUpperCase() || 'IZIN'}`,
      badgeClass: 'bg-indigo-400/20 text-indigo-100 border-indigo-300/30',
      description: 'Anda tercatat sedang dalam masa izin/sakit/cuti yang disetujui.',
    },
  }[todayState];

  return (
    <div className="space-y-5">
      {/* Hero Card: Sapaan, Jam Real-time & Status Hari Ini */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 p-5 text-white shadow-xl sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-sky-400/15 blur-2xl" />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-blue-200">{getGreetingID(now)},</p>
            <h1 className="mt-0.5 text-xl font-extrabold tracking-tight sm:text-2xl">
              {currentUser?.name}
            </h1>
            <p className="text-xs text-blue-100/80">
              {currentUser?.position} • {currentUser?.employeeCode}
            </p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-sm ${statusMeta.badgeClass}`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {statusMeta.badge}
          </span>
        </div>

        {/* Jam Digital Real-time */}
        <div className="relative mt-5 rounded-2xl border border-white/15 bg-white/10 p-4 text-center backdrop-blur-sm">
          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-blue-100">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>{formatDateLongID(now)}</span>
          </div>
          <div className="mt-1.5 font-mono text-4xl font-extrabold tracking-wider text-white sm:text-5xl">
            {getLocalTimeString(now)}
            <span className="ml-1.5 text-sm font-semibold tracking-normal text-blue-200">WIB</span>
          </div>
          <p className="mt-2 text-xs text-blue-100/85">{statusMeta.description}</p>
        </div>

        {/* Tombol Check-in / Check-out Cerdas */}
        <div className="relative mt-4">
          {todayState === 'not-checked-in' && (
            <button
              type="button"
              onClick={() => setModalMode('check-in')}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-white px-5 py-3.5 text-sm font-extrabold text-blue-800 shadow-lg transition hover:bg-blue-50 active:scale-[0.98]"
            >
              <LogIn className="h-5 w-5" />
              Check-in Sekarang (GPS &amp; Selfie)
            </button>
          )}

          {todayState === 'checked-in' && (
            <button
              type="button"
              onClick={() => setModalMode('check-out')}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-emerald-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              <LogOut className="h-5 w-5" />
              Check-out Sekarang (GPS &amp; Selfie)
            </button>
          )}

          {todayState === 'checked-out' && (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-300/30 bg-emerald-500/20 px-4 py-3 text-sm font-semibold text-emerald-100">
              <CheckCircle2 className="h-5 w-5" />
              Absensi Masuk &amp; Pulang Hari Ini Selesai
            </div>
          )}

          {todayState === 'on-leave' && (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-indigo-300/30 bg-indigo-500/20 px-4 py-3 text-sm font-semibold text-indigo-100">
              <Sparkles className="h-5 w-5" />
              Sedang dalam Status {todayRecord?.status.toUpperCase()} Hari Ini
            </div>
          )}
        </div>

        {/* Detail Log Hari Ini */}
        <div className="relative mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-slate-950/30 p-3">
            <p className="text-[11px] font-medium text-blue-200">Jam Masuk</p>
            <p className="mt-0.5 font-mono text-base font-bold">
              {todayRecord?.checkInTime || '--:--:--'}
            </p>
            {todayRecord?.checkInTime && (
              <p className="mt-0.5 text-[11px] text-blue-200/80">
                {todayRecord.lateMinutes > 0
                  ? formatLateDuration(todayRecord.lateMinutes)
                  : 'Tepat waktu'}
              </p>
            )}
          </div>
          <div className="rounded-xl bg-slate-950/30 p-3">
            <p className="text-[11px] font-medium text-blue-200">Jam Pulang</p>
            <p className="mt-0.5 font-mono text-base font-bold">
              {todayRecord?.checkOutTime || '--:--:--'}
            </p>
            <p className="mt-0.5 text-[11px] text-blue-200/80">
              Standar {officeSettings.checkOutTime} WIB
            </p>
          </div>
        </div>
      </section>

      {/* Ringkasan Kehadiran Bulan Ini */}
      <section className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft">
          <p className="text-[11px] font-semibold text-slate-500">Hadir Tepat</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{monthlyStats.hadir}</p>
          <p className="text-[10px] text-slate-400">Bulan ini</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft">
          <p className="text-[11px] font-semibold text-slate-500">Terlambat</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">{monthlyStats.terlambat}</p>
          <p className="text-[10px] text-slate-400">Bulan ini</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft">
          <p className="text-[11px] font-semibold text-slate-500">Izin / Cuti</p>
          <p className="mt-1 text-2xl font-extrabold text-blue-600">{monthlyStats.izinCuti}</p>
          <p className="text-[10px] text-slate-400">Bulan ini</p>
        </div>
      </section>

      {/* Info Lokasi Kantor & Jam Kerja */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <MapPin className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-900">{officeSettings.officeName}</p>
            <p className="mt-0.5 text-xs text-slate-500">{officeSettings.address}</p>
            <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                <Clock className="h-3 w-3 text-blue-600" />
                Masuk {officeSettings.checkInTime} – Pulang {officeSettings.checkOutTime}
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 font-semibold text-blue-700">
                Radius maks {officeSettings.maxRadiusMeters} m
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Aktivitas Terakhir */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Aktivitas Terakhir</h2>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
          >
            Lihat Semua
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 divide-y divide-slate-100">
          {myRecords.slice(0, 3).map((rec) => (
            <div key={rec.id} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0">
              <div className="flex items-center gap-3">
                {rec.checkInPhoto ? (
                  <img
                    src={rec.checkInPhoto}
                    alt={`Selfie ${rec.date}`}
                    className="h-10 w-10 rounded-xl border border-slate-200 object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-500">
                    {rec.status.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold text-slate-900">{formatDateShortID(rec.date)}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {rec.checkInTime
                      ? `Masuk ${rec.checkInTime.slice(0, 5)} • Pulang ${rec.checkOutTime ? rec.checkOutTime.slice(0, 5) : '--:--'}`
                      : rec.notes || 'Ketidakhadiran disetujui'}
                  </p>
                  {rec.checkInLocation && (
                    <p className="text-[10px] text-slate-400">
                      Jarak {formatDistance(rec.checkInLocation.distanceMeters)} dari kantor
                    </p>
                  )}
                </div>
              </div>
              <AttendanceStatusBadge status={rec.status} />
            </div>
          ))}
          {myRecords.length === 0 && (
            <p className="py-6 text-center text-xs text-slate-400">Belum ada riwayat absensi.</p>
          )}
        </div>
      </section>

      {/* Modal Kamera & GPS */}
      <AttendanceCameraModal
        open={modalMode !== null}
        mode={modalMode || 'check-in'}
        onClose={() => setModalMode(null)}
      />
    </div>
  );
};
