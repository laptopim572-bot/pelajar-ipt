import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { COURSES_MAP } from '../../data/initialStudents';
import { CourseCode, CourseFilter } from '../../types/attendance';

interface AddStudentModalProps {
  isOpen: boolean;
  defaultCourse: CourseFilter;
  existingMatrics: string[];
  onClose: () => void;
  onAddStudent: (data: { name: string; matric: string; course: CourseCode }) => void;
}

export function AddStudentModal({
  isOpen,
  defaultCourse,
  existingMatrics,
  onClose,
  onAddStudent,
}: AddStudentModalProps) {
  const [name, setName] = useState('');
  const [matric, setMatric] = useState('');
  const [course, setCourse] = useState<CourseCode>(
    defaultCourse === 'ALL' ? 'CSF3102' : defaultCourse
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setName('');
    setMatric('');
    setCourse(defaultCourse === 'ALL' ? 'CSF3102' : defaultCourse);
    setError('');
  }, [isOpen, defaultCourse]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanMatric = matric.trim().toUpperCase();

    if (!cleanName || !cleanMatric) {
      setError('Sila lengkapkan nama penuh dan nombor matrik pelajar.');
      return;
    }

    if (existingMatrics.includes(cleanMatric)) {
      setError(`No. matrik ${cleanMatric} telah pun didaftarkan dalam sistem.`);
      return;
    }

    onAddStudent({
      name: cleanName,
      matric: cleanMatric,
      course,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-student-title"
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h2 id="add-student-title" className="text-lg font-bold text-slate-900">
            Daftar Pelajar Baharu ke Sistem
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup borang daftar pelajar"
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="new-student-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nama Penuh Pelajar
            </label>
            <input
              id="new-student-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="Contoh: Nurul Ain Binti Zulkifli"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="new-student-matric"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              No. Matrik IPT
            </label>
            <input
              id="new-student-matric"
              type="text"
              required
              value={matric}
              onChange={(e) => {
                setMatric(e.target.value);
                setError('');
              }}
              placeholder="Contoh: B032410199"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="new-student-course"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Kursus Berdaftar
            </label>
            <select
              id="new-student-course"
              value={course}
              onChange={(e) => setCourse(e.target.value as CourseCode)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {(Object.keys(COURSES_MAP) as CourseCode[]).map((code) => (
                <option key={code} value={code}>
                  {code} - {COURSES_MAP[code]}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Simpan Pelajar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
