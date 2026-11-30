import { useState } from 'react';
import {
  AlertTriangle,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  Menu,
  QrCode,
  X,
} from 'lucide-react';
import { TabKey } from '../types/attendance';

interface SidebarProps {
  activeTab: TabKey;
  atRiskCount: number;
  onSelectTab: (tab: TabKey) => void;
  onOpenQrModal: () => void;
}

export function Sidebar({
  activeTab,
  atRiskCount,
  onSelectTab,
  onOpenQrModal,
}: SidebarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: TabKey) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const handleQrClick = () => {
    onOpenQrModal();
    setMobileMenuOpen(false);
  };

  return (
    <aside className="bg-slate-900 text-slate-100 w-full lg:w-68 flex-shrink-0 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800 z-20">
      <div>
        {/* Brand Bar */}
        <div className="px-5 py-4 lg:py-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-indigo-600 p-2 rounded-lg flex-shrink-0">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <span className="font-display font-bold text-lg tracking-tight text-white block whitespace-nowrap">
                e-Hadir <span className="text-indigo-400">IPT</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Navigasi utama"
          className={`${
            mobileMenuOpen ? 'flex' : 'hidden'
          } lg:flex flex-col gap-1 p-3.5`}
        >
          <button
            type="button"
            onClick={() => handleNavClick(TabKey.Dashboard)}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
              activeTab === TabKey.Dashboard
                ? 'bg-indigo-600 text-white'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Papan Pemuka</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick(TabKey.Attendance)}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
              activeTab === TabKey.Attendance
                ? 'bg-indigo-600 text-white'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <ClipboardCheck className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Rekod Kehadiran</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick(TabKey.AtRisk)}
            className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors text-left whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
              activeTab === TabKey.AtRisk
                ? 'bg-indigo-600 text-white'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <AlertTriangle
                className={`w-4 h-4 flex-shrink-0 ${
                  activeTab === TabKey.AtRisk ? 'text-amber-200' : 'text-amber-400'
                }`}
              />
              <span className="truncate">Pelajar Berisiko (&lt;80%)</span>
            </span>
            <span
              className={`font-mono text-xs font-semibold tabular-nums flex-shrink-0 ${
                activeTab === TabKey.AtRisk ? 'text-white' : 'text-rose-400'
              }`}
            >
              {atRiskCount}
            </span>
          </button>

          <div className="my-2 border-t border-slate-800" />

          <button
            type="button"
            onClick={handleQrClick}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-emerald-300 hover:bg-slate-800/80 hover:text-emerald-200 border border-slate-800 transition-colors text-left whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <QrCode className="w-4 h-4 flex-shrink-0" />
            <span className="truncate">Jana Kod QR Kehadiran</span>
          </button>
        </nav>
      </div>

      {/* Lecturer Profile Footer */}
      <div className="hidden lg:block p-4 border-t border-slate-800">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-indigo-300 font-display font-bold text-xs flex-shrink-0">
            AS
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">Dr. Amira Syahira</p>
            <p className="text-xs text-slate-400 truncate">Fakulti Teknologi Maklumat</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
