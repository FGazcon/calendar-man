const MONTHS_LONG = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const MONTHS_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

const WEEKDAYS_LONG = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
];

const WEEKDAYS_SHORT = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
const WEEKDAYS_MED = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfWeekMonday(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Dom, 1=Lun
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function getWeekDates(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

export function formatLongDate(date: Date): string {
  const weekday = WEEKDAYS_LONG[date.getDay()];
  const capWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${capWeekday}, ${date.getDate()} de ${MONTHS_LONG[date.getMonth()]} de ${date.getFullYear()}`;
}

export function formatShortDate(key?: string): string {
  if (!key) return '';
  const date = fromDateKey(key);
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`;
}

export function getDaysUntil(dateKey: string): number {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = fromDateKey(dateKey);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function formatWeekRange(weekStart: Date): string {
  const end = addDays(weekStart, 6);
  if (weekStart.getMonth() === end.getMonth()) {
    return `${weekStart.getDate()}–${end.getDate()} ${MONTHS_SHORT[end.getMonth()]} ${end.getFullYear()}`;
  }
  return `${weekStart.getDate()} ${MONTHS_SHORT[weekStart.getMonth()]} – ${end.getDate()} ${MONTHS_SHORT[end.getMonth()]}`;
}

export function formatMonthYear(year: number, monthIndex: number): string {
  const name = MONTHS_LONG[monthIndex];
  return `${name.charAt(0).toUpperCase() + name.slice(1)} ${year}`;
}

export function getWeekdayInitial(date: Date): string {
  return WEEKDAYS_SHORT[date.getDay()];
}

export function getWeekdayShort(date: Date): string {
  return WEEKDAYS_MED[date.getDay()];
}

export function getMonthCalendarDays(year: number, monthIndex: number): Array<Date | null> {
  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // lunes primero
  const cells: Array<Date | null> = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let day = 1; day <= lastDay.getDate(); day++) {
    cells.push(new Date(year, monthIndex, day));
  }
  return cells;
}

export function getYearCountdown(activeYear: number): {
  mode: 'upcoming' | 'current' | 'past';
  label: string;
  sublabel: string;
  progressPercent: number;
  dayNumber: number;
  totalDays: number;
} {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(activeYear, 0, 1);
  const end = new Date(activeYear + 1, 0, 1);
  const totalDays = Math.round((end.getTime() - start.getTime()) / 86_400_000);

  if (today < start) {
    const daysUntil = Math.round((start.getTime() - today.getTime()) / 86_400_000);
    return {
      mode: 'upcoming',
      label: daysUntil === 1 ? 'Falta 1 día' : `Faltan ${daysUntil} días`,
      sublabel: `para iniciar ${activeYear}`,
      progressPercent: 0,
      dayNumber: 0,
      totalDays,
    };
  }

  if (today >= end) {
    return {
      mode: 'past',
      label: `Ciclo ${activeYear} cerrado`,
      sublabel: `${totalDays} días registrados`,
      progressPercent: 100,
      dayNumber: totalDays,
      totalDays,
    };
  }

  const dayNumber = Math.floor((today.getTime() - start.getTime()) / 86_400_000) + 1;
  const remaining = totalDays - dayNumber;
  const progressPercent = Math.round((dayNumber / totalDays) * 100);
  return {
    mode: 'current',
    label: `Día ${dayNumber} de ${totalDays}`,
    sublabel: remaining === 1 ? 'Queda 1 día del año' : `Quedan ${remaining} días`,
    progressPercent,
    dayNumber,
    totalDays,
  };
}

export function createId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
