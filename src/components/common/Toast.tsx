import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ToastMessage } from '../../types';

const TOAST_CONFIG: Record<
  ToastMessage['type'],
  { icon: React.ReactNode; border: string; bg: string; titleColor: string }
> = {
  success: {
    icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
    border: 'border-emerald-200',
    bg: 'bg-white',
    titleColor: 'text-slate-900',
  },
  error: {
    icon: <XCircle className="h-5 w-5 text-rose-600" />,
    border: 'border-rose-200',
    bg: 'bg-white',
    titleColor: 'text-slate-900',
  },
  warning: {
    icon: <AlertTriangle className="h-5 w-5 text-amber-500" />,
    border: 'border-amber-200',
    bg: 'bg-white',
    titleColor: 'text-slate-900',
  },
  info: {
    icon: <Info className="h-5 w-5 text-blue-600" />,
    border: 'border-blue-200',
    bg: 'bg-white',
    titleColor: 'text-slate-900',
  },
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5">
      {toasts.map((toast) => {
        const cfg = TOAST_CONFIG[toast.type];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${cfg.border} ${cfg.bg}`}
          >
            <div className="mt-0.5 shrink-0">{cfg.icon}</div>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-semibold ${cfg.titleColor}`}>{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
