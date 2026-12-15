import React, { useState } from 'react';
import {
  Building2,
  Clock,
  LocateFixed,
  MapPin,
  RotateCcw,
  Save,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEFAULT_OFFICE_SETTINGS } from '../../services/storage';
import { OfficeSettings } from '../../types';

export const AdminSettingsView: React.FC = () => {
  const { officeSettings, updateOfficeSettings, resetDemoData, addToast } = useApp();
  const [form, setForm] = useState<OfficeSettings>(officeSettings);
  const [locating, setLocating] = useState(false);

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) {
      addToast({
        type: 'error',
        title: 'Geolocation tidak didukung',
        message: 'Browser Anda tidak mendukung pengambilan lokasi GPS.',
      });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((prev) => ({
          ...prev,
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        }));
        setLocating(false);
        addToast({
          type: 'info',
          title: 'Koordinat Diperbarui',
          message: 'Klik "Simpan Pengaturan" untuk menerapkan titik lokasi baru.',
        });
      },
      () => {
        setLocating(false);
        addToast({
          type: 'warning',
          title: 'Gagal Mengambil Lokasi',
          message: 'Pastikan izin lokasi browser aktif, atau isi koordinat secara manual.',
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePresetMonas = () => {
    setForm((prev) => ({
      ...prev,
      address: DEFAULT_OFFICE_SETTINGS.address,
      latitude: DEFAULT_OFFICE_SETTINGS.latitude,
      longitude: DEFAULT_OFFICE_SETTINGS.longitude,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateOfficeSettings({
      ...form,
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      maxRadiusMeters: Math.max(20, Number(form.maxRadiusMeters) || 100),
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          Pengaturan Kantor &amp; Geofencing
        </h1>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
          Atur titik koordinat kantor, radius absensi maksimal, dan jam kerja standar karyawan.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {/* Identitas & Lokasi Kantor */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Building2 className="h-4 w-4 text-blue-700" />
              Identitas &amp; Koordinat Kantor
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Nama Kantor</label>
                <input
                  type="text"
                  required
                  value={form.officeName}
                  onChange={(e) => setForm({ ...form, officeName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Alamat Kantor</label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Latitude</label>
                  <input
                    type="number"
                    step="0.000001"
                    required
                    value={form.latitude}
                    onChange={(e) => setForm({ ...form, latitude: parseFloat(e.target.value) || 0 })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Longitude</label>
                  <input
                    type="number"
                    step="0.000001"
                    required
                    value={form.longitude}
                    onChange={(e) =>
                      setForm({ ...form, longitude: parseFloat(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleUseCurrentGps}
                  disabled={locating}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  <LocateFixed className="h-3.5 w-3.5" />
                  {locating ? 'Mengambil GPS...' : 'Gunakan Lokasi GPS Saya'}
                </button>
                <button
                  type="button"
                  onClick={handlePresetMonas}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                  Preset Monas, Jakarta
                </button>
              </div>
            </div>
          </section>

          {/* Radius & Jam Kerja */}
          <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Clock className="h-4 w-4 text-blue-700" />
              Radius Absensi &amp; Jam Kerja Standar
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Batas Radius Maksimal (Meter)
                  </label>
                  <span className="rounded-lg bg-blue-50 px-2.5 py-0.5 font-mono text-xs font-bold text-blue-700">
                    {form.maxRadiusMeters} meter
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    type="range"
                    min={25}
                    max={500}
                    step={5}
                    value={Math.min(form.maxRadiusMeters, 500)}
                    onChange={(e) =>
                      setForm({ ...form, maxRadiusMeters: Number(e.target.value) })
                    }
                    className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-slate-200 accent-blue-700"
                  />
                  <input
                    type="number"
                    min={20}
                    max={5000}
                    required
                    value={form.maxRadiusMeters}
                    onChange={(e) =>
                      setForm({ ...form, maxRadiusMeters: Number(e.target.value) || 100 })
                    }
                    className="w-24 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-bold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Jam Masuk Standar (Batas Tepat Waktu)
                  </label>
                  <input
                    type="time"
                    required
                    value={form.checkInTime}
                    onChange={(e) => setForm({ ...form, checkInTime: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">
                    Check-in lewat jam ini otomatis tercatat sebagai "Terlambat".
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Jam Pulang Standar
                  </label>
                  <input
                    type="time"
                    required
                    value={form.checkOutTime}
                    onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-800 active:scale-[0.98]"
              >
                <Save className="h-4 w-4" />
                Simpan Pengaturan Kantor
              </button>
            </div>
          </section>
        </div>

        {/* Sidebar Info & Reset Demo */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-3xl border border-blue-100 bg-blue-50/70 p-5">
            <h3 className="text-sm font-bold text-blue-950">Ringkasan Aturan Aktif</h3>
            <ul className="mt-3 space-y-2 text-xs text-blue-900/80">
              <li>
                • Titik pusat:{' '}
                <strong className="font-mono">
                  {form.latitude}, {form.longitude}
                </strong>
              </li>
              <li>
                • Toleransi radius GPS: <strong>{form.maxRadiusMeters} meter</strong>
              </li>
              <li>
                • Jadwal kerja:{' '}
                <strong>
                  {form.checkInTime} – {form.checkOutTime} WIB
                </strong>
              </li>
              <li>• Perubahan langsung berlaku pada portal karyawan secara real-time.</li>
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
            <h3 className="text-sm font-bold text-slate-900">Mode Pengujian (LocalStorage)</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Semua data absensi, izin/cuti, dan pengaturan tersimpan rapi di LocalStorage browser.
              Gunakan tombol di bawah jika ingin mengembalikan data demo ke kondisi awal.
            </p>
            <button
              type="button"
              onClick={resetDemoData}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Semua Data Demo
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
