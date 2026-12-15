import React, { useMemo, useState } from 'react';
import { Calendar, Camera, ExternalLink, MapPin } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AttendanceRecord } from '../../types';
import {
  formatDateLongID,
  formatDateShortID,
  formatLateDuration,
  formatMonthYearID,
  getCurrentYearMonth,
} from '../../utils/date';
import { formatDistance, getGoogleMapsUrl } from '../../utils/geo';
import { AttendanceStatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';

export const AttendanceHistoryView: React.FC = () => {
  const { currentUser, attendanceRecords } = useApp();
  const [selectedMonth, setSelectedMonth] = useState(getCurrentYearMonth());
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);

  const records = useMemo(() => {
    return attendanceRecords
      .filter((r) => r.userId === currentUser?.id && r.date.startsWith(selectedMonth))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [attendanceRecords, currentUser?.id, selectedMonth]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
        <div>
          <h1 className="text-base font-bold text-slate-900">Riwayat Absensi Pribadi</h1>
          <p className="text-xs text-slate-500">
            Periode {formatMonthYearID(selectedMonth)} • {records.length} catatan
          </p>
        </div>
        <div className="relative">
          <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Kartu Riwayat Mobile-First */}
      <div className="space-y-3">
        {records.map((rec) => (
          <div
            key={rec.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft transition hover:border-blue-200"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-slate-900">{formatDateLongID(rec.date)}</p>
                {rec.lateMinutes > 0 && (
                  <p className="mt-0.5 text-[11px] font-medium text-amber-600">
                    {formatLateDuration(rec.lateMinutes)}
                  </p>
                )}
              </div>
              <AttendanceStatusBadge status={rec.status} size="md" />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Jam Masuk
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-slate-800">
                  {rec.checkInTime || '--:--:--'}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Jam Pulang
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-slate-800">
                  {rec.checkOutTime || '--:--:--'}
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <div className="flex items-center gap-2">
                {rec.checkInPhoto && (
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(rec)}
                    className="group relative overflow-hidden rounded-lg border border-slate-200"
                  >
                    <img
                      src={rec.checkInPhoto}
                      alt="Selfie masuk"
                      className="h-10 w-10 object-cover transition group-hover:scale-105"
                    />
                  </button>
                )}
                {rec.checkOutPhoto && (
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(rec)}
                    className="group relative overflow-hidden rounded-lg border border-slate-200"
                  >
                    <img
                      src={rec.checkOutPhoto}
                      alt="Selfie pulang"
                      className="h-10 w-10 object-cover transition group-hover:scale-105"
                    />
                  </button>
                )}
                <div className="text-[11px] text-slate-500">
                  {rec.checkInLocation ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                      {formatDistance(rec.checkInLocation.distanceMeters)} dari kantor
                    </span>
                  ) : (
                    <span>{rec.notes || 'Ketidakhadiran tercatat'}</span>
                  )}
                </div>
              </div>

              {(rec.checkInPhoto || rec.checkInLocation) && (
                <button
                  type="button"
                  onClick={() => setSelectedRecord(rec)}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-700 hover:bg-blue-100"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Detail
                </button>
              )}
            </div>
          </div>
        ))}

        {records.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-600">
              Belum ada data absensi di bulan {formatMonthYearID(selectedMonth)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Lakukan Check-in dari menu Beranda untuk mulai mencatat kehadiran.
            </p>
          </div>
        )}
      </div>

      {/* Modal Detail Foto & Lokasi */}
      <Modal
        open={selectedRecord !== null}
        onClose={() => setSelectedRecord(null)}
        title={`Detail Absensi • ${selectedRecord ? formatDateShortID(selectedRecord.date) : ''}`}
        subtitle={selectedRecord?.employeeName}
      >
        {selectedRecord && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <p className="border-b border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700">
                  Selfie Masuk ({selectedRecord.checkInTime || '-'})
                </p>
                {selectedRecord.checkInPhoto ? (
                  <img
                    src={selectedRecord.checkInPhoto}
                    alt="Foto Check-in"
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center text-xs text-slate-400">
                    Tidak ada foto
                  </div>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <p className="border-b border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700">
                  Selfie Pulang ({selectedRecord.checkOutTime || '-'})
                </p>
                {selectedRecord.checkOutPhoto ? (
                  <img
                    src={selectedRecord.checkOutPhoto}
                    alt="Foto Check-out"
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center text-xs text-slate-400">
                    Belum Check-out
                  </div>
                )}
              </div>
            </div>

            {selectedRecord.checkInLocation && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <p className="font-bold text-slate-800">Titik Lokasi Check-in</p>
                <p className="mt-1 text-slate-600">
                  Koordinat:{' '}
                  <span className="font-mono">
                    {selectedRecord.checkInLocation.latitude},{' '}
                    {selectedRecord.checkInLocation.longitude}
                  </span>
                </p>
                <p className="mt-0.5 text-slate-600">
                  Jarak dari kantor:{' '}
                  <strong>{formatDistance(selectedRecord.checkInLocation.distanceMeters)}</strong>
                </p>
                <a
                  href={getGoogleMapsUrl(
                    selectedRecord.checkInLocation.latitude,
                    selectedRecord.checkInLocation.longitude
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
                >
                  Buka di Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
