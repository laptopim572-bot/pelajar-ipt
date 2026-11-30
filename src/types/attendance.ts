export enum AttendanceStatus {
  Hadir = 'Hadir',
  Lewat = 'Lewat',
  MC = 'MC',
  TidakHadir = 'Tidak Hadir',
}

export enum TabKey {
  Dashboard = 'dashboard',
  Attendance = 'attendance',
  AtRisk = 'at-risk',
}

export type CourseCode = 'CSF3102' | 'DBM2043' | 'CSC1104';

export type CourseFilter = 'ALL' | CourseCode;

export interface Student {
  id: number;
  name: string;
  matric: string;
  course: CourseCode;
  attended: number;
  totalClasses: number;
  skillScore: number;
  todayStatus: AttendanceStatus;
  warningSent: boolean;
  warningSentAt?: string;
}

export interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}
