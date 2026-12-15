import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { extractNameFromEmail, useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const { login, demoLogin, officeSettings } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('employee');
  const [manualRoleSelected, setManualRoleSelected] = useState(false);
  const [error, setError] = useState('');

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (error) setError('');
    if (!manualRoleSelected) {
      setRole(value.toLowerCase().includes('admin') ? 'admin' : 'employee');
    }
  };

  const handleRoleSelect = (nextRole: UserRole) => {
    setRole(nextRole);
    setManualRoleSelected(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = login(email, password, role);
    if (!result.ok) {
      setError(result.error || 'Gagal masuk.');
    }
  };

  const hasAtSymbol = email.includes('@') && email.trim().split('@')[0].length > 0;
  const previewName = hasAtSymbol ? extractNameFromEmail(email) : null;
  const isAutoDetectedAdmin = !manualRoleSelected && email.toLowerCase().includes('admin');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex flex-col justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:grid-cols-12">
        {/* Panel Kiri: Identitas Korporat & Highlight Fitur */}
        <div className="relative hidden flex-col justify-between bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 p-10 text-white lg:col-span-6 lg:flex">
          <div>
            <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white/10 px-3.5 py-2 backdrop-blur-sm">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-blue-700 shadow-sm">
                <Building2 className="h-5 w-5" />
              </div>
              <span className="text-lg font-extrabold tracking-tight">HadirKu</span>
            </div>

            <h1 className="mt-8 text-3xl font-extrabold leading-tight tracking-tight">
              Sistem Absensi Karyawan Modern Berbasis GPS &amp; Selfie
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-blue-100/90">
              Kelola kehadiran harian, validasi radius kantor secara real-time, pengajuan cuti/izin,
              serta rekap laporan bulanan HRD dalam satu platform terpadu.
            </p>

            <div className="mt-8 space-y-3.5">
              <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" />
                <div>
                  <p className="text-sm font-semibold">Validasi Geofencing Akurat</p>
                  <p className="text-xs text-blue-100/80">
                    Deteksi jarak otomatis dari koordinat {officeSettings.officeName} (radius maks{' '}
                    {officeSettings.maxRadiusMeters} m).
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm">
                <Camera className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" />
                <div>
                  <p className="text-sm font-semibold">Verifikasi Selfie Kamera Langsung</p>
                  <p className="text-xs text-blue-100/80">
                    Pengambilan foto langsung via kamera perangkat sebagai bukti kehadiran sah.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" />
                <div>
                  <p className="text-sm font-semibold">Monitoring HRD &amp; Export CSV</p>
                  <p className="text-xs text-blue-100/80">
                    Pantau kehadiran real-time, persetujuan izin/cuti, dan unduh rekap Excel.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-white/15 pt-4 text-xs text-blue-200/80">
            {officeSettings.officeName} • Jam Kerja {officeSettings.checkInTime} –{' '}
            {officeSettings.checkOutTime} WIB
          </div>
        </div>

        {/* Panel Kanan: Form Login Bebas + Demo Login */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6">
          {/* Mobile Brand Header */}
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">HadirKu</h1>
              <p className="text-xs text-slate-500">Sistem Absensi Karyawan Modern</p>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Masuk ke Akun Anda
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Masukkan alamat email dan kata sandi apa saja, lalu pilih role akun Anda.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {/* Input Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700">
                Alamat Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  placeholder="contoh: budi@kantor.com atau admin@kantor.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              {previewName && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-blue-700">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  Nama profil otomatis: <strong>{previewName}</strong>
                </p>
              )}
            </div>

            {/* Input Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
                Kata Sandi
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Masukkan kata sandi apa saja"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Pilihan Role (Radio Button + Deteksi Otomatis) */}
            <div>
              <div className="flex items-center justify-between">
                <span className="block text-xs font-semibold text-slate-700">Masuk sebagai</span>
                {isAutoDetectedAdmin ? (
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                    Deteksi otomatis: Admin
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400">
                    Email dengan kata &quot;admin&quot; terdeteksi otomatis
                  </span>
                )}
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <label
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 transition ${
                    role === 'employee'
                      ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-600/20'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="login-role"
                    value="employee"
                    checked={role === 'employee'}
                    onChange={() => handleRoleSelect('employee')}
                    className="h-4 w-4 accent-blue-700"
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-bold ${
                        role === 'employee' ? 'text-blue-900' : 'text-slate-800'
                      }`}
                    >
                      Karyawan
                    </p>
                    <p className="text-[10px] text-slate-500">Absensi &amp; Izin</p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 transition ${
                    role === 'admin'
                      ? 'border-slate-800 bg-slate-900 text-white ring-2 ring-slate-800/20'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="login-role"
                    value="admin"
                    checked={role === 'admin'}
                    onChange={() => handleRoleSelect('admin')}
                    className="h-4 w-4 accent-blue-500"
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-bold ${
                        role === 'admin' ? 'text-white' : 'text-slate-800'
                      }`}
                    >
                      Admin / HRD
                    </p>
                    <p
                      className={`text-[10px] ${
                        role === 'admin' ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      Monitoring &amp; Laporan
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 active:scale-[0.99]"
            >
              Masuk ke {role === 'admin' ? 'Panel Admin' : 'Portal Karyawan'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Pemisah */}
          <div className="relative my-6 flex items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 shrink-0 text-xs font-medium text-slate-400">
              atau pengujian cepat
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          {/* Tombol Demo Login Cepat di Bawah Form */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/90 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Akses Cepat (Demo Login)
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => demoLogin('employee')}
                className="group flex items-center justify-between rounded-xl border border-blue-200 bg-white px-3.5 py-2.5 text-left shadow-sm transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700 transition group-hover:bg-white/20 group-hover:text-white">
                    <UserCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">Demo Login Karyawan</p>
                    <p className="text-[10px] text-slate-500 group-hover:text-blue-100">
                      Budi Santoso
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-white" />
              </button>

              <button
                type="button"
                onClick={() => demoLogin('admin')}
                className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left shadow-sm transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition group-hover:bg-white/20 group-hover:text-white">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold leading-tight">Demo Login Admin</p>
                    <p className="text-[10px] text-slate-500 group-hover:text-slate-300">
                      Rina Maharani (HRD)
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
