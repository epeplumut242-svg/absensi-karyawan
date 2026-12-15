import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Download,
  FileCheck2,
  MapPin,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AttendanceRecord } from '../../types';
import { formatDateLongID, formatLateDuration, getCurrentYearMonth, getLocalDateString } from '../../utils/date';
import { formatDistance } from '../../utils/geo';
import { exportAttendanceToCsv } from '../../utils/csv';
import { getInitials } from '../../utils/avatar';
import { AttendanceStatusBadge } from '../common/StatusBadge';
import { LocationPreviewModal } from './LocationPreviewModal';

type StatusFilter = 'all' | 'hadir' | 'terlambat' | 'izin_cuti' | 'belum';

export const AdminMonitoringView: React.FC = () => {
  const { employees, attendanceRecords, officeSettings, addToast } = useApp();
  const today = getLocalDateString();

  const [selectedDate, setSelectedDate] = useState(today);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [previewRecord, setPreviewRecord] = useState<AttendanceRecord | null>(null);

  const recordsForDate = useMemo(
    () => attendanceRecords.filter((r) => r.date === selectedDate),
    [attendanceRecords, selectedDate]
  );

  // Gabungkan daftar karyawan dengan data absensi pada tanggal terpilih agar HRD juga bisa memantau yang belum absen
  const combinedRows = useMemo(() => {
    return employees.map((emp) => {
      const rec = recordsForDate.find((r) => r.userId === emp.id) || null;
      return { employee: emp, record: rec };
    });
  }, [employees, recordsForDate]);

  // KPI berdasarkan hari ini / tanggal dipilih
  const kpi = useMemo(() => {
    const total = employees.length;
    const hadirTotal = recordsForDate.filter(
      (r) => r.status === 'hadir' || r.status === 'terlambat'
    ).length;
    const tepatWaktu = recordsForDate.filter((r) => r.status === 'hadir').length;
    const terlambat = recordsForDate.filter((r) => r.status === 'terlambat').length;
    const izinCuti = recordsForDate.filter((r) =>
      ['izin', 'sakit', 'cuti'].includes(r.status)
    ).length;

    return { total, hadirTotal, tepatWaktu, terlambat, izinCuti };
  }, [employees.length, recordsForDate]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return combinedRows.filter(({ employee, record }) => {
      const matchesQuery =
        !q ||
        employee.name.toLowerCase().includes(q) ||
        employee.employeeCode.toLowerCase().includes(q) ||
        employee.department.toLowerCase().includes(q);

      if (!matchesQuery) return false;

      if (statusFilter === 'all') return true;
      if (statusFilter === 'hadir') return record?.status === 'hadir';
      if (statusFilter === 'terlambat') return record?.status === 'terlambat';
      if (statusFilter === 'izin_cuti')
        return record !== null && ['izin', 'sakit', 'cuti'].includes(record.status);
      if (statusFilter === 'belum') return record === null;
      return true;
    });
  }, [combinedRows, searchQuery, statusFilter]);

  const handleQuickExportCsv = () => {
    const yearMonth = selectedDate.slice(0, 7) || getCurrentYearMonth();
    const monthlyRecords = attendanceRecords.filter((r) => r.date.startsWith(yearMonth));
    exportAttendanceToCsv(monthlyRecords, yearMonth, officeSettings.officeName);
    addToast({
      type: 'success',
      title: 'Laporan CSV Diunduh',
      message: `Rekap absensi bulan ${yearMonth} (${monthlyRecords.length} baris) berhasil diunduh.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Monitoring Absensi Real-time
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            {formatDateLongID(selectedDate)} • {officeSettings.officeName}
          </p>
        </div>

        <button
          type="button"
          onClick={handleQuickExportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-800 active:scale-[0.98]"
        >
          <Download className="h-4 w-4" />
          Export Rekap CSV ({selectedDate.slice(0, 7)})
        </button>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Karyawan</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-slate-900">{kpi.total}</p>
          <p className="mt-1 text-[11px] text-slate-400">Aktif terdaftar di sistem</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Hadir Hari Ini</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <UserCheck className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-emerald-600">{kpi.hadirTotal}</p>
          <p className="mt-1 text-[11px] text-slate-400">
            {kpi.tepatWaktu} tepat waktu •{' '}
            {kpi.total > 0 ? Math.round((kpi.hadirTotal / kpi.total) * 100) : 0}% kehadiran
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Terlambat</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-amber-600">{kpi.terlambat}</p>
          <p className="mt-1 text-[11px] text-slate-400">
            Lewat batas {officeSettings.checkInTime} WIB
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Izin / Sakit / Cuti</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FileCheck2 className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-indigo-600">{kpi.izinCuti}</p>
          <p className="mt-1 text-[11px] text-slate-400">Disetujui pada tanggal ini</p>
        </div>
      </section>

      {/* Panel Filter & Tabel Monitoring */}
      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, ID, atau departemen..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-2.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="hadir">Hadir Tepat</option>
              <option value="terlambat">Terlambat</option>
              <option value="izin_cuti">Izin / Sakit / Cuti</option>
              <option value="belum">Belum Absen</option>
            </select>
          </div>
        </div>

        {/* Tabel Desktop & Responsive Scroll */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Karyawan</th>
                <th className="px-4 py-3.5">Jam Masuk</th>
                <th className="px-4 py-3.5">Jam Pulang</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Selfie</th>
                <th className="px-5 py-3.5 text-right">Lokasi GPS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.map(({ employee, record }) => (
                <tr key={employee.id} className="transition hover:bg-blue-50/30">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: employee.avatarColor }}
                      >
                        {getInitials(employee.name)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{employee.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {employee.employeeCode} • {employee.department}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="font-mono font-bold text-slate-800">
                      {record?.checkInTime || '--:--:--'}
                    </p>
                    {record && record.lateMinutes > 0 && (
                      <p className="text-[10px] font-medium text-amber-600">
                        {formatLateDuration(record.lateMinutes)}
                      </p>
                    )}
                  </td>

                  <td className="px-4 py-3.5 font-mono font-semibold text-slate-700">
                    {record?.checkOutTime || '--:--:--'}
                  </td>

                  <td className="px-4 py-3.5">
                    {record ? (
                      <AttendanceStatusBadge status={record.status} />
                    ) : (
                      <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                        Belum Absen
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3.5">
                    {record?.checkInPhoto ? (
                      <button
                        type="button"
                        onClick={() => setPreviewRecord(record)}
                        className="group relative inline-block overflow-hidden rounded-lg border border-slate-200 shadow-sm"
                        title="Klik untuk memperbesar selfie"
                      >
                        <img
                          src={record.checkInPhoto}
                          alt={`Selfie ${employee.name}`}
                          className="h-10 w-12 object-cover transition group-hover:scale-110"
                        />
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    {record?.checkInLocation ? (
                      <button
                        type="button"
                        onClick={() => setPreviewRecord(record)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        {formatDistance(record.checkInLocation.distanceMeters)} • Peta
                      </button>
                    ) : record ? (
                      <span className="text-[11px] text-slate-400">
                        {record.notes ? 'Ketidakhadiran' : '—'}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">Menunggu</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-xs text-slate-400">
                    Tidak ada karyawan yang cocok dengan filter pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Preview Selfie & Titik Lokasi */}
      <LocationPreviewModal
        record={previewRecord}
        office={officeSettings}
        onClose={() => setPreviewRecord(null)}
      />
    </div>
  );
};
