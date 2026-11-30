import { AttendanceStatus, Student } from '../types/attendance';

export interface StatusMeta {
  label: string;
  textColor: string;
  barColor: string;
  tier: 'excellent' | 'satisfactory' | 'warning' | 'critical';
}

export function calculatePercentage(student: Student): number {
  if (student.totalClasses <= 0) return 0;
  return Math.round((student.attended / student.totalClasses) * 100);
}

export function countsAsPresent(status: AttendanceStatus): boolean {
  return (
    status === AttendanceStatus.Hadir ||
    status === AttendanceStatus.Lewat ||
    status === AttendanceStatus.MC
  );
}

export function getStatusMeta(pct: number): StatusMeta {
  if (pct >= 85) {
    return {
      label: 'Cemerlang (Konsisten)',
      textColor: 'text-emerald-700',
      barColor: 'bg-emerald-600',
      tier: 'excellent',
    };
  }
  if (pct >= 80) {
    return {
      label: 'Memuaskan (Minimum)',
      textColor: 'text-amber-700',
      barColor: 'bg-amber-500',
      tier: 'satisfactory',
    };
  }
  if (pct >= 70) {
    return {
      label: 'Amaran 1 (<80%)',
      textColor: 'text-orange-700',
      barColor: 'bg-orange-500',
      tier: 'warning',
    };
  }
  return {
    label: 'Kritikal · Halang Peperiksaan',
    textColor: 'text-rose-700',
    barColor: 'bg-rose-600',
    tier: 'critical',
  };
}

export function exportStudentsToCsv(students: Student[], courseLabel: string): void {
  const headers = [
    'No. Matrik',
    'Nama Pelajar',
    'Kursus',
    'Hadir (Sesi)',
    'Jumlah Kuliah',
    'Peratus Kehadiran (%)',
    'Skor Kemahiran (%)',
    'Status Sesi Semasa',
    'Status Disiplin',
    'Notis Amaran Dihantar',
  ];

  const escapeCell = (val: string | number) => {
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = students.map((student) => {
    const pct = calculatePercentage(student);
    const meta = getStatusMeta(pct);
    return [
      student.matric,
      student.name,
      student.course,
      student.attended,
      student.totalClasses,
      pct,
      student.skillScore,
      student.todayStatus,
      meta.label,
      student.warningSent ? 'Ya' : 'Tidak',
    ]
      .map(escapeCell)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.map(escapeCell).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const sanitizedCourse = courseLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.setAttribute('download', `e-hadir-ipt-${sanitizedCourse}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
