const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const BULAN_SHORT_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function pad2(n: number): string {
  return n.toString().padStart(2, '0');
}

/**
 * Mengembalikan tanggal lokal dalam format YYYY-MM-DD.
 */
export function getLocalDateString(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * Mengembalikan jam lokal dalam format HH:mm:ss.
 */
export function getLocalTimeString(date: Date = new Date()): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

/**
 * Format tanggal panjang Bahasa Indonesia: "Kamis, 26 November 2026"
 */
export function formatDateLongID(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? parseLocalDate(dateInput) : dateInput;
  return `${HARI_ID[date.getDay()]}, ${date.getDate()} ${BULAN_ID[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Format tanggal ringkas Bahasa Indonesia: "26 Nov 2026"
 */
export function formatDateShortID(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? parseLocalDate(dateInput) : dateInput;
  return `${date.getDate()} ${BULAN_SHORT_ID[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Format nama bulan & tahun: "November 2026"
 */
export function formatMonthYearID(yearMonth: string): string {
  const [year, month] = yearMonth.split('-').map(Number);
  if (!year || !month) return yearMonth;
  return `${BULAN_ID[month - 1]} ${year}`;
}

export function getCurrentYearMonth(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
}

/**
 * Parse YYYY-MM-DD sebagai tanggal lokal (menghindari pergeseran timezone UTC).
 */
export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/**
 * Mendapatkan sapaan sesuai jam saat ini.
 */
export function getGreetingID(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

/**
 * Menghitung menit keterlambatan berdasarkan jam check-in (HH:mm:ss) dan standar kantor (HH:mm).
 * Jika check-in melewati standar (misal 09:00:01 ke atas), dianggap terlambat.
 */
export function calculateLateMinutes(checkInTime: string, officeCheckInTime: string): number {
  const [inH, inM, inS = 0] = checkInTime.split(':').map(Number);
  const [stdH, stdM] = officeCheckInTime.split(':').map(Number);

  const checkInTotalSec = inH * 3600 + inM * 60 + inS;
  const standardTotalSec = stdH * 3600 + stdM * 60;

  if (checkInTotalSec <= standardTotalSec) {
    return 0;
  }

  return Math.max(1, Math.ceil((checkInTotalSec - standardTotalSec) / 60));
}

/**
 * Format durasi terlambat: "15 mnt" atau "1 jam 20 mnt"
 */
export function formatLateDuration(minutes: number): string {
  if (minutes <= 0) return 'Tepat waktu';
  if (minutes < 60) return `Terlambat ${minutes} mnt`;
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem > 0 ? `Terlambat ${hours} jam ${rem} mnt` : `Terlambat ${hours} jam`;
}

/**
 * Mengembalikan tanggal N hari sebelumnya dalam format YYYY-MM-DD.
 */
export function getOffsetDateString(daysOffset: number, baseDate: Date = new Date()): string {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + daysOffset);
  return getLocalDateString(d);
}

/**
 * Menghitung jumlah hari inklusif antara startDate dan endDate.
 */
export function countDaysInclusive(startDate: string, endDate: string): number {
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate);
  const diffMs = end.getTime() - start.getTime();
  return Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);
}
