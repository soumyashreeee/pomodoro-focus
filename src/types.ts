export type Phase = 'focus' | 'shortBreak' | 'longBreak';

export type TimerStatus = 'idle' | 'running' | 'paused';

export interface SoundChannel {
  on: boolean;
  /** 0 to 1 */
  volume: number;
}

export interface AmbienceSettings {
  fire: SoundChannel;
  rain: SoundChannel;
  tavern: SoundChannel;
}

export interface Settings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
  chimeEnabled: boolean;
  /** A few-second loop so the chime, notification, and hill can be tried quickly. */
  previewShort: boolean;
  ambience: AmbienceSettings;
}

export interface Task {
  id: string;
  title: string;
  createdAt: number;
  completed: boolean;
  completedAt: number | null;
}

/** A focus sitting that ran through to the chime. Breaks are not stored. */
export interface SessionRecord {
  id: string;
  taskId: string | null;
  taskTitle: string | null;
  startedAt: number;
  endedAt: number;
  durationMs: number;
}

export interface TimerState {
  phase: Phase;
  status: TimerStatus;
  remainingMs: number;
  /** Wall-clock end while running. Null when idle or paused. */
  endsAt: number | null;
  /** Focus sittings finished in the current round, before the long rest. */
  focusCompletedInCycle: number;
  /** Length credited when this phase finishes. Stays put across pauses. */
  plannedMs: number;
  /** When the current phase first started. Kept across pauses. */
  segmentStartedAt: number | null;
}

export interface AppState {
  settings: Settings;
  tasks: Task[];
  sessions: SessionRecord[];
  timer: TimerState;
  selectedTaskId: string | null;
}

export type SoundName = keyof AmbienceSettings;
