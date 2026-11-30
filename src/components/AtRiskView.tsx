import { CheckCircle, Mail, ShieldAlert } from 'lucide-react';
import { COURSES_MAP } from '../data/initialStudents';
import { Student } from '../types/attendance';
import { calculatePercentage } from '../utils/attendanceHelpers';

interface AtRiskViewProps {
  students: Student[];
  onOpenWarningModal: (student: Student) => void;
}

export function AtRiskView({ students, onOpenWarningModal }: AtRiskViewProps) {
  const atRiskStudents = students.filter((s) => calculatePercentage(s) < 80);

  return (
    <div className="space-y-6">
      {/* Early Intervention Notice */}
      <section className="bg-rose-50 border border-rose-200 rounded-xl p-5 flex items-start gap-3.5">
        <div className="p-2 bg-rose-100 text-rose-700 rounded-lg flex-shrink-0">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-rose-950">
            Tindakan Intervensi Awal Akademik
          </h2>
          <p className="text-sm text-rose-900/90 mt-1 leading-relaxed">
            Pelajar dengan kehadiran di bawah <strong>80%</strong> berisiko kehilangan
            kemahiran praktikal serta dikenakan surat amaran atau halangan peperiksaan akhir
            (Barred).
          </p>
        </div>
      </section>

      {/* At-Risk Grid */}
      {atRiskStudents.length === 0 ? (
        <section className="bg-white p-10 rounded-xl border border-slate-200 text-center space-y-2.5">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg flex items-center justify-center mx-auto">
            <CheckCircle className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            Tiada Pelajar Berisiko Dikesan
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Semua pelajar dalam kursus yang dipilih mengekalkan peratus kehadiran sekurang-kurangnya
            80%.
          </p>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {atRiskStudents.map((student) => {
            const pct = calculatePercentage(student);
            const missedClasses = student.totalClasses - student.attended;

            return (
              <article
                key={student.id}
                className="bg-white rounded-xl border border-rose-200 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                        <span className="font-mono font-semibold text-indigo-700">
                          {student.course}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{COURSES_MAP[student.course]}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1 truncate">
                        {student.name}
                      </h3>
                      <p className="font-mono text-xs text-slate-500 tabular-nums mt-0.5">
                        No. Matrik: {student.matric}
                      </p>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <span className="font-display text-2xl font-extrabold text-rose-600 tabular-nums">
                        {pct}%
                      </span>
                      <p className="text-xs font-medium text-rose-600 tabular-nums">
                        Terlepas {missedClasses} Sesi
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Penguasaan Kemahiran Amali</span>
                      <span className="font-mono font-semibold text-amber-700 tabular-nums">
                        {student.skillScore}% (Terjejas)
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Status Tindakan</span>
                      <span
                        className={`font-semibold ${
                          student.warningSent ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {student.warningSent
                          ? `Notis Dihantar${student.warningSentAt ? ` · ${student.warningSentAt}` : ''}`
                          : 'Menunggu Tindakan Pensyarah'}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenWarningModal(student)}
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap ${
                    student.warningSent
                      ? 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200'
                      : 'bg-rose-600 text-white hover:bg-rose-700'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  <span>
                    {student.warningSent
                      ? 'Hantar Semula Notis Amaran'
                      : 'Jana Surat Amaran & Sesi Kaunseling'}
                  </span>
                </button>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
