import { AttendanceRecord } from '../types';
import { formatMonthYearID } from './date';

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Mengunduh rekap absensi bulanan ke file CSV yang kompatibel dengan Microsoft Excel (UTF-8 BOM).
 */
export function exportAttendanceToCsv(
  records: AttendanceRecord[],
  yearMonth: string,
  officeName: string
): void {
  const headers = [
    'Tanggal',
    'ID Karyawan',
    'Nama Karyawan',
    'Departemen',
    'Jam Masuk',
    'Jam Pulang',
    'Status',
    'Keterlambatan (Menit)',
    'Jarak Check-in (Meter)',
    'Koordinat Check-in',
    'Keterangan',
  ];

  const sorted = [...records].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.employeeName.localeCompare(b.employeeName);
  });

  const rows = sorted.map((rec) => [
    rec.date,
    rec.employeeCode,
    rec.employeeName,
    rec.department,
    rec.checkInTime || '-',
    rec.checkOutTime || '-',
    rec.status.toUpperCase(),
    rec.lateMinutes,
    rec.checkInLocation ? rec.checkInLocation.distanceMeters : '-',
    rec.checkInLocation
      ? `${rec.checkInLocation.latitude}, ${rec.checkInLocation.longitude}`
      : '-',
    rec.notes || (rec.checkInLocation?.isSimulated ? 'Simulasi GPS' : 'GPS Perangkat'),
  ]);

  const metaLines = [
    [`Laporan Rekap Absensi Bulanan - ${officeName}`],
    [`Periode`, formatMonthYearID(yearMonth)],
    [`Total Data`, sorted.length],
    [],
  ];

  const csvLines = [
    ...metaLines.map((line) => line.map(escapeCsvCell).join(',')),
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  // UTF-8 BOM agar Excel di Windows membaca karakter dan pemisah dengan benar
  const csvContent = '\uFEFF' + csvLines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `rekap-absensi-${yearMonth}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
