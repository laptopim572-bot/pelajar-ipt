import { useCallback, useEffect, useMemo, useState } from 'react';
import { AtRiskView } from './components/AtRiskView';
import { AttendanceView } from './components/AttendanceView';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { AddStudentModal } from './components/modals/AddStudentModal';
import { QrCodeModal } from './components/modals/QrCodeModal';
import { WarningNoticeModal } from './components/modals/WarningNoticeModal';
import { INITIAL_STUDENTS } from './data/initialStudents';
import {
  AttendanceStatus,
  CourseCode,
  CourseFilter,
  Student,
  TabKey,
  ToastItem,
} from './types/attendance';
import {
  calculatePercentage,
  countsAsPresent,
  exportStudentsToCsv,
} from './utils/attendanceHelpers';

const STORAGE_KEY = 'ehadir_ipt_students_v1';

export default function App() {
  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to initial dataset if storage is unavailable
    }
    return INITIAL_STUDENTS;
  });

  const [activeTab, setActiveTab] = useState<TabKey>(TabKey.Dashboard);
  const [selectedCourse, setSelectedCourse] = useState<CourseFilter>('ALL');
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [warningStudentId, setWarningStudentId] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Ignore quota errors
    }
  }, [students]);

  const showToast = useCallback(
    (message: string, type: ToastItem['type'] = 'success') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const filteredStudents = useMemo(() => {
    if (selectedCourse === 'ALL') return students;
    return students.filter((s) => s.course === selectedCourse);
  }, [students, selectedCourse]);

  const allAtRiskCount = useMemo(
    () => students.filter((s) => calculatePercentage(s) < 80).length,
    [students]
  );

  const activeWarningStudent = useMemo(
    () => students.find((s) => s.id === warningStudentId) ?? null,
    [students, warningStudentId]
  );

  const handleUpdateStudentStatus = useCallback(
    (studentId: number, newStatus: AttendanceStatus) => {
      setStudents((prev) =>
        prev.map((student) => {
          if (student.id !== studentId) return student;
          const prevStatus = student.todayStatus;
          if (prevStatus === newStatus) return student;

          let nextAttended = student.attended;
          let nextSkill = student.skillScore;

          const wasPresent = countsAsPresent(prevStatus);
          const isNowPresent = countsAsPresent(newStatus);

          if (!wasPresent && isNowPresent) {
            nextAttended = Math.min(student.totalClasses, student.attended + 1);
            nextSkill = Math.min(100, student.skillScore + 4);
          } else if (wasPresent && !isNowPresent) {
            nextAttended = Math.max(0, student.attended - 1);
            nextSkill = Math.max(30, student.skillScore - 5);
          }

          return {
            ...student,
            todayStatus: newStatus,
            attended: nextAttended,
            skillScore: nextSkill,
          };
        })
      );
    },
    []
  );

  const handleMarkAllPresent = useCallback(() => {
    setStudents((prev) =>
      prev.map((student) => {
        if (selectedCourse !== 'ALL' && student.course !== selectedCourse) {
          return student;
        }
        const wasPresent = countsAsPresent(student.todayStatus);
        return {
          ...student,
          todayStatus: AttendanceStatus.Hadir,
          attended: wasPresent
            ? student.attended
            : Math.min(student.totalClasses, student.attended + 1),
          skillScore: wasPresent
            ? student.skillScore
            : Math.min(100, student.skillScore + 4),
        };
      })
    );
    showToast('Semua pelajar bagi kursus dipilih telah ditanda Hadir.');
  }, [selectedCourse, showToast]);

  const handleSaveSession = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      // Ignore storage write error
    }
    showToast(
      'Rekod kehadiran sesi kuliah berjaya disimpan dan diselaraskan ke sistem.'
    );
  }, [students, showToast]);

  const handleSimulateQrScan = useCallback(
    (specificStudentId?: number) => {
      const candidates = filteredStudents.filter(
        (s) => s.todayStatus === AttendanceStatus.TidakHadir
      );
      const target = specificStudentId
        ? candidates.find((s) => s.id === specificStudentId) ?? candidates[0]
        : candidates[0];

      if (target) {
        handleUpdateStudentStatus(target.id, AttendanceStatus.Hadir);
        showToast(
          `Imbasan QR berjaya. ${target.name} (${target.matric}) direkodkan Hadir.`
        );
      } else {
        showToast(
          'Semua pelajar dalam kursus ini telah merekodkan kehadiran bagi sesi semasa.',
          'info'
        );
      }
      setIsQrModalOpen(false);
    },
    [filteredStudents, handleUpdateStudentStatus, showToast]
  );

  const handleConfirmSendWarning = useCallback(
    (studentId: number) => {
      const target = students.find((s) => s.id === studentId);
      const dateStr = new Date().toLocaleDateString('ms-MY', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      setStudents((prev) =>
        prev.map((student) =>
          student.id === studentId
            ? { ...student, warningSent: true, warningSentAt: dateStr }
            : student
        )
      );
      setWarningStudentId(null);
      if (target) {
        showToast(
          `Notis amaran rasmi telah dihantar kepada emel & portal ${target.name}.`
        );
      }
    },
    [students, showToast]
  );

  const handleAddStudent = useCallback(
    ({ name, matric, course }: { name: string; matric: string; course: CourseCode }) => {
      const newStudent: Student = {
        id: Date.now(),
        name,
        matric,
        course,
        attended: 10,
        totalClasses: 10,
        skillScore: 90,
        todayStatus: AttendanceStatus.Hadir,
        warningSent: false,
      };
      setStudents((prev) => [newStudent, ...prev]);
      setIsAddStudentOpen(false);
      showToast(`Pelajar ${name} berjaya didaftarkan ke dalam sistem.`);
    },
    [showToast]
  );

  const handleExportCsv = useCallback(() => {
    exportStudentsToCsv(
      filteredStudents,
      selectedCourse === 'ALL' ? 'semua-kursus' : selectedCourse
    );
    showToast('Fail CSV rekod kehadiran telah dimuat turun.');
  }, [filteredStudents, selectedCourse, showToast]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        atRiskCount={allAtRiskCount}
        onSelectTab={setActiveTab}
        onOpenQrModal={() => setIsQrModalOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeTab={activeTab}
          selectedCourse={selectedCourse}
          onCourseChange={setSelectedCourse}
          onOpenAddStudent={() => setIsAddStudentOpen(true)}
          onExportCsv={handleExportCsv}
        />

        <main className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto flex-1">
          {activeTab === TabKey.Dashboard && (
            <DashboardView
              students={filteredStudents}
              onSwitchTab={setActiveTab}
              onOpenWarningModal={(student) => setWarningStudentId(student.id)}
            />
          )}

          {activeTab === TabKey.Attendance && (
            <AttendanceView
              students={filteredStudents}
              onUpdateStatus={handleUpdateStudentStatus}
              onMarkAllPresent={handleMarkAllPresent}
              onSaveSession={handleSaveSession}
              onOpenQrModal={() => setIsQrModalOpen(true)}
            />
          )}

          {activeTab === TabKey.AtRisk && (
            <AtRiskView
              students={filteredStudents}
              onOpenWarningModal={(student) => setWarningStudentId(student.id)}
            />
          )}
        </main>
      </div>

      <QrCodeModal
        isOpen={isQrModalOpen}
        selectedCourse={selectedCourse}
        students={filteredStudents}
        onClose={() => setIsQrModalOpen(false)}
        onSimulateScan={handleSimulateQrScan}
      />

      <WarningNoticeModal
        student={activeWarningStudent}
        onClose={() => setWarningStudentId(null)}
        onConfirmSend={handleConfirmSendWarning}
      />

      <AddStudentModal
        isOpen={isAddStudentOpen}
        defaultCourse={selectedCourse}
        existingMatrics={students.map((s) => s.matric)}
        onClose={() => setIsAddStudentOpen(false)}
        onAddStudent={handleAddStudent}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
