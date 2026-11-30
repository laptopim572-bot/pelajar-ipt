import {
  AlertOctagon,
  ArrowRight,
  Award,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  ShieldAlert,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Student, TabKey } from '../types/attendance';
import { calculatePercentage, getStatusMeta } from '../utils/attendanceHelpers';
import { CorrelationChart, WeeklyTrendChart } from './AttendanceCharts';

interface DashboardViewProps {
  students: Student[];
  onSwitchTab: (tab: TabKey) => void;
  onOpenWarningModal: (student: Student) => void;
}

export function DashboardView({
  students,
  onSwitchTab,
  onOpenWarningModal,
}: DashboardViewProps) {
  const count = students.length;
  const avgAttendance =
    count > 0
      ? Math.round(students.reduce((acc, s) => acc + calculatePercentage(s), 0) / count)
      : 0;
  const atRiskStudents = students.filter((s) => calculatePercentage(s) < 80);
  const avgSkill =
    count > 0
      ? Math.round(students.reduce((acc, s) => acc + s.skillScore, 0) / count)
      : 0;

  return (
    <div className="space-y-6">
      {/* Core Principle Banner */}
      <section className="bg-slate-900 rounded-xl p-5 sm:p-6 text-white border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-semibold text-indigo-300 tracking-wide">
              Objektif Teras Pemantauan IPT
            </p>
            <p className="text-sm sm:text-base font-normal leading-relaxed text-slate-100">
              “Kehadiran pelajar yang konsisten menjadi indikator utama{' '}
              <span className="text-amber-300 font-semibold">disiplin dan kesungguhan</span>{' '}
              terhadap proses pembelajaran. Kehadiran rendah menjejaskan prestasi kerana
              kehilangan peluang menguasai kemahiran amali dan menyertai aktiviti kuliah.”
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSwitchTab(TabKey.Attendance)}
            className="self-start md:self-center whitespace-nowrap shrink-0 bg-white text-slate-900 hover:bg-indigo-50 font-semibold text-sm px-4 py-2.5 rounded-lg transition-colors inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span>Ambil Kehadiran Hari Ini</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4 Key Metric Cards */}
      <section aria-label="Ringkasan metrik utama" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Purata Kehadiran</span>
            <Users className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-display font-bold text-slate-900 tabular-nums">
              {avgAttendance}%
            </span>
            <span className="text-xs font-medium text-emerald-700">Sasaran ≥ 80%</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Indikator disiplin &amp; komitmen keseluruhan
          </p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Pelajar Berisiko (&lt;80%)</span>
            <AlertOctagon className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-display font-bold text-rose-600 tabular-nums">
              {atRiskStudents.length} Pelajar
            </span>
            <span className="text-xs font-medium text-rose-700">Perlu Intervensi</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Berisiko dihalang menduduki peperiksaan akhir
          </p>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Penguasaan Kemahiran</span>
            <Award className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-display font-bold text-slate-900 tabular-nums">
              {avgSkill}%
            </span>
            <span className="text-xs font-medium text-indigo-700">Korelasi Positif</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Berdasarkan penyertaan makmal &amp; aktiviti kelas
          </p>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Sesi Kuliah Selesai</span>
            <CalendarCheck className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-display font-bold text-slate-900 tabular-nums">
              10 / 14
            </span>
            <span className="text-xs font-medium text-amber-700">Minggu 10</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            4 minggu kuliah berbaki sebelum peperiksaan
          </p>
        </div>
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Trend Kehadiran Mingguan (Minggu 1–10)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Mengesan penurunan awal kehadiran pelajar sepanjang semester
              </p>
            </div>
            <span className="text-xs font-medium text-rose-700 whitespace-nowrap shrink-0">
              Garis Putus: Had Minimum 80%
            </span>
          </div>
          <WeeklyTrendChart avgAttendance={avgAttendance} />
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Impak Kehadiran Terhadap Prestasi &amp; Kemahiran
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbandingan skor penilaian berterusan mengikut tahap kehadiran
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-700 whitespace-nowrap shrink-0">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Bukti Empirikal</span>
            </span>
          </div>
          <CorrelationChart students={students} />
        </div>
      </section>

      {/* Summary Table */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Ringkasan Prestasi &amp; Disiplin Pelajar Terkini
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hubungan langsung antara peratus kehadiran, penguasaan kemahiran dan status amaran
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSwitchTab(TabKey.AtRisk)}
            className="text-sm font-semibold text-indigo-700 hover:text-indigo-900 inline-flex items-center gap-1 whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <span>Lihat Pelajar Berisiko</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-xs font-semibold border-b border-slate-200">
                <th className="py-3 px-5 sm:px-6">Pelajar &amp; No. Matrik</th>
                <th className="py-3 px-4">Kursus</th>
                <th className="py-3 px-4">Peratus Kehadiran</th>
                <th className="py-3 px-4">Skor Kemahiran Amali</th>
                <th className="py-3 px-5 sm:px-6">Status Disiplin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {students.map((student) => {
                const pct = calculatePercentage(student);
                const meta = getStatusMeta(pct);
                const isAtRisk = pct < 80;

                return (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-5 sm:px-6">
                      <div className="font-semibold text-slate-900">{student.name}</div>
                      <div className="font-mono text-xs text-slate-500 tabular-nums">
                        {student.matric}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-medium text-slate-700">
                      {student.course}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-24 bg-slate-200 rounded-sm h-1.5 overflow-hidden flex-shrink-0">
                          <div
                            className={`${meta.barColor} h-1.5 transition-all`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono font-semibold text-slate-800 text-xs tabular-nums">
                          {pct}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {student.skillScore}%
                        </span>
                        <span className="text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-600">
                          {student.skillScore >= 75 ? 'Tinggi' : 'Perlu Bimbingan'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-5 sm:px-6">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${meta.textColor}`}
                        >
                          {isAtRisk ? (
                            <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                          )}
                          <span>{meta.label}</span>
                        </span>
                        {isAtRisk && (
                          <button
                            type="button"
                            onClick={() => onOpenWarningModal(student)}
                            className="text-xs font-semibold text-rose-700 hover:text-rose-900 underline underline-offset-2 whitespace-nowrap shrink-0"
                          >
                            {student.warningSent ? 'Lihat Notis' : 'Notis Amaran'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
