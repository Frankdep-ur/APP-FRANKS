/**
 * Formatação de datas em pt-BR sem depender de Intl (comportamento idêntico
 * em Android, iOS e web).
 */

const WEEKDAYS_SHORT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const WEEKDAYS_LONG = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MONTHS_LONG = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const pad = (n: number) => String(n).padStart(2, '0');
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  );
}

/** Diferença em dias de calendário (b - a). */
export function dayDiff(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86_400_000);
}

export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** "Hoje", "Amanhã" ou "Sáb, 19 dez". */
export function formatDayLabel(date: Date | string, now: Date = new Date()): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const diff = dayDiff(now, d);
  if (diff === 0) return 'Hoje';
  if (diff === 1) return 'Amanhã';
  if (diff === -1) return 'Ontem';
  return `${capitalize(WEEKDAYS_SHORT[d.getDay()])}, ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

/** "Hoje · 20:30" / "Sáb, 19 dez · 20:30". */
export function formatEventDateTime(date: Date | string, now: Date = new Date()): string {
  return `${formatDayLabel(date, now)} · ${formatTime(date)}`;
}

/** "sábado, 19 de dez" — usado em textos corridos. */
export function formatLongDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${WEEKDAYS_LONG[d.getDay()]}, ${d.getDate()} de ${MONTHS_SHORT[d.getMonth()]}`;
}

/** "17 Dez" — cards compactos. */
export function formatShortDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${d.getDate()} ${capitalize(MONTHS_SHORT[d.getMonth()])}`;
}

/** "17 de dezembro" — destaque em convites. */
export function formatFullDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return `${d.getDate()} de ${MONTHS_LONG[d.getMonth()]}`;
}

/** "Quinta-feira" (ou "Sábado"), com "Hoje"/"Amanhã" quando couber. */
export function formatWeekday(date: Date | string, now: Date = new Date()): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const diff = dayDiff(now, d);
  if (diff === 0) return 'Hoje';
  if (diff === 1) return 'Amanhã';
  const name = WEEKDAYS_LONG[d.getDay()];
  return capitalize(d.getDay() === 0 || d.getDay() === 6 ? name : `${name}-feira`);
}

/** Rótulos curtos para seletor de datas: { top: 'Sáb', bottom: '19/12' }. */
export function formatDateChip(date: Date, now: Date = new Date()): { top: string; bottom: string } {
  const diff = dayDiff(now, date);
  const top = diff === 0 ? 'Hoje' : diff === 1 ? 'Amanhã' : capitalize(WEEKDAYS_SHORT[date.getDay()]);
  return { top, bottom: `${pad(date.getDate())}/${pad(date.getMonth() + 1)}` };
}

/** "agora", "5 min", "3 h", "2 d". */
export function formatTimeAgo(date: Date | string, now: Date = new Date()): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const seconds = Math.max(0, Math.round((now.getTime() - d.getTime()) / 1000));
  if (seconds < 60) return 'agora';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.round(hours / 24);
  return `${days} d`;
}

/** Combina um dia com um horário "HH:mm". */
export function combineDateAndTime(day: Date, time: string): Date {
  const [h, m] = time.split(':').map(Number);
  const d = startOfDay(day);
  d.setHours(h, m, 0, 0);
  return d;
}
