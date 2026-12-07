import type { SessionRecord, Task } from '../types';

export function startOfDay(ms: number): number {
  const date = new Date(ms);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function addDays(dayStart: number, days: number): number {
  const date = new Date(dayStart);
  date.setDate(date.getDate() + days);
  return date.getTime();
}

/** Monday 00:00 in the local timezone. */
export function startOfWeek(ms: number): number {
  const start = new Date(startOfDay(ms));
  const weekday = start.getDay();
  const fromMonday = weekday === 0 ? 6 : weekday - 1;
  start.setDate(start.getDate() - fromMonday);
  return start.getTime();
}

function daySerial(ms: number): number {
  const date = new Date(ms);
  return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}

export function focusDays(sessions: SessionRecord[]): Set<number> {
  return new Set(sessions.map((session) => daySerial(session.endedAt)));
}

export function sumFocusBetween(sessions: SessionRecord[], from: number, to: number): number {
  return sessions.reduce((total, session) => {
    if (session.endedAt >= from && session.endedAt < to) return total + session.durationMs;
    return total;
  }, 0);
}

export function currentStreak(sessions: SessionRecord[], now: number): number {
  const days = focusDays(sessions);
  if (days.size === 0) return 0;
  let cursor = daySerial(now);
  if (!days.has(cursor)) cursor -= 1;
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

export function bestStreak(sessions: SessionRecord[]): number {
  const sorted = [...focusDays(sessions)].sort((a, b) => a - b);
  if (sorted.length === 0) return 0;
  let best = 1;
  let run = 1;
  for (let index = 1; index < sorted.length; index += 1) {
    const gap = sorted[index] - sorted[index - 1];
    if (gap === 1) {
      run += 1;
      best = Math.max(best, run);
    } else if (gap > 1) {
      run = 1;
    }
  }
  return best;
}

export interface DayBar {
  label: string;
  ms: number;
  isToday: boolean;
}

export function lastSevenDays(sessions: SessionRecord[], now: number): DayBar[] {
  const today = startOfDay(now);
  const bars: DayBar[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const from = addDays(today, -offset);
    const to = addDays(from, 1);
    bars.push({
      label: new Date(from).toLocaleDateString(undefined, { weekday: 'short' }),
      ms: sumFocusBetween(sessions, from, to),
      isToday: offset === 0,
    });
  }
  return bars;
}

export interface TaskStat {
  key: string;
  title: string;
  count: number;
  ms: number;
}

export function statsByTask(sessions: SessionRecord[], tasks: Task[]): TaskStat[] {
  const map = new Map<string, TaskStat>();
  for (const session of sessions) {
    const key = session.taskId ?? 'untended';
    const task = session.taskId ? tasks.find((item) => item.id === session.taskId) : undefined;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
      existing.ms += session.durationMs;
      if (task) existing.title = task.title;
    } else {
      map.set(key, {
        key,
        title: task?.title ?? session.taskTitle ?? 'Untended sittings',
        count: 1,
        ms: session.durationMs,
      });
    }
  }
  return [...map.values()].sort((a, b) => b.ms - a.ms || b.count - a.count);
}

export interface LedgerSummary {
  todayMs: number;
  todayCount: number;
  weekMs: number;
  weekCount: number;
  currentStreak: number;
  bestStreak: number;
  days: DayBar[];
  tasks: TaskStat[];
}

export function summarize(sessions: SessionRecord[], tasks: Task[], now: number): LedgerSummary {
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const week = startOfWeek(now);
  const weekEnd = addDays(week, 7);
  const todaySessions = sessions.filter((session) => session.endedAt >= today && session.endedAt < tomorrow);
  const weekSessions = sessions.filter((session) => session.endedAt >= week && session.endedAt < weekEnd);
  return {
    todayMs: todaySessions.reduce((total, session) => total + session.durationMs, 0),
    todayCount: todaySessions.length,
    weekMs: weekSessions.reduce((total, session) => total + session.durationMs, 0),
    weekCount: weekSessions.length,
    currentStreak: currentStreak(sessions, now),
    bestStreak: bestStreak(sessions),
    days: lastSevenDays(sessions, now),
    tasks: statsByTask(sessions, tasks),
  };
}
