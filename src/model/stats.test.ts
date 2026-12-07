import { describe, expect, it } from 'vitest';
import type { SessionRecord, Task } from '../types';
import { bestStreak, currentStreak, startOfWeek, summarize } from './stats';

function sitting(at: number, extras: Partial<SessionRecord> = {}): SessionRecord {
  return {
    id: `s-${at}`,
    taskId: null,
    taskTitle: null,
    startedAt: at - 25 * 60_000,
    endedAt: at,
    durationMs: 25 * 60_000,
    ...extras,
  };
}

describe('streaks and ledger', () => {
  const today = new Date(2026, 11, 7, 15, 0, 0).getTime();
  const yesterday = new Date(2026, 11, 6, 18, 0, 0).getTime();
  const twoAgo = new Date(2026, 11, 5, 11, 0, 0).getTime();
  const fourAgo = new Date(2026, 11, 3, 11, 0, 0).getTime();

  it('keeps a streak alive through yesterday and stops at a gap', () => {
    expect(currentStreak([], today)).toBe(0);
    expect(currentStreak([sitting(yesterday)], today)).toBe(1);
    expect(currentStreak([sitting(twoAgo), sitting(yesterday)], today)).toBe(2);
    expect(currentStreak([sitting(yesterday), sitting(today)], today)).toBe(2);
    expect(currentStreak([sitting(twoAgo)], today)).toBe(0);
    expect(bestStreak([sitting(fourAgo), sitting(twoAgo), sitting(yesterday), sitting(today)])).toBe(3);
  });

  it('totals today and this week, and groups sittings by errand', () => {
    expect(new Date(startOfWeek(today)).getDay()).toBe(1);
    const tasks: Task[] = [
      { id: 'beans', title: 'Weed the beans', createdAt: 0, completed: false, completedAt: null },
    ];
    const sessions = [
      sitting(yesterday, { taskId: 'beans', taskTitle: 'Weed the beans' }),
      sitting(today, { id: 'today-beans', taskId: 'beans', taskTitle: 'Old name' }),
      sitting(today + 60_000, { id: 'today-free', durationMs: 10 * 60_000 }),
    ];
    const summary = summarize(sessions, tasks, today);
    expect(summary.todayCount).toBe(2);
    expect(summary.todayMs).toBe(35 * 60_000);
    expect(summary.weekCount).toBe(2);
    expect(summary.weekMs).toBe(35 * 60_000);
    expect(summary.days.at(-1)).toMatchObject({ isToday: true, ms: 35 * 60_000 });
    expect(summary.days.filter((day) => day.ms > 0)).toHaveLength(2);
    expect(summary.tasks[0]).toMatchObject({ key: 'beans', title: 'Weed the beans', count: 2, ms: 50 * 60_000 });
    expect(summary.tasks[1]).toMatchObject({ key: 'untended', title: 'Untended sittings', count: 1 });
  });
});
