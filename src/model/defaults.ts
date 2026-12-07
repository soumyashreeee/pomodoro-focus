import type { AppState, Settings } from '../types';
import { DEFAULT_AMBIENCE, phaseDuration } from './duration';

export const DEFAULT_SETTINGS: Settings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
  chimeEnabled: true,
  previewShort: false,
  ambience: {
    fire: { ...DEFAULT_AMBIENCE.fire },
    rain: { ...DEFAULT_AMBIENCE.rain },
    tavern: { ...DEFAULT_AMBIENCE.tavern },
  },
};

export function createInitialState(settings: Settings = DEFAULT_SETTINGS): AppState {
  const plannedMs = phaseDuration(settings, 'focus');
  return {
    settings,
    tasks: [],
    sessions: [],
    selectedTaskId: null,
    timer: {
      phase: 'focus',
      status: 'idle',
      remainingMs: plannedMs,
      endsAt: null,
      focusCompletedInCycle: 0,
      plannedMs,
      segmentStartedAt: null,
    },
  };
}
