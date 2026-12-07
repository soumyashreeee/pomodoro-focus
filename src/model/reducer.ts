import type { AppState, Phase, SessionRecord, Task } from '../types';
import { clampSettings, phaseDuration } from './duration';

const MAX_TASKS = 200;
const MAX_SESSIONS = 2000;
const MAX_TITLE = 80;

export type Action =
  | { type: 'PATCH_SETTINGS'; patch: Partial<AppState['settings']> }
  | { type: 'ADD_TASK'; id: string; title: string; now: number }
  | { type: 'TOGGLE_TASK'; id: string; now: number }
  | { type: 'DELETE_TASK'; id: string }
  | { type: 'SELECT_TASK'; id: string | null }
  | { type: 'START'; now: number }
  | { type: 'PAUSE'; now: number }
  | { type: 'RESET_TIMER' }
  | { type: 'SKIP_BREAK'; now: number }
  | { type: 'READY'; now: number }
  | { type: 'COMPLETE'; id: string; now: number };

export interface Completion {
  ended: Phase;
  next: Phase;
  cycleAfterFocus: number;
  sessionCount: number;
}

function freshPhase(state: AppState, phase: Phase, cycle: number): AppState['timer'] {
  const plannedMs = phaseDuration(state.settings, phase);
  return {
    phase,
    status: 'idle',
    remainingMs: plannedMs,
    endsAt: null,
    focusCompletedInCycle: cycle,
    plannedMs,
    segmentStartedAt: null,
  };
}

function taskTitle(tasks: Task[], id: string | null): string | null {
  if (!id) return null;
  return tasks.find((task) => task.id === id)?.title ?? null;
}

export function reduce(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'PATCH_SETTINGS': {
      const settings = clampSettings({ ...state.settings, ...action.patch });
      if (state.timer.status !== 'idle') return { ...state, settings };
      const plannedMs = phaseDuration(settings, state.timer.phase);
      return {
        ...state,
        settings,
        timer: { ...state.timer, remainingMs: plannedMs, plannedMs },
      };
    }
    case 'ADD_TASK': {
      const title = action.title.trim().slice(0, MAX_TITLE);
      if (!title || state.tasks.length >= MAX_TASKS) return state;
      const task: Task = {
        id: action.id,
        title,
        createdAt: action.now,
        completed: false,
        completedAt: null,
      };
      return { ...state, tasks: [task, ...state.tasks], selectedTaskId: task.id };
    }
    case 'TOGGLE_TASK': {
      let selectedTaskId = state.selectedTaskId;
      const tasks = state.tasks.map((task) => {
        if (task.id !== action.id) return task;
        const completed = !task.completed;
        if (completed && selectedTaskId === task.id) selectedTaskId = null;
        return { ...task, completed, completedAt: completed ? action.now : null };
      });
      return { ...state, tasks, selectedTaskId };
    }
    case 'DELETE_TASK': {
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.id),
        selectedTaskId: state.selectedTaskId === action.id ? null : state.selectedTaskId,
      };
    }
    case 'SELECT_TASK': {
      if (action.id === null) return { ...state, selectedTaskId: null };
      const task = state.tasks.find((item) => item.id === action.id);
      if (!task || task.completed) return state;
      return { ...state, selectedTaskId: action.id };
    }
    case 'START': {
      if (state.timer.status === 'running') return state;
      const remainingMs = state.timer.remainingMs > 0 ? state.timer.remainingMs : state.timer.plannedMs;
      return {
        ...state,
        timer: {
          ...state.timer,
          status: 'running',
          remainingMs,
          endsAt: action.now + remainingMs,
          segmentStartedAt: state.timer.segmentStartedAt ?? action.now,
        },
      };
    }
    case 'PAUSE': {
      if (state.timer.status !== 'running' || state.timer.endsAt === null) return state;
      return {
        ...state,
        timer: {
          ...state.timer,
          status: 'paused',
          remainingMs: Math.max(0, state.timer.endsAt - action.now),
          endsAt: null,
        },
      };
    }
    case 'RESET_TIMER': {
      return { ...state, timer: freshPhase(state, state.timer.phase, state.timer.focusCompletedInCycle) };
    }
    case 'SKIP_BREAK': {
      if (state.timer.phase === 'focus') return state;
      return { ...state, timer: freshPhase(state, 'focus', state.timer.focusCompletedInCycle) };
    }
    case 'READY': {
      if (state.timer.phase === 'focus') return state;
      const next = freshPhase(state, 'focus', state.timer.focusCompletedInCycle);
      return {
        ...state,
        timer: {
          ...next,
          status: 'running',
          endsAt: action.now + next.plannedMs,
          segmentStartedAt: action.now,
        },
      };
    }
    case 'COMPLETE': {
      if (state.timer.status !== 'running') return state;
      const ended = state.timer.phase;
      let sessions = state.sessions;
      let cycle = state.timer.focusCompletedInCycle;
      let next: Phase = 'focus';
      if (ended === 'focus') {
        const record: SessionRecord = {
          id: action.id,
          taskId: state.selectedTaskId,
          taskTitle: taskTitle(state.tasks, state.selectedTaskId),
          startedAt: state.timer.segmentStartedAt ?? action.now - state.timer.plannedMs,
          endedAt: action.now,
          durationMs: state.timer.plannedMs,
        };
        sessions = [...state.sessions, record].slice(-MAX_SESSIONS);
        cycle += 1;
        if (cycle >= state.settings.sessionsBeforeLongBreak) {
          next = 'longBreak';
          cycle = 0;
        } else {
          next = 'shortBreak';
        }
      }
      return {
        ...state,
        sessions,
        timer: freshPhase({ ...state, sessions }, next, cycle),
      };
    }
    default:
      return state;
  }
}

export function describeCompletion(before: AppState, after: AppState): Completion | null {
  if (before.timer.status !== 'running' || after.timer.status !== 'idle') return null;
  if (before.timer.phase === after.timer.phase && after.sessions.length === before.sessions.length) return null;
  const ended = before.timer.phase;
  return {
    ended,
    next: after.timer.phase,
    cycleAfterFocus: ended === 'focus' ? before.timer.focusCompletedInCycle + 1 : after.timer.focusCompletedInCycle,
    sessionCount: after.sessions.length,
  };
}
