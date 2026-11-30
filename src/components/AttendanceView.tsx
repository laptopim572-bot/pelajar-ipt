import { useState } from 'react';
import { CheckCheck, QrCode, RotateCcw, Save, Search } from 'lucide-react';
import { AttendanceStatus, Student } from '../types/attendance';
import { calculatePercentage } from '../utils/attendanceHelpers';

interface AttendanceViewProps {
  students: Student[];
  onUpdateStatus: (studentId: number, status: AttendanceStatus) => void;
  onMarkAllPresent: () => void;
  onSaveSession: () => void;
  onOpenQrModal: () => void;
}

const STATUS_OPTIONS: AttendanceStatus[] = [
  AttendanceStatus.Hadir,
  AttendanceStatus.Lewat,
  AttendanceStatus.MC,
  AttendanceStatus.TidakHadir,
];

export function AttendanceView({
  students,
  onUpdateStatus,
  onMarkAllPresent,
  onSaveSession,
  onOpenQrModal,
}: AttendanceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AttendanceStatus>('ALL');

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.matric.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || s.todayStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <section className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200 space-y-5">
      {/* Toolbar Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Daftar Kehadiran Sesi Kuliah (Minggu 11 · Sesi Semasa)
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Tandakan kehadiran pelajar secara langsung. Sistem mengira semula kelayakan
            peperiksaan secara automatik.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
          <button
            type="button"
            onClick={onMarkAllPresent}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Tanda Semua Hadir</span>
          </button>

          <button
            type="button"
            onClick={onOpenQrModal}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border border-indigo-200 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <QrCode className="w-4 h-4" />
            <span>Imbasan QR Pelajar</span>
          </button>

          <button
            type="button"
            onClick={onSaveSession}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Save className="w-4 h-4" />
            <span>Simpan &amp; Kemaskini Rekod</span>
          </button>
        </div>
      </div>

      {/* Search & Status Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
        <div className="relative w-full md:w-80">
          <label htmlFor="search-student" className="sr-only">
            Cari nama atau nombor matrik pelajar
          </label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5 pointer-events-none" />
          <input
            id="search-student"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama atau no. matrik..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Interactive Segmented Filter */}
        <div
          role="group"
          aria-label="Tapis mengikut status"
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start md:self-auto"
        >
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              statusFilter === 'ALL'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua ({students.length})
          </button>
          {STATUS_OPTIONS.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === status
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Roll Call Table */}
      {filteredStudents.length === 0 ? (
        <div className="py-12 px-4 text-center border border-slate-200 rounded-lg bg-slate-50/50 space-y-3">
          <p className="text-sm font-semibold text-slate-800">
            Tiada rekod pelajar sepadan dengan carian atau penapis anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStatusFilter('ALL');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Set Semula Carian</span>
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs font-semibold border-b border-slate-200">
                <th className="py-3 px-5">Pelajar</th>
                <th className="py-3 px-4">Kursus</th>
                <th className="py-3 px-4 text-center">Rekod Terkumpul</th>
                <th className="py-3 px-4 text-center">Status Sesi Ini</th>
                <th className="py-3 px-5 text-right">Unjuran Peratus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredStudents.map((student) => {
                const pct = calculatePercentage(student);
                const isLow = pct < 80;

                return (
                  <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-5">
                      <div className="font-semibold text-slate-900">{student.name}</div>
                      <div className="font-mono text-xs text-slate-500 tabular-nums">
                        {student.matric}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-medium text-slate-700">
                      {student.course}
                    </td>
                    <td className="py-3 px-4 text-center font-mono text-xs font-semibold text-slate-700 tabular-nums">
                      {student.attended} / {student.totalClasses} Sesi
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        {STATUS_OPTIONS.map((st) => {
                          const isSelected = student.todayStatus === st;
                          let styleClass =
                            'bg-white text-slate-600 border-slate-200 hover:bg-slate-50';

                          if (isSelected) {
                            if (st === AttendanceStatus.Hadir) {
                              styleClass = 'bg-emerald-600 text-white border-emerald-600';
                            } else if (st === AttendanceStatus.Lewat) {
                              styleClass = 'bg-amber-500 text-white border-amber-500';
                            } else if (st === AttendanceStatus.MC) {
                              styleClass = 'bg-blue-600 text-white border-blue-600';
                            } else {
                              styleClass = 'bg-rose-600 text-white border-rose-600';
                            }
                          }

                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => onUpdateStatus(student.id, st)}
                              className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${styleClass}`}
                            >
                              {st}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-3 px-5 text-right">
                      <span
                        className={`font-mono text-xs font-bold tabular-nums ${
                          isLow ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {pct}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
