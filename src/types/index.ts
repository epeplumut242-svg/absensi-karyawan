export type UserRole = 'employee' | 'admin';

export interface User {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  department: string;
  position: string;
  avatarColor: string;
}

export type GpsSimulationMode = 'real' | 'inside' | 'outside';

export interface GeoPoint {
  latitude: number;
  longitude: number;
  accuracy?: number;
  distanceMeters: number;
  isSimulated?: boolean;
  simulationMode?: GpsSimulationMode;
  addressLabel?: string;
}

export type AttendanceStatus = 'hadir' | 'terlambat' | 'izin' | 'sakit' | 'cuti';

export interface AttendanceRecord {
  id: string;
  userId: string;
  employeeName: string;
  employeeCode: string;
  department: string;
  date: string; // YYYY-MM-DD (local date)
  checkInTime: string | null; // HH:mm:ss
  checkOutTime: string | null; // HH:mm:ss
  checkInPhoto: string | null; // Data URL
  checkOutPhoto: string | null; // Data URL
  checkInLocation: GeoPoint | null;
  checkOutLocation: GeoPoint | null;
  status: AttendanceStatus;
  lateMinutes: number;
  notes?: string;
}

export type LeaveType = 'izin' | 'sakit' | 'cuti';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveRequest {
  id: string;
  userId: string;
  employeeName: string;
  employeeCode: string;
  department: string;
  type: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  attachmentName: string | null;
  attachmentDataUrl: string | null;
  status: LeaveStatus;
  createdAt: string; // ISO string
  reviewedBy?: string;
  reviewedAt?: string;
  adminNote?: string;
}

export interface OfficeSettings {
  officeName: string;
  address: string;
  latitude: number;
  longitude: number;
  maxRadiusMeters: number;
  checkInTime: string; // HH:mm
  checkOutTime: string; // HH:mm
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}
