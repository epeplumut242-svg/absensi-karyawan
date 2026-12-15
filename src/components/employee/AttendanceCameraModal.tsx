import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  LocateFixed,
  MapPin,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { useApp } from '../../context/AppContext';
import { GeoPoint, GpsSimulationMode } from '../../types';
import { calculateDistanceMeters, createSimulatedPoint, formatDistance } from '../../utils/geo';
import { calculateLateMinutes, formatLateDuration, getLocalDateString, getLocalTimeString } from '../../utils/date';
import { generateMockSelfieDataUrl } from '../../utils/avatar';

interface AttendanceCameraModalProps {
  open: boolean;
  mode: 'check-in' | 'check-out';
  onClose: () => void;
}

export const AttendanceCameraModal: React.FC<AttendanceCameraModalProps> = ({
  open,
  mode,
  onClose,
}) => {
  const { currentUser, officeSettings, checkIn, checkOut } = useApp();

  const [simMode, setSimMode] = useState<GpsSimulationMode>('real');
  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [nowTime, setNowTime] = useState(getLocalTimeString());
  const [submitError, setSubmitError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const fetchRealGps = useCallback(() => {
    setGpsLoading(true);
    setGpsError(null);

    if (!navigator.geolocation) {
      setGpsLoading(false);
      setGpsError(
        'Browser Anda tidak mendukung Geolocation API. Gunakan toggle "Simulasi Dalam Radius" untuk pengujian.'
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        const dist = calculateDistanceMeters(
          lat,
          lng,
          officeSettings.latitude,
          officeSettings.longitude
        );
        setLocation({
          latitude: lat,
          longitude: lng,
          accuracy: Math.round(pos.coords.accuracy || 15),
          distanceMeters: dist,
          isSimulated: false,
          simulationMode: 'real',
          addressLabel: 'Koordinat GPS Perangkat',
        });
        setGpsLoading(false);
      },
      (err) => {
        setGpsLoading(false);
        const msg =
          err.code === 1
            ? 'Izin lokasi GPS ditolak browser.'
            : err.code === 2
              ? 'Sinyal lokasi GPS tidak tersedia.'
              : 'Waktu pencarian GPS habis.';
        setGpsError(`${msg} Gunakan toggle simulasi di atas untuk melanjutkan testing.`);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  }, [officeSettings.latitude, officeSettings.longitude]);

  const handleSelectSimMode = useCallback(
    (nextMode: GpsSimulationMode) => {
      setSimMode(nextMode);
      setSubmitError(null);
      setGpsError(null);
      if (nextMode === 'real') {
        setLocation(null);
        fetchRealGps();
      } else {
        setGpsLoading(false);
        setLocation(createSimulatedPoint(officeSettings, nextMode));
      }
    },
    [fetchRealGps, officeSettings]
  );

  // Timer jam live saat modal terbuka
  useEffect(() => {
    if (!open) return;
    const timer = setInterval(() => setNowTime(getLocalTimeString()), 1000);
    return () => clearInterval(timer);
  }, [open]);

  // Reset state saat modal dibuka/ditutup
  useEffect(() => {
    if (open) {
      setPhotoDataUrl(null);
      setCameraError(null);
      setNotes('');
      setSubmitError(null);
      setSimMode('real');
      setLocation(null);
      fetchRealGps();
    } else {
      stopCamera();
    }
  }, [open, fetchRealGps, stopCamera]);

  // Bersihkan kamera saat unmount
  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const startCamera = async () => {
    setCameraError(null);
    setPhotoDataUrl(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Kamera WebRTC tidak didukung di browser ini. Gunakan tombol "Upload / Kamera HP" atau "Simulasi Selfie".'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError(
        'Akses kamera tidak tersedia atau ditolak. Anda tetap bisa memakai "Upload / Kamera HP" atau "Simulasi Selfie".'
      );
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    const width = video.videoWidth || 480;
    const height = video.videoHeight || 360;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Mirror agar sesuai preview selfie
    ctx.save();
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, width, height);
    ctx.restore();

    // Watermark waktu & nama
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(12, height - 48, width - 24, 36);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Inter, sans-serif';
    ctx.fillText(
      `${currentUser?.name || 'Karyawan'} • ${getLocalDateString()} ${getLocalTimeString()}`,
      24,
      height - 25
    );

    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    setPhotoDataUrl(dataUrl);
    stopCamera();
  };

  const handleFileCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        stopCamera();
        setCameraError(null);
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSimulatedSelfie = () => {
    stopCamera();
    setCameraError(null);
    const label = `${getLocalDateString()} ${nowTime.slice(0, 5)}`;
    setPhotoDataUrl(
      generateMockSelfieDataUrl(
        currentUser?.name || 'Karyawan',
        label,
        currentUser?.avatarColor || '#2563eb'
      )
    );
  };

  const isWithinRadius =
    location !== null && location.distanceMeters <= officeSettings.maxRadiusMeters;
  const lateMinutes =
    mode === 'check-in' ? calculateLateMinutes(nowTime, officeSettings.checkInTime) : 0;

  const handleConfirm = () => {
    setSubmitError(null);
    if (!location) {
      setSubmitError('Titik koordinat GPS belum didapatkan.');
      return;
    }
    if (!isWithinRadius) {
      setSubmitError(
        `Absensi ditolak! Jarak Anda ${formatDistance(location.distanceMeters)} melebihi batas radius kantor (${officeSettings.maxRadiusMeters} m).`
      );
      return;
    }
    if (!photoDataUrl) {
      setSubmitError('Harap ambil foto selfie terlebih dahulu sebagai bukti kehadiran.');
      return;
    }

    const res =
      mode === 'check-in'
        ? checkIn({ photoDataUrl, location, notes })
        : checkOut({ photoDataUrl, location });

    if (!res.ok) {
      setSubmitError(res.error || 'Gagal menyimpan absensi.');
      return;
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'check-in' ? 'Check-in Kehadiran' : 'Check-out Kepulangan'}
      subtitle={`${officeSettings.officeName} • Maks radius ${officeSettings.maxRadiusMeters} m`}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        {/* Banner Waktu & Status Otomatis */}
        <div
          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${
            mode === 'check-in' && lateMinutes > 0
              ? 'border-amber-200 bg-amber-50 text-amber-900'
              : 'border-blue-100 bg-blue-50/70 text-blue-900'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 shrink-0" />
            <div>
              <p className="text-xs font-semibold">
                Waktu Sekarang: <span className="font-mono text-sm">{nowTime} WIB</span>
              </p>
              <p className="text-[11px] opacity-80">
                {mode === 'check-in'
                  ? `Batas jam masuk standar: ${officeSettings.checkInTime} WIB`
                  : `Jam pulang standar: ${officeSettings.checkOutTime} WIB`}
              </p>
            </div>
          </div>
          {mode === 'check-in' && (
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                lateMinutes > 0
                  ? 'bg-amber-200/80 text-amber-900'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {lateMinutes > 0 ? formatLateDuration(lateMinutes) : 'Tepat Waktu'}
            </span>
          )}
        </div>

        {/* Bagian 1: GPS & Toggle Simulasi */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <MapPin className="h-4 w-4 text-blue-600" />
              1. Verifikasi Lokasi GPS
            </div>
            <span className="text-[11px] font-medium text-slate-500">Mode Pengujian:</span>
          </div>

          {/* Toggle Simulasi GPS */}
          <div className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-200/70 p-1">
            <button
              type="button"
              onClick={() => handleSelectSimMode('real')}
              className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                simMode === 'real'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              GPS Asli
            </button>
            <button
              type="button"
              onClick={() => handleSelectSimMode('inside')}
              className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                simMode === 'inside'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Dalam Radius
            </button>
            <button
              type="button"
              onClick={() => handleSelectSimMode('outside')}
              className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                simMode === 'outside'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Luar Radius
            </button>
          </div>

          {/* Status Lokasi */}
          <div className="mt-3">
            {gpsLoading ? (
              <div className="flex items-center gap-2 rounded-xl bg-white p-3 text-xs text-slate-600">
                <RefreshCw className="h-4 w-4 animate-spin text-blue-600" />
                Mencari titik koordinat GPS Anda...
              </div>
            ) : gpsError ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="flex-1">
                    <p className="font-semibold">GPS Perangkat Tidak Dapat Diakses</p>
                    <p className="mt-0.5 leading-relaxed">{gpsError}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectSimMode('inside')}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                      >
                        Pakai Simulasi Dalam Radius
                      </button>
                      <button
                        type="button"
                        onClick={fetchRealGps}
                        className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                      >
                        Coba Lagi
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : location ? (
              <div
                className={`rounded-xl border p-3 ${
                  isWithinRadius
                    ? 'border-emerald-200 bg-emerald-50/70'
                    : 'border-rose-200 bg-rose-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    {isWithinRadius ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    ) : (
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    )}
                    <div>
                      <p
                        className={`text-xs font-bold ${
                          isWithinRadius ? 'text-emerald-800' : 'text-rose-800'
                        }`}
                      >
                        {isWithinRadius
                          ? 'Lokasi Valid — Dalam Radius Kantor'
                          : 'Di Luar Radius Kantor — Absensi Ditolak'}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-600">
                        Jarak ke kantor:{' '}
                        <strong className="text-slate-900">
                          {formatDistance(location.distanceMeters)}
                        </strong>{' '}
                        (Maks {officeSettings.maxRadiusMeters} m)
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                        Lat: {location.latitude}, Lng: {location.longitude}
                        {location.isSimulated ? ' • Mode Simulasi' : ''}
                      </p>
                    </div>
                  </div>
                  {simMode === 'real' && (
                    <button
                      type="button"
                      onClick={fetchRealGps}
                      title="Perbarui GPS"
                      className="rounded-lg bg-white p-1.5 text-slate-600 shadow-sm hover:text-blue-700"
                    >
                      <LocateFixed className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Bagian 2: Foto Selfie */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <Camera className="h-4 w-4 text-blue-600" />
              2. Foto Selfie Bukti Kehadiran
            </div>
            {photoDataUrl && (
              <button
                type="button"
                onClick={() => {
                  setPhotoDataUrl(null);
                  setCameraError(null);
                }}
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Ulangi Foto
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="user"
            onChange={handleFileCapture}
            className="hidden"
          />

          <div className="mt-2.5 overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
            {photoDataUrl ? (
              <div className="relative aspect-[4/3] w-full bg-slate-900">
                <img
                  src={photoDataUrl}
                  alt="Preview selfie absensi"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Foto Siap
                </span>
              </div>
            ) : cameraActive ? (
              <div className="relative aspect-[4/3] w-full bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full -scale-x-100 object-cover"
                />
                <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={captureFromCamera}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-slate-900 shadow-lg transition hover:bg-blue-50 active:scale-95"
                  >
                    <Camera className="h-4 w-4 text-blue-700" />
                    Jepret Selfie
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="rounded-full bg-slate-900/75 px-3.5 py-2.5 text-xs font-semibold text-white backdrop-blur-sm hover:bg-slate-800"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center px-4 py-8 text-center text-slate-300">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-800 text-blue-400">
                  <Camera className="h-6 w-6" />
                </div>
                <p className="mt-2.5 text-xs font-medium text-white">
                  Ambil foto wajah Anda secara langsung
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Mendukung kamera live WebRTC maupun kamera bawaan ponsel
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={startCamera}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Buka Kamera Live
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-600"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Kamera HP / Galeri
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulatedSelfie}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-3 py-2 text-xs font-semibold text-sky-300 transition hover:bg-slate-700"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Simulasi Selfie
                  </button>
                </div>
              </div>
            )}
          </div>

          {cameraError && (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
              {cameraError}
            </p>
          )}
        </div>

        {/* Catatan opsional untuk Check-in */}
        {mode === 'check-in' && (
          <div>
            <label htmlFor="att-notes" className="block text-xs font-semibold text-slate-700">
              Catatan Kehadiran <span className="font-normal text-slate-400">(opsional)</span>
            </label>
            <input
              id="att-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Bekerja di lantai 3 / Meeting klien pagi"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        )}

        {submitError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Tombol Aksi */}
        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!isWithinRadius || !photoDataUrl}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-sm transition ${
              !isWithinRadius || !photoDataUrl
                ? 'cursor-not-allowed bg-slate-300 text-slate-500 shadow-none'
                : mode === 'check-in'
                  ? 'bg-blue-700 hover:bg-blue-800 active:scale-[0.98]'
                  : 'bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {mode === 'check-in' ? 'Konfirmasi Check-in' : 'Konfirmasi Check-out'}
          </button>
        </div>
      </div>
    </Modal>
  );
};
