import { describe, expect, it } from 'vitest';
import {
  BEAGLE_IS_A_REWARD,
  EYE_AFTER_SITTINGS,
  eyeHasNoticed,
  isUnlocked,
  MILESTONES,
  milestoneUnlockedAt,
  nextMilestone,
} from './scene';

describe('hill milestones', () => {
  it('starts with a bare hill and unlocks the door after one sitting', () => {
    expect(nextMilestone(0)?.id).toBe('door');
    expect(isUnlocked('door', 0)).toBe(false);
    expect(isUnlocked('door', 1)).toBe(true);
    expect(milestoneUnlockedAt(1)?.name).toBe('Round green door');
    expect(milestoneUnlockedAt(3)?.id).toBe('chimney');
    expect(milestoneUnlockedAt(5)).toBeNull();
  });

  it('shows the Eye after two finished sittings and keeps it', () => {
    expect(EYE_AFTER_SITTINGS).toBe(2);
    expect(eyeHasNoticed(0)).toBe(false);
    expect(eyeHasNoticed(1)).toBe(false);
    expect(eyeHasNoticed(2)).toBe(true);
    expect(eyeHasNoticed(36)).toBe(true);
  });

  it('keeps a beagle on the crest from the first visit', () => {
    expect(BEAGLE_IS_A_REWARD).toBe(false);
    expect(MILESTONES.some((item) => item.id === 'beagle')).toBe(false);
    expect(nextMilestone(0)?.id).toBe('door');
  });

  it('grows smoke, the garden, the party tree, and then runs out of new gifts', () => {
    expect(isUnlocked('smoke', 3)).toBe(false);
    expect(isUnlocked('smoke', 4)).toBe(true);
    expect(isUnlocked('garden', 8)).toBe(true);
    expect(isUnlocked('tree', 23)).toBe(false);
    expect(isUnlocked('tree', 24)).toBe(true);
    expect(isUnlocked('bees', 52)).toBe(true);
    expect(nextMilestone(52)).toBeNull();
  });
});
