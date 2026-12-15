import {
  AttendanceRecord,
  LeaveRequest,
  OfficeSettings,
  User,
} from '../types';
import { generateMockSelfieDataUrl } from '../utils/avatar';
import { getLocalDateString, getOffsetDateString } from '../utils/date';

const STORAGE_KEYS = {
  USERS: 'hadirku_users_v1',
  ATTENDANCE: 'hadirku_attendance_v1',
  LEAVES: 'hadirku_leaves_v1',
  SETTINGS: 'hadirku_settings_v1',
  CURRENT_USER: 'hadirku_session_user_v1',
} as const;

export const DEFAULT_OFFICE_SETTINGS: OfficeSettings = {
  officeName: 'PT Nusantara Digital Utama',
  address: 'Kawasan Monumen Nasional (Monas), Gambir, Jakarta Pusat',
  latitude: -6.175392,
  longitude: 106.827153,
  maxRadiusMeters: 100,
  checkInTime: '09:00',
  checkOutTime: '17:00',
};

export const INITIAL_USERS: User[] = [
  {
    id: 'emp-1',
    employeeCode: 'EMP-001',
    name: 'Budi Santoso',
    email: 'budi@hadirku.id',
    password: 'password123',
    role: 'employee',
    department: 'Engineering',
    position: 'Frontend Engineer',
    avatarColor: '#2563eb',
  },
  {
    id: 'emp-2',
    employeeCode: 'EMP-002',
    name: 'Siti Rahmawati',
    email: 'siti@hadirku.id',
    password: 'password123',
    role: 'employee',
    department: 'Product Design',
    position: 'Senior UI/UX Designer',
    avatarColor: '#0284c7',
  },
  {
    id: 'emp-3',
    employeeCode: 'EMP-003',
    name: 'Andi Wijaya',
    email: 'andi@hadirku.id',
    password: 'password123',
    role: 'employee',
    department: 'Finance',
    position: 'Financial Analyst',
    avatarColor: '#4f46e5',
  },
  {
    id: 'emp-4',
    employeeCode: 'EMP-004',
    name: 'Dewi Lestari',
    email: 'dewi@hadirku.id',
    password: 'password123',
    role: 'employee',
    department: 'Marketing',
    position: 'Digital Marketing Lead',
    avatarColor: '#0d9488',
  },
  {
    id: 'emp-5',
    employeeCode: 'EMP-005',
    name: 'Raka Pratama',
    email: 'raka@hadirku.id',
    password: 'password123',
    role: 'employee',
    department: 'Operations',
    position: 'Operations Specialist',
    avatarColor: '#7c3aed',
  },
  {
    id: 'emp-6',
    employeeCode: 'EMP-006',
    name: 'Nadia Kusuma',
    email: 'nadia@hadirku.id',
    password: 'password123',
    role: 'employee',
    department: 'Engineering',
    position: 'Backend Engineer',
    avatarColor: '#0369a1',
  },
  {
    id: 'admin-1',
    employeeCode: 'HRD-001',
    name: 'Rina Maharani',
    email: 'admin@hadirku.id',
    password: 'admin123',
    role: 'admin',
    department: 'Human Resources',
    position: 'HRD Manager',
    avatarColor: '#1e3a8a',
  },
];

function createSampleAttachmentSvg(title: string, subtitle: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="340" viewBox="0 0 520 340">
    <rect width="520" height="340" fill="#f8fafc"/>
    <rect x="24" y="24" width="472" height="292" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
    <rect x="24" y="24" width="472" height="64" rx="12" fill="#1e40af"/>
    <text x="48" y="62" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" fill="#ffffff">${title}</text>
    <text x="48" y="122" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="600" fill="#1e293b">${subtitle}</text>
    <line x1="48" y1="145" x2="472" y2="145" stroke="#e2e8f0" stroke-width="1.5"/>
    <rect x="48" y="165" width="380" height="12" rx="6" fill="#e2e8f0"/>
    <rect x="48" y="190" width="410" height="12" rx="6" fill="#e2e8f0"/>
    <rect x="48" y="215" width="290" height="12" rx="6" fill="#e2e8f0"/>
    <rect x="330" y="255" width="130" height="36" rx="8" fill="#dbeafe"/>
    <text x="395" y="278" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="12" font-weight="600" fill="#1d4ed8">Dokumen Terlampir</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function createInitialAttendance(): AttendanceRecord[] {
  const today = getLocalDateString();
  const d1 = getOffsetDateString(-1);
  const d2 = getOffsetDateString(-2);
  const d3 = getOffsetDateString(-3);
  const d4 = getOffsetDateString(-4);

  return [
    // Hari ini (Budi Santoso sengaja belum check-in agar user bisa langsung uji fitur Check-in)
    {
      id: 'att-today-2',
      userId: 'emp-2',
      employeeName: 'Siti Rahmawati',
      employeeCode: 'EMP-002',
      department: 'Product Design',
      date: today,
      checkInTime: '08:42:15',
      checkOutTime: null,
      checkInPhoto: generateMockSelfieDataUrl('Siti Rahmawati', `${today} 08:42`, '#0284c7'),
      checkOutPhoto: null,
      checkInLocation: {
        latitude: -6.17521,
        longitude: 106.82734,
        accuracy: 10,
        distanceMeters: 29,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      checkOutLocation: null,
      status: 'hadir',
      lateMinutes: 0,
    },
    {
      id: 'att-today-3',
      userId: 'emp-3',
      employeeName: 'Andi Wijaya',
      employeeCode: 'EMP-003',
      department: 'Finance',
      date: today,
      checkInTime: '09:24:10',
      checkOutTime: null,
      checkInPhoto: generateMockSelfieDataUrl('Andi Wijaya', `${today} 09:24`, '#4f46e5'),
      checkOutPhoto: null,
      checkInLocation: {
        latitude: -6.17565,
        longitude: 106.82748,
        accuracy: 14,
        distanceMeters: 46,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      checkOutLocation: null,
      status: 'terlambat',
      lateMinutes: 25,
      notes: 'Terlambat karena kemacetan transportasi umum',
    },
    {
      id: 'att-today-4',
      userId: 'emp-4',
      employeeName: 'Dewi Lestari',
      employeeCode: 'EMP-004',
      department: 'Marketing',
      date: today,
      checkInTime: '08:51:04',
      checkOutTime: null,
      checkInPhoto: generateMockSelfieDataUrl('Dewi Lestari', `${today} 08:51`, '#0d9488'),
      checkOutPhoto: null,
      checkInLocation: {
        latitude: -6.17548,
        longitude: 106.82702,
        accuracy: 8,
        distanceMeters: 18,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      checkOutLocation: null,
      status: 'hadir',
      lateMinutes: 0,
    },
    {
      id: 'att-today-5',
      userId: 'emp-5',
      employeeName: 'Raka Pratama',
      employeeCode: 'EMP-005',
      department: 'Operations',
      date: today,
      checkInTime: null,
      checkOutTime: null,
      checkInPhoto: null,
      checkOutPhoto: null,
      checkInLocation: null,
      checkOutLocation: null,
      status: 'cuti',
      lateMinutes: 0,
      notes: 'Cuti tahunan disetujui HRD',
    },
    {
      id: 'att-today-6',
      userId: 'emp-6',
      employeeName: 'Nadia Kusuma',
      employeeCode: 'EMP-006',
      department: 'Engineering',
      date: today,
      checkInTime: '09:11:32',
      checkOutTime: null,
      checkInPhoto: generateMockSelfieDataUrl('Nadia Kusuma', `${today} 09:11`, '#0369a1'),
      checkOutPhoto: null,
      checkInLocation: {
        latitude: -6.17512,
        longitude: 106.82761,
        accuracy: 12,
        distanceMeters: 59,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      checkOutLocation: null,
      status: 'terlambat',
      lateMinutes: 12,
    },

    // Riwayat hari-hari sebelumnya untuk Budi Santoso (Demo Karyawan) dan tim
    {
      id: 'att-prev-1',
      userId: 'emp-1',
      employeeName: 'Budi Santoso',
      employeeCode: 'EMP-001',
      department: 'Engineering',
      date: d1,
      checkInTime: '08:46:22',
      checkOutTime: '17:15:09',
      checkInPhoto: generateMockSelfieDataUrl('Budi Santoso', `${d1} 08:46`, '#2563eb'),
      checkOutPhoto: generateMockSelfieDataUrl('Budi Santoso', `${d1} 17:15`, '#1e40af'),
      checkInLocation: {
        latitude: -6.17531,
        longitude: 106.82722,
        accuracy: 9,
        distanceMeters: 12,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      checkOutLocation: {
        latitude: -6.17535,
        longitude: 106.82719,
        accuracy: 11,
        distanceMeters: 7,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      status: 'hadir',
      lateMinutes: 0,
    },
    {
      id: 'att-prev-2',
      userId: 'emp-1',
      employeeName: 'Budi Santoso',
      employeeCode: 'EMP-001',
      department: 'Engineering',
      date: d2,
      checkInTime: '09:14:40',
      checkOutTime: '17:32:18',
      checkInPhoto: generateMockSelfieDataUrl('Budi Santoso', `${d2} 09:14`, '#2563eb'),
      checkOutPhoto: generateMockSelfieDataUrl('Budi Santoso', `${d2} 17:32`, '#1e40af'),
      checkInLocation: {
        latitude: -6.17552,
        longitude: 106.82741,
        accuracy: 13,
        distanceMeters: 32,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      checkOutLocation: {
        latitude: -6.17541,
        longitude: 106.82728,
        accuracy: 10,
        distanceMeters: 15,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      status: 'terlambat',
      lateMinutes: 15,
    },
    {
      id: 'att-prev-3',
      userId: 'emp-1',
      employeeName: 'Budi Santoso',
      employeeCode: 'EMP-001',
      department: 'Engineering',
      date: d3,
      checkInTime: '08:38:05',
      checkOutTime: '17:04:51',
      checkInPhoto: generateMockSelfieDataUrl('Budi Santoso', `${d3} 08:38`, '#2563eb'),
      checkOutPhoto: generateMockSelfieDataUrl('Budi Santoso', `${d3} 17:04`, '#1e40af'),
      checkInLocation: {
        latitude: -6.17529,
        longitude: 106.82708,
        accuracy: 10,
        distanceMeters: 14,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      checkOutLocation: {
        latitude: -6.17538,
        longitude: 106.82712,
        accuracy: 9,
        distanceMeters: 4,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      status: 'hadir',
      lateMinutes: 0,
    },
    {
      id: 'att-prev-4',
      userId: 'emp-1',
      employeeName: 'Budi Santoso',
      employeeCode: 'EMP-001',
      department: 'Engineering',
      date: d4,
      checkInTime: null,
      checkOutTime: null,
      checkInPhoto: null,
      checkOutPhoto: null,
      checkInLocation: null,
      checkOutLocation: null,
      status: 'sakit',
      lateMinutes: 0,
      notes: 'Surat keterangan dokter disetujui HRD',
    },
    {
      id: 'att-prev-5',
      userId: 'emp-2',
      employeeName: 'Siti Rahmawati',
      employeeCode: 'EMP-002',
      department: 'Product Design',
      date: d1,
      checkInTime: '08:50:12',
      checkOutTime: '17:10:00',
      checkInPhoto: generateMockSelfieDataUrl('Siti Rahmawati', `${d1} 08:50`, '#0284c7'),
      checkOutPhoto: generateMockSelfieDataUrl('Siti Rahmawati', `${d1} 17:10`, '#0369a1'),
      checkInLocation: {
        latitude: -6.17525,
        longitude: 106.82731,
        accuracy: 11,
        distanceMeters: 24,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      checkOutLocation: {
        latitude: -6.17533,
        longitude: 106.82721,
        accuracy: 10,
        distanceMeters: 9,
        addressLabel: 'Area Kantor Pusat Monas',
      },
      status: 'hadir',
      lateMinutes: 0,
    },
  ];
}

function createInitialLeaves(): LeaveRequest[] {
  const today = getLocalDateString();
  const next2 = getOffsetDateString(2);
  const next3 = getOffsetDateString(3);
  const next5 = getOffsetDateString(5);
  const prev4 = getOffsetDateString(-4);

  return [
    {
      id: 'lv-1',
      userId: 'emp-2',
      employeeName: 'Siti Rahmawati',
      employeeCode: 'EMP-002',
      department: 'Product Design',
      type: 'cuti',
      startDate: next2,
      endDate: next3,
      reason: 'Mengikuti acara pernikahan keluarga di Bandung.',
      attachmentName: 'Formulir_Cuti_Siti.svg',
      attachmentDataUrl: createSampleAttachmentSvg(
        'SURAT PENGAJUAN CUTI TAHUNAN',
        'Pemohon: Siti Rahmawati (EMP-002) — Product Design'
      ),
      status: 'pending',
      createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    },
    {
      id: 'lv-2',
      userId: 'emp-3',
      employeeName: 'Andi Wijaya',
      employeeCode: 'EMP-003',
      department: 'Finance',
      type: 'sakit',
      startDate: next5,
      endDate: next5,
      reason: 'Kontrol kesehatan rutin ke dokter spesialis di rumah sakit.',
      attachmentName: 'Surat_Rujukan_RS_Andi.svg',
      attachmentDataUrl: createSampleAttachmentSvg(
        'SURAT KETERANGAN DOKTER / RUJUKAN',
        'Pasien: Andi Wijaya (EMP-003) — RS Pusat Jakarta'
      ),
      status: 'pending',
      createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    },
    {
      id: 'lv-3',
      userId: 'emp-5',
      employeeName: 'Raka Pratama',
      employeeCode: 'EMP-005',
      department: 'Operations',
      type: 'cuti',
      startDate: today,
      endDate: today,
      reason: 'Keperluan administrasi keluarga dan cuti tahunan.',
      attachmentName: 'Pengajuan_Cuti_Raka.svg',
      attachmentDataUrl: createSampleAttachmentSvg(
        'PERSETUJUAN CUTI TAHUNAN',
        'Pemohon: Raka Pratama (EMP-005) — Operations'
      ),
      status: 'approved',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
      reviewedBy: 'Rina Maharani',
      reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
      adminNote: 'Disetujui, selamat beristirahat.',
    },
    {
      id: 'lv-4',
      userId: 'emp-1',
      employeeName: 'Budi Santoso',
      employeeCode: 'EMP-001',
      department: 'Engineering',
      type: 'sakit',
      startDate: prev4,
      endDate: prev4,
      reason: 'Demam dan flu ringan, istirahat 1 hari sesuai anjuran dokter.',
      attachmentName: 'Surat_Dokter_Budi.svg',
      attachmentDataUrl: createSampleAttachmentSvg(
        'SURAT KETERANGAN SAKIT',
        'Pasien: Budi Santoso (EMP-001) — Istirahat 1 Hari'
      ),
      status: 'approved',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
      reviewedBy: 'Rina Maharani',
      reviewedAt: new Date(Date.now() - 1000 * 60 * 60 * 90).toISOString(),
      adminNote: 'Semoga lekas sembuh.',
    },
  ];
}

function readJson<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const initial = fallback();
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as T;
  } catch {
    const initial = fallback();
    try {
      localStorage.setItem(key, JSON.stringify(initial));
    } catch {
      // Abaikan jika storage penuh
    }
    return initial;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Gagal menyimpan ke localStorage:', err);
  }
}

export const storageService = {
  getUsers(): User[] {
    return readJson<User[]>(STORAGE_KEYS.USERS, () => INITIAL_USERS);
  },

  saveUsers(users: User[]): void {
    writeJson(STORAGE_KEYS.USERS, users);
  },

  getAttendance(): AttendanceRecord[] {
    return readJson<AttendanceRecord[]>(STORAGE_KEYS.ATTENDANCE, createInitialAttendance);
  },

  saveAttendance(records: AttendanceRecord[]): void {
    writeJson(STORAGE_KEYS.ATTENDANCE, records);
  },

  getLeaves(): LeaveRequest[] {
    return readJson<LeaveRequest[]>(STORAGE_KEYS.LEAVES, createInitialLeaves);
  },

  saveLeaves(leaves: LeaveRequest[]): void {
    writeJson(STORAGE_KEYS.LEAVES, leaves);
  },

  getOfficeSettings(): OfficeSettings {
    return readJson<OfficeSettings>(STORAGE_KEYS.SETTINGS, () => DEFAULT_OFFICE_SETTINGS);
  },

  saveOfficeSettings(settings: OfficeSettings): void {
    writeJson(STORAGE_KEYS.SETTINGS, settings);
  },

  getCurrentUser(): User | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (!raw) return null;
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  },

  setCurrentUser(user: User | null): void {
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      }
    } catch {
      // noop
    }
  },

  resetAllDemoData(): void {
    Object.values(STORAGE_KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // noop
      }
    });
  },
};
