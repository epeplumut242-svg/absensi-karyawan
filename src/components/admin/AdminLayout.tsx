import React, { useMemo, useState } from 'react';
import {
  Building2,
  ClipboardCheck,
  FileSpreadsheet,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getInitials } from '../../utils/avatar';
import { AdminMonitoringView } from './AdminMonitoringView';
import { AdminLeaveApprovalView } from './AdminLeaveApprovalView';
import { AdminReportsView } from './AdminReportsView';
import { AdminSettingsView } from './AdminSettingsView';

type AdminTab = 'monitoring' | 'approvals' | 'reports' | 'settings';

export const AdminLayout: React.FC = () => {
  const { currentUser, leaveRequests, logout } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('monitoring');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingLeavesCount = useMemo(
    () => leaveRequests.filter((l) => l.status === 'pending').length,
    [leaveRequests]
  );

  const menuItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'monitoring',
      label: 'Dashboard & Monitoring',
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: 'approvals',
      label: 'Approval Izin & Cuti',
      icon: <ClipboardCheck className="h-4 w-4" />,
      badge: pendingLeavesCount > 0 ? pendingLeavesCount : undefined,
    },
    {
      id: 'reports',
      label: 'Rekap & Export CSV',
      icon: <FileSpreadsheet className="h-4 w-4" />,
    },
    {
      id: 'settings',
      label: 'Pengaturan Kantor',
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-200">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-extrabold leading-tight text-white">HadirKu</p>
            <p className="text-[11px] font-medium text-slate-400">Admin / HRD Panel</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Menu */}
      <nav className="flex-1 space-y-1.5 px-3 py-5">
        <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          Manajemen Kehadiran
        </p>
        {menuItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                active
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                {item.label}
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    active ? 'bg-white text-blue-700' : 'bg-amber-500 text-slate-950'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer User & Logout */}
      <div className="border-t border-slate-800 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-700 text-xs font-bold text-white">
            {getInitials(currentUser?.name || 'HR')}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">{currentUser?.name}</p>
            <p className="truncate text-[11px] text-slate-400">{currentUser?.position}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-600/20 hover:text-rose-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          Keluar dari Panel Admin
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-100/80">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[82vw] shadow-2xl">{SidebarContent}</div>
          <div
            className="flex-1 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Topbar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-extrabold text-slate-900">HadirKu HRD</p>
              <p className="text-[10px] text-slate-500">Panel Admin</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700"
          >
            Keluar
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === 'monitoring' && <AdminMonitoringView />}
          {activeTab === 'approvals' && <AdminLeaveApprovalView />}
          {activeTab === 'reports' && <AdminReportsView />}
          {activeTab === 'settings' && <AdminSettingsView />}
        </main>
      </div>
    </div>
  );
};
