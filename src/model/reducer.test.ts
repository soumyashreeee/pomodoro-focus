import { describe, expect, it } from 'vitest';
import { createInitialState } from './defaults';
import { PREVIEW_MS } from './duration';
import { reduce } from './reducer';

const start = new Date(2026, 11, 7, 9, 0, 0).getTime();

describe('timer reducer', () => {
  it('records a finished focus sitting and offers second breakfast', () => {
    let state = reduce(createInitialState(), { type: 'ADD_TASK', id: 'letter', title: 'Write a letter', now: start });
    state = reduce(state, { type: 'START', now: start });
    state = reduce(state, { type: 'COMPLETE', id: 's1', now: start + state.timer.plannedMs });

    expect(state.sessions).toHaveLength(1);
    expect(state.sessions[0]).toMatchObject({
      taskId: 'letter',
      taskTitle: 'Write a letter',
      durationMs: 25 * 60_000,
    });
    expect(state.timer.phase).toBe('shortBreak');
    expect(state.timer.status).toBe('idle');
    expect(state.timer.focusCompletedInCycle).toBe(1);
    expect(state.timer.remainingMs).toBe(5 * 60_000);
  });

  it('opens a long lie-down on the fourth sitting and does not count a paused timer', () => {
    let state = createInitialState();
    for (let index = 0; index < 3; index += 1) {
      state = reduce(state, { type: 'START', now: start + index });
      state = reduce(state, { type: 'COMPLETE', id: `s${index}`, now: start + index + 10 });
      expect(state.timer.phase).toBe('shortBreak');
      state = reduce(state, { type: 'SKIP_BREAK', now: start + index + 11 });
    }
    state = reduce(state, { type: 'START', now: start + 100 });
    state = reduce(state, { type: 'PAUSE', now: start + 200 });
    const paused = reduce(state, { type: 'COMPLETE', id: 'nope', now: start + 200 });
    expect(paused.sessions).toHaveLength(3);
    expect(paused.timer.status).toBe('paused');

    state = reduce(paused, { type: 'START', now: start + 300 });
    state = reduce(state, { type: 'COMPLETE', id: 's4', now: start + 400 });
    expect(state.sessions).toHaveLength(4);
    expect(state.timer.phase).toBe('longBreak');
    expect(state.timer.focusCompletedInCycle).toBe(0);
    expect(state.timer.remainingMs).toBe(15 * 60_000);
  });

  it('pauses without crediting the sitting and resumes the same clock', () => {
    let state = reduce(createInitialState(), { type: 'START', now: 5_000 });
    state = reduce(state, { type: 'PAUSE', now: 65_000 });
    expect(state.sessions).toHaveLength(0);
    expect(state.timer.status).toBe('paused');
    expect(state.timer.remainingMs).toBe(25 * 60_000 - 60_000);
    const startedAt = state.timer.segmentStartedAt;
    state = reduce(state, { type: 'START', now: 90_000 });
    expect(state.timer.status).toBe('running');
    expect(state.timer.endsAt).toBe(90_000 + (25 * 60_000 - 60_000));
    expect(state.timer.segmentStartedAt).toBe(startedAt);
  });

  it('applies new lengths to an idle clock and keeps a running one', () => {
    let state = reduce(createInitialState(), { type: 'PATCH_SETTINGS', patch: { focusMinutes: 50 } });
    expect(state.timer.remainingMs).toBe(50 * 60_000);
    state = reduce(state, { type: 'START', now: 10 });
    const endsAt = state.timer.endsAt;
    state = reduce(state, { type: 'PATCH_SETTINGS', patch: { focusMinutes: 10, previewShort: true } });
    expect(state.timer.endsAt).toBe(endsAt);
    expect(state.timer.plannedMs).toBe(50 * 60_000);
    expect(state.settings.previewShort).toBe(true);
  });

  it('uses a few seconds for a garden-stroll preview', () => {
    const state = reduce(createInitialState(), { type: 'PATCH_SETTINGS', patch: { previewShort: true } });
    expect(state.timer.plannedMs).toBe(PREVIEW_MS.focus);
    expect(state.timer.remainingMs).toBe(PREVIEW_MS.focus);
  });

  it('does not count a reset or a skipped break', () => {
    let state = reduce(createInitialState(), { type: 'START', now: start });
    state = reduce(state, { type: 'RESET_TIMER' });
    expect(state.sessions).toHaveLength(0);
    expect(state.timer.status).toBe('idle');
    expect(state.timer.remainingMs).toBe(25 * 60_000);

    state = reduce(state, { type: 'START', now: start });
    state = reduce(state, { type: 'COMPLETE', id: 's', now: start + 1 });
    expect(state.timer.phase).toBe('shortBreak');
    state = reduce(state, { type: 'SKIP_BREAK', now: start + 2 });
    expect(state.timer.phase).toBe('focus');
    expect(state.sessions).toHaveLength(1);
    expect(reduce(state, { type: 'SKIP_BREAK', now: start + 3 }).timer.phase).toBe('focus');
    const ready = reduce(
      reduce(createInitialState(), { type: 'START', now: start }),
      { type: 'COMPLETE', id: 'again', now: start + 5 },
    );
    const back = reduce(ready, { type: 'READY', now: start + 6 });
    expect(back.timer.phase).toBe('focus');
    expect(back.timer.status).toBe('running');
    expect(back.sessions).toHaveLength(1);
  });

  it('tags the selected errand and clears it once the errand is done', () => {
    let state = reduce(createInitialState(), { type: 'ADD_TASK', id: 'beans', title: '  Weed the beans  ', now: start });
    expect(state.tasks[0].title).toBe('Weed the beans');
    expect(state.selectedTaskId).toBe('beans');
    state = reduce(state, { type: 'TOGGLE_TASK', id: 'beans', now: start + 1 });
    expect(state.tasks[0].completed).toBe(true);
    expect(state.selectedTaskId).toBeNull();
    state = reduce(state, { type: 'SELECT_TASK', id: 'beans' });
    expect(state.selectedTaskId).toBeNull();
  });

  it('clamps odd settings', () => {
    const state = reduce(createInitialState(), {
      type: 'PATCH_SETTINGS',
      patch: { focusMinutes: 500, sessionsBeforeLongBreak: 1, shortBreakMinutes: 0 },
    });
    expect(state.settings.focusMinutes).toBe(120);
    expect(state.settings.shortBreakMinutes).toBe(1);
    expect(state.settings.sessionsBeforeLongBreak).toBe(2);
  });
});
