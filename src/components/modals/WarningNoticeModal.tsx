import { useEffect } from 'react';
import { MailWarning, Printer, Send, X } from 'lucide-react';
import { COURSES_MAP } from '../../data/initialStudents';
import { Student } from '../../types/attendance';
import { calculatePercentage } from '../../utils/attendanceHelpers';

interface WarningNoticeModalProps {
  student: Student | null;
  onClose: () => void;
  onConfirmSend: (studentId: number) => void;
}

export function WarningNoticeModal({
  student,
  onClose,
  onConfirmSend,
}: WarningNoticeModalProps) {
  useEffect(() => {
    if (!student) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [student, onClose]);

  if (!student) return null;

  const pct = calculatePercentage(student);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="warning-modal-title"
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5 relative">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-rose-50 text-rose-700 border border-rose-200 rounded-lg">
              <MailWarning className="w-5 h-5" />
            </div>
            <h2 id="warning-modal-title" className="text-lg font-bold text-slate-900">
              Notis Amaran &amp; Intervensi Kaunseling
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tetingkap notis amaran"
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div
          id="printable-warning-letter"
          className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-sm text-slate-700 space-y-3 leading-relaxed"
        >
          <p className="font-bold text-slate-900 uppercase text-xs tracking-wide">
            Perkara: Notis Amaran Kehadiran Kuliah &amp; Rujukan Kaunseling Akademik
          </p>
          <div className="space-y-1 text-xs sm:text-sm">
            <p>
              Kepada: <strong className="text-slate-900">{student.name}</strong> (
              <span className="font-mono">{student.matric}</span>)
            </p>
            <p>
              Kursus:{' '}
              <strong className="text-slate-900">
                {student.course} - {COURSES_MAP[student.course]}
              </strong>
            </p>
          </div>
          <p>
            Rekod sistem menunjukkan peratus kehadiran anda kini berada pada tahap{' '}
            <strong className="font-mono text-rose-700 tabular-nums">{pct}%</strong> (di
            bawah syarat minimum 80% yang ditetapkan oleh pihak IPT).
          </p>
          <p>
            Kehadiran yang tidak konsisten menjejaskan penguasaan kemahiran amali serta
            penyertaan aktiviti pembelajaran anda. Sila hadir berjumpa Penasihat Akademik
            dalam tempoh <strong>3 hari bekerja</strong> bagi mengelakkan tindakan halangan
            peperiksaan akhir.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 inline-flex items-center gap-2"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Cetak Surat</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => onConfirmSend(student.id)}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white inline-flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Hantar Notis Rasmi &amp; Rekod</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
