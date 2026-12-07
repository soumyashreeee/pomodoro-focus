import { describe, expect, it } from 'vitest';
import { sanitizeState } from './storage';

describe('saved state', () => {
  it('drops nonsense and keeps a finished sitting', () => {
    const state = sanitizeState({
      version: 1,
      settings: { focusMinutes: 999, previewShort: 'yes', chimeEnabled: false, ambience: { rain: { on: true, volume: 2 } } },
      tasks: [
        { id: 'ok', title: '  Mend the gate  ', createdAt: 10, completed: false },
        { id: 'blank', title: '   ' },
        { nope: true },
      ],
      sessions: [
        { id: 'real', taskId: 'ok', taskTitle: 'Mend the gate', startedAt: 0, endedAt: 50_000, durationMs: 25 * 60_000 },
        { id: 'empty', durationMs: 0, endedAt: 10 },
      ],
      timer: { phase: 'shortBreak', status: 'paused', remainingMs: 60_000, plannedMs: 5 * 60_000, focusCompletedInCycle: 2 },
      selectedTaskId: 'ok',
    });

    expect(state.settings.focusMinutes).toBe(120);
    expect(state.settings.previewShort).toBe(false);
    expect(state.settings.chimeEnabled).toBe(false);
    expect(state.settings.ambience.rain).toEqual({ on: true, volume: 1 });
    expect(state.tasks.map((task) => task.title)).toEqual(['Mend the gate']);
    expect(state.sessions).toHaveLength(1);
    expect(state.selectedTaskId).toBe('ok');
    expect(state.timer.phase).toBe('shortBreak');
    expect(state.timer.status).toBe('paused');
    expect(state.timer.focusCompletedInCycle).toBe(2);
  });

  it('falls back when the cupboard is empty', () => {
    const state = sanitizeState(null);
    expect(state.timer.phase).toBe('focus');
    expect(state.timer.remainingMs).toBe(25 * 60_000);
    expect(state.tasks).toEqual([]);
  });
});
