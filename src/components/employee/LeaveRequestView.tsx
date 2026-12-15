import React, { useMemo, useRef, useState } from 'react';
import { Calendar, FileText, Paperclip, Send, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LeaveType } from '../../types';
import { countDaysInclusive, formatDateShortID, getLocalDateString } from '../../utils/date';
import { LeaveStatusBadge, LeaveTypeBadge } from '../common/StatusBadge';

export const LeaveRequestView: React.FC = () => {
  const { currentUser, leaveRequests, submitLeaveRequest } = useApp();
  const today = getLocalDateString();

  const [type, setType] = useState<LeaveType>('izin');
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [reason, setReason] = useState('');
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [attachmentDataUrl, setAttachmentDataUrl] = useState<string | null>(null);
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const myLeaves = useMemo(
    () =>
      leaveRequests
        .filter((l) => l.userId === currentUser?.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [leaveRequests, currentUser?.id]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('Ukuran file maksimal 3 MB.');
      return;
    }
    setError('');
    setAttachmentName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachmentDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (endDate < startDate) {
      setError('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.');
      return;
    }
    if (reason.trim().length < 5) {
      setError('Mohon isi alasan pengajuan minimal 5 karakter.');
      return;
    }

    submitLeaveRequest({
      type,
      startDate,
      endDate,
      reason,
      attachmentName,
      attachmentDataUrl,
    });

    setReason('');
    setAttachmentName(null);
    setAttachmentDataUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const leaveOptions: { value: LeaveType; label: string; desc: string }[] = [
    { value: 'izin', label: 'Izin', desc: 'Keperluan mendesak' },
    { value: 'sakit', label: 'Sakit', desc: 'Dengan surat dokter' },
    { value: 'cuti', label: 'Cuti', desc: 'Cuti tahunan/khusus' },
  ];

  return (
    <div className="space-y-5">
      {/* Form Pengajuan */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900">Pengajuan Izin / Sakit / Cuti</h1>
            <p className="text-xs text-slate-500">
              Formulir ketidakhadiran yang akan ditinjau langsung oleh Admin HRD.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Jenis Pengajuan */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">Jenis Pengajuan</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {leaveOptions.map((opt) => {
                const active = type === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setType(opt.value)}
                    className={`rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p
                      className={`text-xs font-bold ${
                        active ? 'text-blue-800' : 'text-slate-800'
                      }`}
                    >
                      {opt.label}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rentang Tanggal */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="start-date" className="block text-xs font-semibold text-slate-700">
                Tanggal Mulai
              </label>
              <div className="relative mt-1">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="start-date"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (endDate < e.target.value) setEndDate(e.target.value);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
            <div>
              <label htmlFor="end-date" className="block text-xs font-semibold text-slate-700">
                Tanggal Selesai{' '}
                <span className="font-normal text-blue-600">
                  ({countDaysInclusive(startDate, endDate)} hari)
                </span>
              </label>
              <div className="relative mt-1">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="end-date"
                  type="date"
                  required
                  min={startDate}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          </div>

          {/* Alasan */}
          <div>
            <label htmlFor="leave-reason" className="block text-xs font-semibold text-slate-700">
              Alasan Pengajuan
            </label>
            <textarea
              id="leave-reason"
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Tuliskan keterangan singkat dan jelas mengenai pengajuan Anda..."
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Upload Bukti Surat */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Upload Bukti Surat / Dokumen{' '}
              <span className="font-normal text-slate-400">(JPG, PNG, atau PDF maks 3MB)</span>
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            {attachmentName ? (
              <div className="mt-1.5 flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <Paperclip className="h-4 w-4 shrink-0 text-blue-700" />
                  <span className="truncate text-xs font-semibold text-blue-900">
                    {attachmentName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAttachmentName(null);
                    setAttachmentDataUrl(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="rounded-lg p-1 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-1.5 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-4 text-xs font-semibold text-slate-600 transition hover:border-blue-400 hover:bg-blue-50/40 hover:text-blue-700"
              >
                <Paperclip className="h-4 w-4" />
                Pilih File Surat Dokter / Dokumen Pendukung
              </button>
            )}
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800 active:scale-[0.99]"
          >
            <Send className="h-4 w-4" />
            Kirim Pengajuan ke HRD
          </button>
        </form>
      </section>

      {/* Daftar Riwayat Pengajuan Pribadi */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-soft">
        <h2 className="text-sm font-bold text-slate-900">Status Pengajuan Saya</h2>
        <div className="mt-3 space-y-3">
          {myLeaves.map((lv) => (
            <div
              key={lv.id}
              className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LeaveTypeBadge type={lv.type} />
                  <span className="text-xs font-bold text-slate-800">
                    {formatDateShortID(lv.startDate)}
                    {lv.endDate !== lv.startDate ? ` – ${formatDateShortID(lv.endDate)}` : ''}
                  </span>
                </div>
                <LeaveStatusBadge status={lv.status} />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{lv.reason}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                <span>Durasi: {countDaysInclusive(lv.startDate, lv.endDate)} hari</span>
                {lv.attachmentName && (
                  <span className="inline-flex items-center gap-1 text-blue-600">
                    <Paperclip className="h-3 w-3" />
                    {lv.attachmentName}
                  </span>
                )}
              </div>
              {lv.adminNote && (
                <div className="mt-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-600">
                  <span className="font-semibold text-slate-800">Catatan HRD:</span> {lv.adminNote}
                </div>
              )}
            </div>
          ))}
          {myLeaves.length === 0 && (
            <p className="py-6 text-center text-xs text-slate-400">
              Anda belum pernah mengajukan izin, sakit, atau cuti.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
