import React from 'react';
import { CheckCircle2, ExternalLink, MapPin, ShieldAlert } from 'lucide-react';
import { AttendanceRecord, OfficeSettings } from '../../types';
import { formatDateLongID, formatLateDuration } from '../../utils/date';
import { formatDistance, getGoogleMapsUrl } from '../../utils/geo';
import { Modal } from '../common/Modal';
import { AttendanceStatusBadge } from '../common/StatusBadge';

interface LocationPreviewModalProps {
  record: AttendanceRecord | null;
  office: OfficeSettings;
  onClose: () => void;
}

export const LocationPreviewModal: React.FC<LocationPreviewModalProps> = ({
  record,
  office,
  onClose,
}) => {
  if (!record) return null;

  const loc = record.checkInLocation;
  const withinRadius = loc ? loc.distanceMeters <= office.maxRadiusMeters : false;

  // Hitung posisi relatif titik karyawan di radar visual SVG (radius lingkaran = 75px = maxRadiusMeters)
  const ratio = loc ? Math.min(loc.distanceMeters / Math.max(office.maxRadiusMeters, 1), 1.35) : 0;
  const angleRad = loc ? ((loc.latitude * 10000 + loc.longitude * 10000) % 360) * (Math.PI / 180) : 0;
  const dotX = 120 + Math.cos(angleRad) * (ratio * 72);
  const dotY = 100 + Math.sin(angleRad) * (ratio * 72);

  return (
    <Modal
      open={record !== null}
      onClose={onClose}
      title={`Bukti Kehadiran — ${record.employeeName}`}
      subtitle={`${record.employeeCode} • ${record.department} • ${formatDateLongID(record.date)}`}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Ringkasan Status & Waktu */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-4 text-xs">
            <div>
              <p className="text-[10px] font-semibold uppercase text-slate-400">Jam Masuk</p>
              <p className="font-mono text-sm font-bold text-slate-900">
                {record.checkInTime || '--:--:--'}
              </p>
            </div>
            <div className="h-7 w-px bg-slate-200" />
            <div>
              <p className="text-[10px] font-semibold uppercase text-slate-400">Jam Pulang</p>
              <p className="font-mono text-sm font-bold text-slate-900">
                {record.checkOutTime || '--:--:--'}
              </p>
            </div>
            {record.lateMinutes > 0 && (
              <>
                <div className="h-7 w-px bg-slate-200" />
                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400">Keterangan</p>
                  <p className="text-xs font-semibold text-amber-700">
                    {formatLateDuration(record.lateMinutes)}
                  </p>
                </div>
              </>
            )}
          </div>
          <AttendanceStatusBadge status={record.status} size="md" />
        </div>

        {/* Foto Selfie Check-in & Check-out */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            <div className="border-b border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700">
              Foto Selfie Check-in
            </div>
            {record.checkInPhoto ? (
              <img
                src={record.checkInPhoto}
                alt={`Selfie masuk ${record.employeeName}`}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center text-xs text-slate-400">
                Tidak ada foto selfie masuk
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            <div className="border-b border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700">
              Foto Selfie Check-out
            </div>
            {record.checkOutPhoto ? (
              <img
                src={record.checkOutPhoto}
                alt={`Selfie pulang ${record.employeeName}`}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center text-xs text-slate-400">
                Belum melakukan Check-out
              </div>
            )}
          </div>
        </div>

        {/* Visualisasi Titik Lokasi GPS & Geofencing */}
        {loc ? (
          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-12">
            {/* Radar Geofencing */}
            <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-900 p-2 sm:col-span-5">
              <svg viewBox="0 0 240 200" className="h-44 w-full">
                {/* Grid */}
                <line x1="120" y1="10" x2="120" y2="190" stroke="#1e293b" strokeWidth="1" />
                <line x1="10" y1="100" x2="230" y2="100" stroke="#1e293b" strokeWidth="1" />
                {/* Batas Radius Kantor */}
                <circle
                  cx="120"
                  cy="100"
                  r="72"
                  fill="rgba(37, 99, 235, 0.16)"
                  stroke="#3b82f6"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
                <circle cx="120" cy="100" r="36" fill="none" stroke="#1e3a8a" strokeWidth="1" />
                {/* Garis jarak */}
                <line
                  x1="120"
                  y1="100"
                  x2={dotX}
                  y2={dotY}
                  stroke={withinRadius ? '#34d399' : '#f87171'}
                  strokeWidth="1.5"
                  strokeDasharray="3 2"
                />
                {/* Titik Kantor */}
                <circle cx="120" cy="100" r="5" fill="#60a5fa" />
                <text x="120" y="118" textAnchor="middle" fill="#cbd5e1" fontSize="9">
                  Kantor (0 m)
                </text>
                {/* Titik Karyawan */}
                <circle
                  cx={dotX}
                  cy={dotY}
                  r="6"
                  fill={withinRadius ? '#10b981' : '#ef4444'}
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <text x="120" y="190" textAnchor="middle" fill="#94a3b8" fontSize="9">
                  Batas Radius: {office.maxRadiusMeters} m
                </text>
              </svg>
            </div>

            {/* Detail Koordinat */}
            <div className="flex flex-col justify-between space-y-3 sm:col-span-7">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                  <MapPin className="h-4 w-4 text-blue-600" />
                  Detail Titik Lokasi Absen
                </div>
                <div
                  className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    withinRadius
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {withinRadius ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <ShieldAlert className="h-3.5 w-3.5" />
                  )}
                  {withinRadius ? 'Valid di dalam radius kantor' : 'Di luar radius kantor'}
                </div>

                <dl className="mt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Jarak dari Kantor</dt>
                    <dd className="font-bold text-slate-900">
                      {formatDistance(loc.distanceMeters)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Koordinat Karyawan</dt>
                    <dd className="font-mono text-[11px] text-slate-800">
                      {loc.latitude}, {loc.longitude}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Koordinat Kantor</dt>
                    <dd className="font-mono text-[11px] text-slate-600">
                      {office.latitude}, {office.longitude}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Sumber GPS</dt>
                    <dd className="text-slate-700">
                      {loc.isSimulated ? 'Mode Simulasi Testing' : 'GPS Perangkat Asli'}
                    </dd>
                  </div>
                </dl>
              </div>

              <a
                href={getGoogleMapsUrl(loc.latitude, loc.longitude)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-800"
              >
                Lihat Titik di Google Maps
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
            Data lokasi GPS tidak tersedia (karyawan berstatus {record.status.toUpperCase()}).
          </div>
        )}

        {record.notes && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
            <span className="font-semibold text-slate-900">Catatan:</span> {record.notes}
          </div>
        )}
      </div>
    </Modal>
  );
};
