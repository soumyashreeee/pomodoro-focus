import type { AmbienceSettings, Phase, Settings, SoundChannel } from '../types';

export const LIMITS = {
  focusMinutes: [1, 120],
  shortBreakMinutes: [1, 45],
  longBreakMinutes: [1, 60],
  sessionsBeforeLongBreak: [2, 10],
} as const;

export const PREVIEW_MS: Record<Phase, number> = {
  focus: 10_000,
  shortBreak: 5_000,
  longBreak: 10_000,
};

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function phaseMinutes(settings: Settings, phase: Phase): number {
  if (phase === 'focus') return settings.focusMinutes;
  if (phase === 'shortBreak') return settings.shortBreakMinutes;
  return settings.longBreakMinutes;
}

export function phaseDuration(settings: Settings, phase: Phase): number {
  if (settings.previewShort) return PREVIEW_MS[phase];
  return phaseMinutes(settings, phase) * 60_000;
}

export const DEFAULT_AMBIENCE: AmbienceSettings = {
  fire: { on: false, volume: 0.55 },
  rain: { on: false, volume: 0.4 },
  tavern: { on: false, volume: 0.32 },
};

function clampChannel(channel: SoundChannel | undefined, fallback: SoundChannel): SoundChannel {
  if (!channel) return fallback;
  return {
    on: channel.on === true,
    volume: clampVolume(typeof channel.volume === 'number' ? channel.volume : fallback.volume),
  };
}

export function clampSettings(input: Settings): Settings {
  const ambience = input.ambience ?? DEFAULT_AMBIENCE;
  return {
    focusMinutes: clampNumber(input.focusMinutes, LIMITS.focusMinutes[0], LIMITS.focusMinutes[1]),
    shortBreakMinutes: clampNumber(input.shortBreakMinutes, LIMITS.shortBreakMinutes[0], LIMITS.shortBreakMinutes[1]),
    longBreakMinutes: clampNumber(input.longBreakMinutes, LIMITS.longBreakMinutes[0], LIMITS.longBreakMinutes[1]),
    sessionsBeforeLongBreak: clampNumber(
      input.sessionsBeforeLongBreak,
      LIMITS.sessionsBeforeLongBreak[0],
      LIMITS.sessionsBeforeLongBreak[1],
    ),
    chimeEnabled: input.chimeEnabled !== false,
    previewShort: input.previewShort === true,
    ambience: {
      fire: clampChannel(ambience.fire, DEFAULT_AMBIENCE.fire),
      rain: clampChannel(ambience.rain, DEFAULT_AMBIENCE.rain),
      tavern: clampChannel(ambience.tavern, DEFAULT_AMBIENCE.tavern),
    },
  };
}
