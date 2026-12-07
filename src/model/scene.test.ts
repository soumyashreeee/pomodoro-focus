import { describe, expect, it } from 'vitest';
import { isUnlocked, milestoneUnlockedAt, nextMilestone } from './scene';

describe('hill milestones', () => {
  it('starts with a bare hill and unlocks the door after one sitting', () => {
    expect(nextMilestone(0)?.id).toBe('door');
    expect(isUnlocked('door', 0)).toBe(false);
    expect(isUnlocked('door', 1)).toBe(true);
    expect(milestoneUnlockedAt(1)?.name).toBe('Round green door');
    expect(milestoneUnlockedAt(3)?.id).toBe('chimney');
    expect(milestoneUnlockedAt(5)).toBeNull();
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
