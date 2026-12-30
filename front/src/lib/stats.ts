import type { Commitment, Habit } from '../types';
import { addDays, getDaysUntil, getTodayKey, toDateKey } from './dates';

export function getNextCommitmentDeadline(commitments: Commitment[]): {
  commitment: Commitment;
  daysLeft: number;
} | null {
  const candidates = commitments
    .filter((c) => c.status === 'en_curso' && Boolean(c.targetDate))
    .map((c) => ({
      commitment: c,
      daysLeft: getDaysUntil(c.targetDate as string),
    }))
    .sort((a, b) => a.daysLeft - b.daysLeft);

  if (candidates.length === 0) return null;

  const upcoming = candidates.find((item) => item.daysLeft >= 0);
  return upcoming ?? candidates[candidates.length - 1];
}

export function getCommitmentProgress(commitment: Commitment): {
  completed: number;
  total: number;
  percent: number;
} {
  const total = commitment.subGoals.length;
  if (total === 0) {
    return {
      completed: 0,
      total: 0,
      percent: commitment.status === 'completado' ? 100 : 0,
    };
  }
  const completed = commitment.subGoals.filter((s) => s.completed).length;
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

export function getNextSubGoal(commitment: Commitment) {
  return [...commitment.subGoals]
    .sort((a, b) => a.order - b.order)
    .find((s) => !s.completed);
}

/**
 * Calcula la racha actual de días cumplidos (o sin recaída para hábitos malos).
 * Si hoy aún no está marcado, permite continuar contando desde ayer para no penalizar
 * antes de terminar el día.
 */
export function getHabitStreak(habit: Habit): number {
  const today = new Date();
  const todayKey = toDateKey(today);
  const todayStatus = habit.logs[todayKey];

  let cursor = today;
  if (todayStatus === 'recaida') {
    return 0;
  }
  if (!todayStatus) {
    cursor = addDays(today, -1);
  }

  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const key = toDateKey(cursor);
    if (habit.logs[key] === 'cumplido') {
      streak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function getHabitRollingRate(habit: Habit, days = 14): {
  completed: number;
  relapses: number;
  rate: number;
} {
  const today = new Date();
  let completed = 0;
  let relapses = 0;

  for (let i = 0; i < days; i++) {
    const key = toDateKey(addDays(today, -i));
    if (habit.logs[key] === 'cumplido') completed += 1;
    if (habit.logs[key] === 'recaida') relapses += 1;
  }

  const denominator = habit.type === 'bueno' ? Math.max(1, Math.round((habit.targetPerWeek / 7) * days)) : days;
  const rate = Math.min(100, Math.round((completed / denominator) * 100));
  return { completed, relapses, rate };
}

export function getHabitWeekCount(habit: Habit, weekDates: Date[]): {
  completed: number;
  relapses: number;
} {
  let completed = 0;
  let relapses = 0;
  for (const date of weekDates) {
    const status = habit.logs[toDateKey(date)];
    if (status === 'cumplido') completed += 1;
    if (status === 'recaida') relapses += 1;
  }
  return { completed, relapses };
}

export function getTodayHabitsSummary(habits: Habit[]) {
  const todayKey = getTodayKey();
  const good = habits.filter((h) => h.type === 'bueno');
  const bad = habits.filter((h) => h.type === 'malo');

  const goodDone = good.filter((h) => h.logs[todayKey] === 'cumplido').length;
  const badClean = bad.filter((h) => h.logs[todayKey] === 'cumplido').length;
  const badRelapsed = bad.filter((h) => h.logs[todayKey] === 'recaida').length;

  return {
    goodTotal: good.length,
    goodDone,
    badTotal: bad.length,
    badClean,
    badRelapsed,
    totalDone: goodDone + badClean,
    totalHabits: habits.length,
  };
}
