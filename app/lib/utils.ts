import { format } from 'date-fns';
import { SignalKey } from './types';

export function formatDate(ts: number, short = false): string {
  const d = new Date(ts);
  if (short) return format(d, 'dd MMM');
  return format(d, 'dd MMM yyyy');
}

export function formatShortDate(ts: number): string {
  return format(new Date(ts), 'dd MMM');
}

export function scoreToLabel(score: number): string {
  if (score > 0.72) return 'HIGH';
  if (score > 0.42) return 'MEDIUM';
  return 'LOW';
}

export function scoreToColor(score: number): string {
  if (score > 0.72) return '#e11d48';
  if (score > 0.42) return '#f59e0b';
  return '#14b8a6';
}

export function signalColor(key: SignalKey): string {
  switch (key) {
    case 'wastewater': return '#14b8a6';
    case 'cases': return '#3b82f6';
    case 'ed': return '#8b5cf6';
    case 'pbs': return '#f59e0b';
    case 'symptom': return '#ec4899';
  }
}

export function signalLabel(key: SignalKey): string {
  switch (key) {
    case 'wastewater': return 'Wastewater';
    case 'cases': return 'Notifiable Cases';
    case 'ed': return 'ED Presentations';
    case 'pbs': return 'PBS Dispensing';
    case 'symptom': return 'Symptom Reports';
  }
}

export function downloadJSON(data: any, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadCSV(text: string, filename: string) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadText(text: string, filename: string, mime = 'text/plain') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
