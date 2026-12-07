import type { AppState, Phase, SessionRecord, Settings, Task, TimerState, TimerStatus } from '../types';
import { createInitialState, DEFAULT_SETTINGS } from './defaults';
import { clampSettings, phaseDuration } from './duration';

export const STORAGE_KEY = 'burrow-state-v1';

const PHASES: Phase[] = ['focus', 'shortBreak', 'longBreak'];
const STATUSES: TimerStatus[] = ['idle', 'running', 'paused'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function sanitizeSettings(value: unknown): Settings {
  if (!isRecord(value)) return DEFAULT_SETTINGS;
  const ambience = isRecord(value.ambience) ? value.ambience : {};
  const channel = (key: 'fire' | 'rain' | 'tavern', fallback: Settings['ambience']['fire']) => {
    const raw = ambience[key];
    if (!isRecord(raw)) return { ...fallback };
    return {
      on: raw.on === true,
      volume: typeof raw.volume === 'number' ? raw.volume : fallback.volume,
    };
  };
  return clampSettings({
    focusMinutes: numberOr(value.focusMinutes, DEFAULT_SETTINGS.focusMinutes),
    shortBreakMinutes: numberOr(value.shortBreakMinutes, DEFAULT_SETTINGS.shortBreakMinutes),
    longBreakMinutes: numberOr(value.longBreakMinutes, DEFAULT_SETTINGS.longBreakMinutes),
    sessionsBeforeLongBreak: numberOr(value.sessionsBeforeLongBreak, DEFAULT_SETTINGS.sessionsBeforeLongBreak),
    chimeEnabled: value.chimeEnabled !== false,
    previewShort: value.previewShort === true,
    ambience: {
      fire: channel('fire', DEFAULT_SETTINGS.ambience.fire),
      rain: channel('rain', DEFAULT_SETTINGS.ambience.rain),
      tavern: channel('tavern', DEFAULT_SETTINGS.ambience.tavern),
    },
  });
}

function sanitizeTasks(value: unknown): Task[] {
  if (!Array.isArray(value)) return [];
  const tasks: Task[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    if (typeof item.id !== 'string' || typeof item.title !== 'string') continue;
    const title = item.title.trim().slice(0, 80);
    if (!title) continue;
    const completed = item.completed === true;
    tasks.push({
      id: item.id,
      title,
      createdAt: numberOr(item.createdAt, 0),
      completed,
      completedAt: completed ? numberOr(item.completedAt, 0) : null,
    });
    if (tasks.length >= 200) break;
  }
  return tasks;
}

function sanitizeSessions(value: unknown): SessionRecord[] {
  if (!Array.isArray(value)) return [];
  const sessions: SessionRecord[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    if (typeof item.id !== 'string') continue;
    const durationMs = numberOr(item.durationMs, 0);
    const endedAt = numberOr(item.endedAt, 0);
    if (durationMs <= 0 || endedAt <= 0) continue;
    sessions.push({
      id: item.id,
      taskId: typeof item.taskId === 'string' ? item.taskId : null,
      taskTitle: typeof item.taskTitle === 'string' ? item.taskTitle.slice(0, 80) : null,
      startedAt: numberOr(item.startedAt, endedAt - durationMs),
      endedAt,
      durationMs,
    });
  }
  return sessions.slice(-2000);
}

function sanitizeTimer(value: unknown, settings: Settings): TimerState {
  const phase: Phase = isRecord(value) && PHASES.includes(value.phase as Phase) ? (value.phase as Phase) : 'focus';
  const plannedFallback = phaseDuration(settings, phase);
  const plannedMs = isRecord(value) ? Math.max(1000, numberOr(value.plannedMs, plannedFallback)) : plannedFallback;
  const idle: TimerState = {
    phase,
    status: 'idle',
    remainingMs: plannedFallback,
    endsAt: null,
    focusCompletedInCycle: 0,
    plannedMs: plannedFallback,
    segmentStartedAt: null,
  };
  if (!isRecord(value)) return idle;
  const status: TimerStatus = STATUSES.includes(value.status as TimerStatus) ? (value.status as TimerStatus) : 'idle';
  const cycle = Math.max(0, Math.min(settings.sessionsBeforeLongBreak, Math.round(numberOr(value.focusCompletedInCycle, 0))));
  if (status === 'idle') {
    return { ...idle, focusCompletedInCycle: cycle };
  }
  const remainingMs = Math.min(plannedMs, Math.max(0, numberOr(value.remainingMs, plannedMs)));
  const segmentStartedAt = typeof value.segmentStartedAt === 'number' ? value.segmentStartedAt : null;
  if (status === 'paused') {
    if (remainingMs <= 0) return { ...idle, focusCompletedInCycle: cycle };
    return {
      phase,
      status: 'paused',
      remainingMs,
      endsAt: null,
      focusCompletedInCycle: cycle,
      plannedMs,
      segmentStartedAt,
    };
  }
  const endsAt = typeof value.endsAt === 'number' && Number.isFinite(value.endsAt) ? value.endsAt : null;
  if (endsAt === null) {
    return {
      phase,
      status: 'paused',
      remainingMs: remainingMs > 0 ? remainingMs : plannedMs,
      endsAt: null,
      focusCompletedInCycle: cycle,
      plannedMs,
      segmentStartedAt,
    };
  }
  return {
    phase,
    status: 'running',
    remainingMs,
    endsAt,
    focusCompletedInCycle: cycle,
    plannedMs,
    segmentStartedAt,
  };
}

export function sanitizeState(value: unknown): AppState {
  if (!isRecord(value)) return createInitialState();
  const settings = sanitizeSettings(value.settings);
  const tasks = sanitizeTasks(value.tasks);
  const sessions = sanitizeSessions(value.sessions);
  const requested = typeof value.selectedTaskId === 'string' ? value.selectedTaskId : null;
  const selectedTaskId = tasks.some((task) => task.id === requested && !task.completed) ? requested : null;
  return {
    settings,
    tasks,
    sessions,
    selectedTaskId,
    timer: sanitizeTimer(value.timer, settings),
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return sanitizeState(JSON.parse(raw) as unknown);
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  const payload = { version: 1, ...state };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}
