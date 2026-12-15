import React, { useMemo, useState } from 'react';
import { Calendar, Download, FileSpreadsheet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatMonthYearID, getCurrentYearMonth } from '../../utils/date';
import { exportAttendanceToCsv } from '../../utils/csv';

export const AdminReportsView: React.FC = () => {
  const { employees, attendanceRecords, officeSettings, addToast } = useApp();
  const [selectedMonth, setSelectedMonth] = useState(getCurrentYearMonth());

  const monthRecords = useMemo(
    () => attendanceRecords.filter((r) => r.date.startsWith(selectedMonth)),
    [attendanceRecords, selectedMonth]
  );

  const summaryPerEmployee = useMemo(() => {
    return employees.map((emp) => {
      const empRecs = monthRecords.filter((r) => r.userId === emp.id);
      const hadir = empRecs.filter((r) => r.status === 'hadir').length;
      const terlambat = empRecs.filter((r) => r.status === 'terlambat').length;
      const izinSakitCuti = empRecs.filter((r) =>
        ['izin', 'sakit', 'cuti'].includes(r.status)
      ).length;
      const totalLateMinutes = empRecs.reduce((sum, r) => sum + (r.lateMinutes || 0), 0);

      return {
        employee: emp,
        hadir,
        terlambat,
        izinSakitCuti,
        totalKehadiran: hadir + terlambat,
        totalLateMinutes,
      };
    });
  }, [employees, monthRecords]);

  const handleExport = () => {
    exportAttendanceToCsv(monthRecords, selectedMonth, officeSettings.officeName);
    addToast({
      type: 'success',
      title: 'Export CSV Berhasil',
      message: `File rekap-absensi-${selectedMonth}.csv siap dibuka di Microsoft Excel.`,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Laporan &amp; Export Rekap Bulanan
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Periode {formatMonthYearID(selectedMonth)} • {monthRecords.length} total catatan absensi
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs font-semibold text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            Unduh CSV / Excel
          </button>
        </div>
      </div>

      <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Ringkasan Kehadiran per Karyawan ({formatMonthYearID(selectedMonth)})
            </h2>
          </div>
          <span className="text-xs text-slate-400">Format UTF-8 BOM (Excel Ready)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Karyawan</th>
                <th className="px-4 py-3.5 text-center">Hadir Tepat</th>
                <th className="px-4 py-3.5 text-center">Terlambat</th>
                <th className="px-4 py-3.5 text-center">Izin / Sakit / Cuti</th>
                <th className="px-4 py-3.5 text-center">Total Masuk</th>
                <th className="px-5 py-3.5 text-right">Akumulasi Telat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summaryPerEmployee.map((row) => (
                <tr key={row.employee.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-slate-900">{row.employee.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {row.employee.employeeCode} • {row.employee.department}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-center font-bold text-emerald-600">
                    {row.hadir}
                  </td>
                  <td className="px-4 py-3.5 text-center font-bold text-amber-600">
                    {row.terlambat}
                  </td>
                  <td className="px-4 py-3.5 text-center font-bold text-indigo-600">
                    {row.izinSakitCuti}
                  </td>
                  <td className="px-4 py-3.5 text-center font-extrabold text-slate-900">
                    {row.totalKehadiran} hari
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-slate-700">
                    {row.totalLateMinutes > 0 ? `${row.totalLateMinutes} menit` : '0 menit'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
