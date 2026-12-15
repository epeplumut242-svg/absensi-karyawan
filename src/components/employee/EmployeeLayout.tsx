import React, { useState } from 'react';
import { Building2, CalendarClock, FileText, Home, LogOut } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getInitials } from '../../utils/avatar';
import { EmployeeDashboard } from './EmployeeDashboard';
import { LeaveRequestView } from './LeaveRequestView';
import { AttendanceHistoryView } from './AttendanceHistoryView';

type EmployeeTab = 'home' | 'leave' | 'history';

export const EmployeeLayout: React.FC = () => {
  const { currentUser, logout } = useApp();
  const [activeTab, setActiveTab] = useState<EmployeeTab>('home');

  const navItems: { id: EmployeeTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Beranda', icon: <Home className="h-5 w-5" /> },
    { id: 'leave', label: 'Izin / Cuti', icon: <FileText className="h-5 w-5" /> },
    { id: 'history', label: 'Riwayat', icon: <CalendarClock className="h-5 w-5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-100/80 pb-24 md:pb-10">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold leading-tight text-slate-900">HadirKu</p>
              <p className="text-[11px] font-medium text-slate-500">Portal Karyawan</p>
            </div>
          </div>

          {/* Desktop Navigation Pills */}
          <nav className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 md:flex">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeTab === item.id
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Profile & Logout */}
          <div className="flex items-center gap-2.5">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-slate-900">{currentUser?.name}</p>
              <p className="text-[10px] text-slate-500">{currentUser?.department}</p>
            </div>
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm"
              style={{ backgroundColor: currentUser?.avatarColor || '#2563eb' }}
            >
              {getInitials(currentUser?.name || 'K')}
            </div>
            <button
              type="button"
              onClick={logout}
              title="Keluar"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container (Mobile-First) */}
      <main className="mx-auto max-w-3xl px-4 pt-5">
        {activeTab === 'home' && <EmployeeDashboard onNavigate={setActiveTab} />}
        {activeTab === 'leave' && <LeaveRequestView />}
        {activeTab === 'history' && <AttendanceHistoryView />}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 pb-safe backdrop-blur-md md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1 py-2">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                  active ? 'bg-blue-50 text-blue-700' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
