import { describe, expect, it } from 'vitest';
import { formatClock, formatSpan } from './format';

describe('clocks', () => {
  it('rounds the sitting clock up to the next second and formats spans', () => {
    expect(formatClock(25 * 60_000)).toBe('25:00');
    expect(formatClock(25 * 60_000 - 1)).toBe('25:00');
    expect(formatClock(24 * 60_000 + 59_000)).toBe('24:59');
    expect(formatClock(0)).toBe('00:00');
    expect(formatSpan(0)).toBe('0s');
    expect(formatSpan(12_000)).toBe('12s');
    expect(formatSpan(25 * 60_000)).toBe('25m');
    expect(formatSpan(90 * 60_000)).toBe('1h 30m');
    expect(formatSpan(2 * 60 * 60_000)).toBe('2h');
  });
});
