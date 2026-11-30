import { ChevronDown, Download, UserPlus } from 'lucide-react';
import { COURSES_MAP } from '../data/initialStudents';
import { CourseCode, CourseFilter, TabKey } from '../types/attendance';

interface HeaderProps {
  activeTab: TabKey;
  selectedCourse: CourseFilter;
  onCourseChange: (course: CourseFilter) => void;
  onOpenAddStudent: () => void;
  onExportCsv: () => void;
}

const PAGE_TITLES: Record<TabKey, string> = {
  [TabKey.Dashboard]: 'Papan Pemuka Pemantauan Kehadiran',
  [TabKey.Attendance]: 'Rekod Kehadiran & Penglibatan Kuliah',
  [TabKey.AtRisk]: 'Analisis Pelajar Berisiko & Intervensi Awal',
};

export function Header({
  activeTab,
  selectedCourse,
  onCourseChange,
  onOpenAddStudent,
  onExportCsv,
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200 px-5 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 sticky top-0 z-10">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-0.5">
          <span className="text-indigo-700 font-semibold">Semester 1 2026/2027</span>
          <span aria-hidden="true">·</span>
          <span>Minggu Kuliah Ke-10</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
          {PAGE_TITLES[activeTab]}
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
        <div className="relative">
          <label htmlFor="course-selector" className="sr-only">
            Pilih Kursus
          </label>
          <select
            id="course-selector"
            value={selectedCourse}
            onChange={(e) => onCourseChange(e.target.value as CourseFilter)}
            className="appearance-none bg-slate-50 border border-slate-200 text-slate-800 text-sm font-medium rounded-lg pl-3.5 pr-9 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
          >
            <option value="ALL">Semua Kursus (3 Subjek)</option>
            {(Object.keys(COURSES_MAP) as CourseCode[]).map((code) => (
              <option key={code} value={code}>
                {code} - {COURSES_MAP[code]}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-2.5 pointer-events-none" />
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-medium px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <Download className="w-4 h-4 text-slate-500" />
          <span className="hidden sm:inline">Muat Turun CSV</span>
        </button>

        <button
          type="button"
          onClick={onOpenAddStudent}
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>Daftar Pelajar</span>
        </button>
      </div>
    </header>
  );
}
