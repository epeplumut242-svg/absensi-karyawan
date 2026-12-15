import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AttendanceRecord,
  GeoPoint,
  LeaveRequest,
  LeaveStatus,
  LeaveType,
  OfficeSettings,
  ToastMessage,
  User,
  UserRole,
} from '../types';
import { storageService } from '../services/storage';
import {
  calculateLateMinutes,
  getLocalDateString,
  getLocalTimeString,
  parseLocalDate,
} from '../utils/date';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AVATAR_PALETTE = ['#2563eb', '#0284c7', '#4f46e5', '#0d9488', '#7c3aed', '#1e40af'];

/**
 * Mengubah bagian sebelum '@' dari alamat email menjadi nama profil yang rapi.
 * Contoh: "budi@kantor.com" -> "Budi", "rizky.pratama@mail.com" -> "Rizky Pratama"
 */
export function extractNameFromEmail(email: string): string {
  const localPart = email.trim().split('@')[0] || 'Pengguna';
  const cleaned = localPart
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'Pengguna';

  return cleaned
    .split(' ')
    .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : ''))
    .join(' ');
}

interface AppContextValue {
  users: User[];
  employees: User[];
  currentUser: User | null;
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  officeSettings: OfficeSettings;
  toasts: ToastMessage[];
  login: (
    email: string,
    password: string,
    selectedRole?: UserRole
  ) => { ok: boolean; error?: string };
  demoLogin: (role: UserRole) => void;
  logout: () => void;
  checkIn: (params: {
    photoDataUrl: string;
    location: GeoPoint;
    notes?: string;
  }) => { ok: boolean; record?: AttendanceRecord; error?: string };
  checkOut: (params: {
    photoDataUrl: string;
    location: GeoPoint;
  }) => { ok: boolean; record?: AttendanceRecord; error?: string };
  submitLeaveRequest: (params: {
    type: LeaveType;
    startDate: string;
    endDate: string;
    reason: string;
    attachmentName: string | null;
    attachmentDataUrl: string | null;
  }) => LeaveRequest | null;
  reviewLeaveRequest: (
    id: string,
    status: Extract<LeaveStatus, 'approved' | 'rejected'>,
    adminNote?: string
  ) => void;
  updateOfficeSettings: (settings: OfficeSettings) => void;
  resetDemoData: () => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => storageService.getUsers());
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() =>
    storageService.getAttendance()
  );
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() =>
    storageService.getLeaves()
  );
  const [officeSettings, setOfficeSettings] = useState<OfficeSettings>(() =>
    storageService.getOfficeSettings()
  );
  const [currentUser, setCurrentUser] = useState<User | null>(() =>
    storageService.getCurrentUser()
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const employees = useMemo(() => users.filter((u) => u.role === 'employee'), [users]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  useEffect(() => {
    storageService.saveUsers(users);
  }, [users]);

  useEffect(() => {
    storageService.saveAttendance(attendanceRecords);
  }, [attendanceRecords]);

  useEffect(() => {
    storageService.saveLeaves(leaveRequests);
  }, [leaveRequests]);

  useEffect(() => {
    storageService.saveOfficeSettings(officeSettings);
  }, [officeSettings]);

  const login = useCallback(
    (email: string, password: string, selectedRole?: UserRole) => {
      const normalizedEmail = email.trim().toLowerCase();

      if (!EMAIL_REGEX.test(normalizedEmail)) {
        return {
          ok: false,
          error: 'Format alamat email tidak valid (contoh: budi@kantor.com).',
        };
      }

      if (!password.trim()) {
        return {
          ok: false,
          error: 'Kata sandi tidak boleh kosong.',
        };
      }

      const resolvedRole: UserRole =
        selectedRole || (normalizedEmail.includes('admin') ? 'admin' : 'employee');
      const derivedName = extractNameFromEmail(normalizedEmail);

      const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);
      let sessionUser: User;

      if (existing) {
        sessionUser = {
          ...existing,
          name: derivedName,
          role: resolvedRole,
          department:
            resolvedRole === 'admin'
              ? 'Human Resources'
              : existing.department === 'Human Resources'
                ? 'Operasional'
                : existing.department,
          position:
            resolvedRole === 'admin'
              ? 'Admin / HRD'
              : existing.position === 'HRD Manager' || existing.position === 'Admin / HRD'
                ? 'Karyawan'
                : existing.position,
        };
        setUsers((prev) => prev.map((u) => (u.id === existing.id ? sessionUser : u)));
      } else {
        const employeeCount = users.filter((u) => u.role === 'employee').length;
        const adminCount = users.filter((u) => u.role === 'admin').length;
        const codeNumber = String(
          (resolvedRole === 'admin' ? adminCount : employeeCount) + 1
        ).padStart(3, '0');
        const avatarColor = AVATAR_PALETTE[users.length % AVATAR_PALETTE.length];

        sessionUser = {
          id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          employeeCode: resolvedRole === 'admin' ? `HRD-${codeNumber}` : `EMP-${codeNumber}`,
          name: derivedName,
          email: normalizedEmail,
          password: password,
          role: resolvedRole,
          department: resolvedRole === 'admin' ? 'Human Resources' : 'General',
          position: resolvedRole === 'admin' ? 'Admin / HRD' : 'Karyawan',
          avatarColor,
        };
        setUsers((prev) => [...prev, sessionUser]);
      }

      setCurrentUser(sessionUser);
      storageService.setCurrentUser(sessionUser);

      addToast({
        type: 'success',
        title: `Selamat datang, ${sessionUser.name}`,
        message:
          sessionUser.role === 'admin'
            ? 'Masuk ke Panel Admin / HRD'
            : 'Masuk ke Portal Karyawan',
      });

      return { ok: true };
    },
    [users, addToast]
  );

  const demoLogin = useCallback(
    (role: UserRole) => {
      const target =
        role === 'admin'
          ? users.find((u) => u.id === 'admin-1') || users.find((u) => u.role === 'admin')
          : users.find((u) => u.id === 'emp-1') || users.find((u) => u.role === 'employee');

      if (!target) return;

      const demoUser: User = { ...target, role };
      setCurrentUser(demoUser);
      storageService.setCurrentUser(demoUser);

      addToast({
        type: 'info',
        title: `Demo Login: ${demoUser.name}`,
        message: role === 'admin' ? 'Role Admin / HRD aktif' : 'Role Karyawan aktif',
      });
    },
    [users, addToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    storageService.setCurrentUser(null);
    addToast({
      type: 'info',
      title: 'Berhasil keluar',
      message: 'Sesi Anda telah diakhiri dengan aman.',
    });
  }, [addToast]);

  const checkIn = useCallback(
    ({
      photoDataUrl,
      location,
      notes,
    }: {
      photoDataUrl: string;
      location: GeoPoint;
      notes?: string;
    }) => {
      if (!currentUser) return { ok: false, error: 'Pengguna belum login.' };

      const today = getLocalDateString();
      const existing = attendanceRecords.find(
        (r) => r.userId === currentUser.id && r.date === today && r.checkInTime
      );
      if (existing) {
        return { ok: false, error: 'Anda sudah melakukan Check-in hari ini.' };
      }

      if (location.distanceMeters > officeSettings.maxRadiusMeters) {
        return {
          ok: false,
          error: `Lokasi Anda berada ${location.distanceMeters} m dari kantor (maksimal ${officeSettings.maxRadiusMeters} m).`,
        };
      }

      const nowTime = getLocalTimeString();
      const lateMinutes = calculateLateMinutes(nowTime, officeSettings.checkInTime);
      const status = lateMinutes > 0 ? 'terlambat' : 'hadir';

      const newRecord: AttendanceRecord = {
        id: `att-${Date.now()}`,
        userId: currentUser.id,
        employeeName: currentUser.name,
        employeeCode: currentUser.employeeCode,
        department: currentUser.department,
        date: today,
        checkInTime: nowTime,
        checkOutTime: null,
        checkInPhoto: photoDataUrl,
        checkOutPhoto: null,
        checkInLocation: location,
        checkOutLocation: null,
        status,
        lateMinutes,
        notes: notes?.trim() || undefined,
      };

      setAttendanceRecords((prev) => {
        const filtered = prev.filter(
          (r) => !(r.userId === currentUser.id && r.date === today)
        );
        return [newRecord, ...filtered];
      });

      addToast({
        type: status === 'terlambat' ? 'warning' : 'success',
        title: status === 'terlambat' ? 'Check-in Tercatat (Terlambat)' : 'Check-in Berhasil!',
        message:
          status === 'terlambat'
            ? `Pukul ${nowTime} • Terlambat ${lateMinutes} menit dari standar ${officeSettings.checkInTime}.`
            : `Pukul ${nowTime} • Tepat waktu (${location.distanceMeters} m dari kantor).`,
      });

      return { ok: true, record: newRecord };
    },
    [currentUser, attendanceRecords, officeSettings, addToast]
  );

  const checkOut = useCallback(
    ({ photoDataUrl, location }: { photoDataUrl: string; location: GeoPoint }) => {
      if (!currentUser) return { ok: false, error: 'Pengguna belum login.' };

      const today = getLocalDateString();
      const existing = attendanceRecords.find(
        (r) => r.userId === currentUser.id && r.date === today && r.checkInTime
      );
      if (!existing) {
        return { ok: false, error: 'Anda belum melakukan Check-in hari ini.' };
      }
      if (existing.checkOutTime) {
        return { ok: false, error: 'Anda sudah melakukan Check-out hari ini.' };
      }
      if (location.distanceMeters > officeSettings.maxRadiusMeters) {
        return {
          ok: false,
          error: `Lokasi Anda berada ${location.distanceMeters} m dari kantor (maksimal ${officeSettings.maxRadiusMeters} m).`,
        };
      }

      const nowTime = getLocalTimeString();
      const updatedRecord: AttendanceRecord = {
        ...existing,
        checkOutTime: nowTime,
        checkOutPhoto: photoDataUrl,
        checkOutLocation: location,
      };

      setAttendanceRecords((prev) =>
        prev.map((r) => (r.id === existing.id ? updatedRecord : r))
      );

      addToast({
        type: 'success',
        title: 'Check-out Berhasil!',
        message: `Jam pulang tercatat pukul ${nowTime}. Hati-hati di jalan!`,
      });

      return { ok: true, record: updatedRecord };
    },
    [currentUser, attendanceRecords, officeSettings, addToast]
  );

  const submitLeaveRequest = useCallback(
    (params: {
      type: LeaveType;
      startDate: string;
      endDate: string;
      reason: string;
      attachmentName: string | null;
      attachmentDataUrl: string | null;
    }) => {
      if (!currentUser) return null;

      const newLeave: LeaveRequest = {
        id: `lv-${Date.now()}`,
        userId: currentUser.id,
        employeeName: currentUser.name,
        employeeCode: currentUser.employeeCode,
        department: currentUser.department,
        type: params.type,
        startDate: params.startDate,
        endDate: params.endDate,
        reason: params.reason.trim(),
        attachmentName: params.attachmentName,
        attachmentDataUrl: params.attachmentDataUrl,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      setLeaveRequests((prev) => [newLeave, ...prev]);
      addToast({
        type: 'success',
        title: 'Pengajuan Terkirim',
        message: `Pengajuan ${params.type.toUpperCase()} sedang menunggu persetujuan HRD.`,
      });
      return newLeave;
    },
    [currentUser, addToast]
  );

  const reviewLeaveRequest = useCallback(
    (
      id: string,
      status: Extract<LeaveStatus, 'approved' | 'rejected'>,
      adminNote?: string
    ) => {
      const target = leaveRequests.find((l) => l.id === id);
      if (!target) return;

      const reviewerName = currentUser?.name || 'HRD Admin';
      setLeaveRequests((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status,
                reviewedBy: reviewerName,
                reviewedAt: new Date().toISOString(),
                adminNote: adminNote?.trim() || undefined,
              }
            : item
        )
      );

      if (status === 'approved') {
        const start = parseLocalDate(target.startDate);
        const end = parseLocalDate(target.endDate);
        const datesToSync: string[] = [];
        const cursor = new Date(start);
        let guard = 0;
        while (cursor <= end && guard < 31) {
          datesToSync.push(getLocalDateString(cursor));
          cursor.setDate(cursor.getDate() + 1);
          guard++;
        }

        setAttendanceRecords((prev) => {
          const updated = [...prev];
          for (const dateStr of datesToSync) {
            const exists = updated.some(
              (r) => r.userId === target.userId && r.date === dateStr
            );
            if (!exists) {
              updated.unshift({
                id: `att-leave-${target.id}-${dateStr}`,
                userId: target.userId,
                employeeName: target.employeeName,
                employeeCode: target.employeeCode,
                department: target.department,
                date: dateStr,
                checkInTime: null,
                checkOutTime: null,
                checkInPhoto: null,
                checkOutPhoto: null,
                checkInLocation: null,
                checkOutLocation: null,
                status: target.type,
                lateMinutes: 0,
                notes: `${target.type.toUpperCase()} disetujui HRD: ${target.reason}`,
              });
            }
          }
          return updated;
        });
      }

      addToast({
        type: status === 'approved' ? 'success' : 'warning',
        title:
          status === 'approved'
            ? `Pengajuan ${target.employeeName} Disetujui`
            : `Pengajuan ${target.employeeName} Ditolak`,
        message:
          status === 'approved'
            ? 'Status kehadiran karyawan telah otomatis diperbarui.'
            : 'Karyawan akan melihat status penolakan di portalnya.',
      });
    },
    [leaveRequests, currentUser, addToast]
  );

  const updateOfficeSettings = useCallback(
    (settings: OfficeSettings) => {
      setOfficeSettings(settings);
      addToast({
        type: 'success',
        title: 'Pengaturan Kantor Disimpan',
        message: `Radius ${settings.maxRadiusMeters} m • Jam masuk ${settings.checkInTime} WIB.`,
      });
    },
    [addToast]
  );

  const resetDemoData = useCallback(() => {
    const activeSession = currentUser;
    storageService.resetAllDemoData();
    const freshUsers = storageService.getUsers();
    setUsers(freshUsers);
    setAttendanceRecords(storageService.getAttendance());
    setLeaveRequests(storageService.getLeaves());
    setOfficeSettings(storageService.getOfficeSettings());
    if (activeSession) {
      storageService.setCurrentUser(activeSession);
    }
    addToast({
      type: 'info',
      title: 'Data Demo Direset',
      message: 'Seluruh data absensi & pengajuan kembali ke kondisi awal.',
    });
  }, [addToast, currentUser]);

  const value = useMemo<AppContextValue>(
    () => ({
      users,
      employees,
      currentUser,
      attendanceRecords,
      leaveRequests,
      officeSettings,
      toasts,
      login,
      demoLogin,
      logout,
      checkIn,
      checkOut,
      submitLeaveRequest,
      reviewLeaveRequest,
      updateOfficeSettings,
      resetDemoData,
      addToast,
      dismissToast,
    }),
    [
      users,
      employees,
      currentUser,
      attendanceRecords,
      leaveRequests,
      officeSettings,
      toasts,
      login,
      demoLogin,
      logout,
      checkIn,
      checkOut,
      submitLeaveRequest,
      reviewLeaveRequest,
      updateOfficeSettings,
      resetDemoData,
      addToast,
      dismissToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp harus digunakan di dalam AppProvider');
  }
  return ctx;
}
