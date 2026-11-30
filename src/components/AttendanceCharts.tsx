import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import { Student } from '../types/attendance';
import { WEEKLY_HISTORICAL_TREND } from '../data/initialStudents';
import { calculatePercentage } from '../utils/attendanceHelpers';

Chart.register(...registerables);

interface AttendanceChartsProps {
  students: Student[];
  avgAttendance: number;
}

export function WeeklyTrendChart({ avgAttendance }: { avgAttendance: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    chartRef.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10'],
        datasets: [
          {
            label: 'Purata Kehadiran (%)',
            data: [...WEEKLY_HISTORICAL_TREND, avgAttendance],
            borderColor: '#4f46e5',
            backgroundColor: 'rgba(79, 70, 229, 0.08)',
            borderWidth: 2.5,
            tension: 0.35,
            fill: true,
            pointBackgroundColor: '#4f46e5',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 1.5,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
          {
            label: 'Had Minimum IPT (80%)',
            data: Array(10).fill(80),
            borderColor: '#dc2626',
            borderWidth: 1.75,
            borderDash: [6, 5],
            pointRadius: 0,
            fill: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: '#0f172a',
            padding: 10,
            cornerRadius: 8,
            titleFont: { family: 'Plus Jakarta Sans, sans-serif', size: 12 },
            bodyFont: { family: 'DM Sans, sans-serif', size: 12 },
            callbacks: {
              label: (item) => `${item.dataset.label}: ${item.parsed.y}%`,
            },
          },
        },
        scales: {
          y: {
            min: 50,
            max: 100,
            grid: { color: '#f1f5f9' },
            border: { display: false },
            ticks: {
              callback: (val) => `${val}%`,
              color: '#64748b',
              font: { family: 'JetBrains Mono, monospace', size: 11 },
            },
          },
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: '#64748b',
              font: { family: 'DM Sans, sans-serif', size: 11 },
            },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [avgAttendance]);

  return (
    <div className="relative h-64 w-full">
      <canvas ref={canvasRef} aria-label="Carta trend kehadiran mingguan" />
    </div>
  );
}

export function CorrelationChart({ students }: Pick<AttendanceChartsProps, 'students'>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const sampleStudents = students.slice(0, 7);

    chartRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: sampleStudents.map((s) => {
          const parts = s.name.split(' ');
          return parts[0] === 'Muhammad' || parts[0] === 'Siti' || parts[0] === 'Nurul'
            ? parts.slice(0, 2).join(' ')
            : parts[0];
        }),
        datasets: [
          {
            label: 'Kehadiran (%)',
            data: sampleStudents.map((s) => calculatePercentage(s)),
            backgroundColor: '#4f46e5',
            borderRadius: 5,
            barPercentage: 0.72,
          },
          {
            label: 'Penguasaan Kemahiran (%)',
            data: sampleStudents.map((s) => s.skillScore),
            backgroundColor: '#16a34a',
            borderRadius: 5,
            barPercentage: 0.72,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              boxHeight: 12,
              useBorderRadius: true,
              borderRadius: 3,
              color: '#475569',
              font: { family: 'DM Sans, sans-serif', size: 11 },
            },
          },
          tooltip: {
            backgroundColor: '#0f172a',
            padding: 10,
            cornerRadius: 8,
            titleFont: { family: 'Plus Jakarta Sans, sans-serif', size: 12 },
            bodyFont: { family: 'DM Sans, sans-serif', size: 12 },
            callbacks: {
              label: (item) => `${item.dataset.label}: ${item.parsed.y}%`,
            },
          },
        },
        scales: {
          y: {
            min: 0,
            max: 100,
            grid: { color: '#f1f5f9' },
            border: { display: false },
            ticks: {
              callback: (val) => `${val}%`,
              color: '#64748b',
              font: { family: 'JetBrains Mono, monospace', size: 11 },
            },
          },
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: '#64748b',
              font: { family: 'DM Sans, sans-serif', size: 11 },
            },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [students]);

  return (
    <div className="relative h-64 w-full">
      <canvas ref={canvasRef} aria-label="Carta perbandingan kehadiran dan penguasaan kemahiran" />
    </div>
  );
}
