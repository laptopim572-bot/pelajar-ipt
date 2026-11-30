import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Smartphone, X } from 'lucide-react';
import { COURSES_MAP } from '../../data/initialStudents';
import { AttendanceStatus, CourseFilter, Student } from '../../types/attendance';

interface QrCodeModalProps {
  isOpen: boolean;
  selectedCourse: CourseFilter;
  students: Student[];
  onClose: () => void;
  onSimulateScan: (studentId?: number) => void;
}

function generatePin(): string {
  return `IPT-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function QrCodeModal({
  isOpen,
  selectedCourse,
  students,
  onClose,
  onSimulateScan,
}: QrCodeModalProps) {
  const [pinCode, setPinCode] = useState<string>(() => generatePin());
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  const absentStudents = useMemo(
    () => students.filter((s) => s.todayStatus === AttendanceStatus.TidakHadir),
    [students]
  );

  useEffect(() => {
    if (!isOpen) return;
    setPinCode(generatePin());
    setSelectedStudentId(absentStudents[0] ? String(absentStudents[0].id) : '');
  }, [isOpen, selectedCourse]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const qrModules = useMemo(() => {
    const seed = pinCode
      .split('')
      .reduce((acc, ch, idx) => acc + ch.charCodeAt(0) * (idx + 1), 0);
    const cells: { x: number; y: number }[] = [];
    for (let row = 0; row < 11; row++) {
      for (let col = 0; col < 11; col++) {
        const inTopLeft = row < 4 && col < 4;
        const inTopRight = row < 4 && col > 6;
        const inBottomLeft = row > 6 && col < 4;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        const hash = (row * 31 + col * 17 + seed) % 7;
        if (hash === 0 || hash === 2 || hash === 5) {
          cells.push({ x: 10 + col * 7, y: 10 + row * 7 });
        }
      }
    }
    return cells;
  }, [pinCode]);

  if (!isOpen) return null;

  const courseLabel =
    selectedCourse === 'ALL'
      ? 'Semua Kursus · Sesi Kuliah Minggu 11'
      : `${selectedCourse} - ${COURSES_MAP[selectedCourse]} (Sesi Semasa)`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 text-center space-y-5 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup tetingkap QR"
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="space-y-1">
          <p className="text-xs font-semibold text-emerald-700 tracking-wide">
            Sesi Imbasan Aktif
          </p>
          <h2 id="qr-modal-title" className="text-xl font-bold text-slate-900">
            Kod QR Kehadiran Kuliah
          </h2>
          <p className="text-sm text-slate-500">{courseLabel}</p>
        </div>

        {/* High-contrast deterministic QR SVG */}
        <div className="mx-auto w-52 h-52 bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-center">
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full text-slate-900 fill-current"
            aria-label={`Kod QR untuk PIN ${pinCode}`}
          >
            {/* Finder squares */}
            <path d="M10,10 h25 v25 h-25 z M14,14 v17 h17 v-17 z M18,18 h9 v9 h-9 z" />
            <path d="M65,10 h25 v25 h-25 z M69,14 v17 h17 v-17 z M73,18 h9 v9 h-9 z" />
            <path d="M10,65 h25 v25 h-25 z M14,69 v17 h17 v-17 z M18,73 h9 v9 h-9 z" />
            {/* Data modules */}
            {qrModules.map((cell, idx) => (
              <rect key={idx} x={cell.x} y={cell.y} width="5.5" height="5.5" rx="0.6" />
            ))}
          </svg>
        </div>

        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
          <div className="text-left">
            <p className="text-xs text-slate-500">Kod PIN Alternatif Pelajar</p>
            <p className="text-xl font-mono font-bold tracking-widest text-indigo-700 tabular-nums mt-0.5">
              {pinCode}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPinCode(generatePin())}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Tukar PIN</span>
          </button>
        </div>

        {absentStudents.length > 0 && (
          <div className="text-left">
            <label
              htmlFor="qr-student-select"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              Pelajar untuk simulasi imbasan ({absentStudents.length} belum hadir)
            </label>
            <select
              id="qr-student-select"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {absentStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.matric})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() =>
              onSimulateScan(selectedStudentId ? Number(selectedStudentId) : undefined)
            }
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-sm transition-colors inline-flex items-center justify-center gap-2"
          >
            <Smartphone className="w-4 h-4" />
            <span>Simulasi Pelajar Imbas QR Sekarang</span>
          </button>
          <p className="text-xs text-slate-500">
            Klik butang di atas untuk menguji kemasukan kehadiran masa nyata.
          </p>
        </div>
      </div>
    </div>
  );
}
