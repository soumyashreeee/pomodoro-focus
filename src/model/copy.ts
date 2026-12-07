import type { Phase } from '../types';

const SHORT_BREAKS = ['Second breakfast', 'Elevenses', 'A spot of tea', 'Afternoon rest'] as const;

export function shortBreakName(index: number): string {
  const safe = ((index % SHORT_BREAKS.length) + SHORT_BREAKS.length) % SHORT_BREAKS.length;
  return SHORT_BREAKS[safe];
}

export interface PhaseCopy {
  kicker: string;
  title: string;
  hint: string;
}

export function phaseCopy(phase: Phase, cycle: number, sessionsBeforeLongBreak: number): PhaseCopy {
  if (phase === 'longBreak') {
    return {
      kicker: 'A longer rest',
      title: 'A long lie-down',
      hint: 'The kettle deserves a proper boil.',
    };
  }
  if (phase === 'shortBreak') {
    return {
      kicker: 'A short rest',
      title: shortBreakName(cycle - 1),
      hint: 'The work will keep. Your toes might not.',
    };
  }
  const nextIsLong = cycle + 1 >= sessionsBeforeLongBreak;
  return {
    kicker: 'Focus',
    title: 'A good long sit',
    hint: nextIsLong ? 'One more, then a long lie-down.' : `Next: ${shortBreakName(cycle)}.`,
  };
}

export function startLabel(phase: Phase, cycle: number): string {
  if (phase === 'focus') return 'Begin sitting';
  if (phase === 'longBreak') return 'Begin the lie-down';
  return `Begin ${shortBreakName(cycle - 1).toLowerCase()}`;
}

export interface CompletionCopy {
  title: string;
  body: string;
  /** Chime flavour: a lift into rest, or a gentle step back to focus. */
  chime: 'toBreak' | 'toFocus';
}

export function completionCopy(ended: Phase, next: Phase, cycleAfterFocus: number): CompletionCopy {
  if (ended === 'focus' && next === 'longBreak') {
    return {
      title: 'A long lie-down',
      body: 'A full round of sittings. The hill can mind itself for a while.',
      chime: 'toBreak',
    };
  }
  if (ended === 'focus') {
    const name = shortBreakName(cycleAfterFocus - 1);
    return {
      title: name,
      body: 'A good sitting. Stretch your toes and breathe the hill air.',
      chime: 'toBreak',
    };
  }
  return {
    title: 'Back to the burrow',
    body: 'Rest is done. The round door is open when you are.',
    chime: 'toFocus',
  };
}
