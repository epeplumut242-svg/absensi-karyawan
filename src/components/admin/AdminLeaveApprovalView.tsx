import React, { useMemo, useState } from 'react';
import { Check, Eye, FileText, Paperclip, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LeaveRequest, LeaveStatus } from '../../types';
import { countDaysInclusive, formatDateShortID } from '../../utils/date';
import { LeaveStatusBadge, LeaveTypeBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';

export const AdminLeaveApprovalView: React.FC = () => {
  const { leaveRequests, reviewLeaveRequest } = useApp();
  const [filter, setFilter] = useState<'all' | LeaveStatus>('pending');
  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [previewDoc, setPreviewDoc] = useState<LeaveRequest | null>(null);

  const counts = useMemo(
    () => ({
      pending: leaveRequests.filter((l) => l.status === 'pending').length,
      approved: leaveRequests.filter((l) => l.status === 'approved').length,
      rejected: leaveRequests.filter((l) => l.status === 'rejected').length,
      all: leaveRequests.length,
    }),
    [leaveRequests]
  );

  const filteredLeaves = useMemo(() => {
    const list =
      filter === 'all' ? leaveRequests : leaveRequests.filter((l) => l.status === filter);
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [leaveRequests, filter]);

  const tabs: { id: 'all' | LeaveStatus; label: string; count: number }[] = [
    { id: 'pending', label: 'Menunggu', count: counts.pending },
    { id: 'approved', label: 'Disetujui', count: counts.approved },
    { id: 'rejected', label: 'Ditolak', count: counts.rejected },
    { id: 'all', label: 'Semua', count: counts.all },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
          Approval Izin, Sakit &amp; Cuti
        </h1>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
          Tinjau pengajuan ketidakhadiran karyawan dan periksa bukti surat terlampir.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              filter === tab.id
                ? 'bg-blue-700 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                filter === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Daftar Pengajuan */}
      <div className="space-y-3.5">
        {filteredLeaves.map((req) => (
          <article
            key={req.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900">{req.employeeName}</h2>
                  <span className="text-xs text-slate-400">
                    ({req.employeeCode} • {req.department})
                  </span>
                  <LeaveTypeBadge type={req.type} />
                </div>
                <p className="mt-1 text-xs font-medium text-blue-700">
                  {formatDateShortID(req.startDate)}
                  {req.endDate !== req.startDate ? ` – ${formatDateShortID(req.endDate)}` : ''} (
                  {countDaysInclusive(req.startDate, req.endDate)} hari)
                </p>
              </div>
              <LeaveStatusBadge status={req.status} />
            </div>

            <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
              {req.reason}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                {req.attachmentName ? (
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(req)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <Paperclip className="h-3.5 w-3.5" />
                    {req.attachmentName}
                    <Eye className="ml-1 h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">Tanpa lampiran dokumen</span>
                )}
              </div>

              {req.status === 'pending' ? (
                <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                  <input
                    type="text"
                    value={notesById[req.id] || ''}
                    onChange={(e) =>
                      setNotesById((prev) => ({ ...prev, [req.id]: e.target.value }))
                    }
                    placeholder="Catatan HRD (opsional)..."
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none sm:w-56"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => reviewLeaveRequest(req.id, 'rejected', notesById[req.id])}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-600 hover:text-white sm:flex-initial"
                    >
                      <X className="h-4 w-4" />
                      Tolak
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewLeaveRequest(req.id, 'approved', notesById[req.id])}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 sm:flex-initial"
                    >
                      <Check className="h-4 w-4" />
                      Setujui
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-right text-[11px] text-slate-500">
                  <p>
                    Ditinjau oleh <strong className="text-slate-700">{req.reviewedBy || 'HRD'}</strong>
                  </p>
                  {req.adminNote && <p className="mt-0.5 italic">"{req.adminNote}"</p>}
                </div>
              )}
            </div>
          </article>
        ))}

        {filteredLeaves.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
            <FileText className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-600">
              Tidak ada pengajuan pada kategori ini
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Semua pengajuan yang masuk akan muncul otomatis di sini.
            </p>
          </div>
        )}
      </div>

      {/* Modal Preview Lampiran */}
      <Modal
        open={previewDoc !== null}
        onClose={() => setPreviewDoc(null)}
        title={`Lampiran Bukti — ${previewDoc?.employeeName || ''}`}
        subtitle={previewDoc?.attachmentName || undefined}
        maxWidthClass="max-w-xl"
      >
        {previewDoc?.attachmentDataUrl ? (
          previewDoc.attachmentDataUrl.startsWith('data:image/') ? (
            <img
              src={previewDoc.attachmentDataUrl}
              alt={previewDoc.attachmentName || 'Bukti surat'}
              className="w-full rounded-xl border border-slate-200 object-contain"
            />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
              <FileText className="mx-auto h-10 w-10 text-blue-600" />
              <p className="mt-2 text-sm font-bold text-slate-800">{previewDoc.attachmentName}</p>
              <a
                href={previewDoc.attachmentDataUrl}
                download={previewDoc.attachmentName || 'lampiran'}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Unduh Dokumen
              </a>
            </div>
          )
        ) : (
          <p className="py-6 text-center text-xs text-slate-500">Lampiran tidak tersedia.</p>
        )}
      </Modal>
    </div>
  );
};
