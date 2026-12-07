export interface Milestone {
  id: string;
  /** Completed focus sittings required. */
  at: number;
  name: string;
  blurb: string;
}

/**
 * The beagle keeps the crest from the first visit. It is company, not a gift
 * you unlock, so the hill never looks unattended.
 */
export const BEAGLE_IS_A_REWARD = false;

/**
 * Lifetime finished focus sittings, not a daily count. The other gifts on the
 * hill work the same way, and a daily Eye would vanish again at midnight.
 */
export const EYE_AFTER_SITTINGS = 2;

export const EYE_NOTICE = 'The Eye has noticed your diligence.';

export function eyeHasNoticed(finishedFocusSittings: number): boolean {
  return finishedFocusSittings >= EYE_AFTER_SITTINGS;
}

export const MILESTONES: Milestone[] = [
  { id: 'door', at: 1, name: 'Round green door', blurb: 'A round green door has opened in the hill.' },
  { id: 'window', at: 2, name: 'Round window', blurb: 'A round window glows from within.' },
  { id: 'chimney', at: 3, name: 'Chimney', blurb: 'A chimney stands on the roof.' },
  { id: 'smoke', at: 4, name: 'Chimney smoke', blurb: 'Smoke curls up. Someone is home.' },
  { id: 'mushrooms', at: 6, name: 'Mushrooms', blurb: 'Speckled mushrooms gather by the step.' },
  { id: 'garden', at: 8, name: 'Kitchen garden', blurb: 'A kitchen garden of round cabbages.' },
  { id: 'lantern', at: 10, name: 'Path lantern', blurb: 'A lantern lights the path home.' },
  { id: 'flowers', at: 13, name: 'Lane flowers', blurb: 'Flowers sprinkle the lane.' },
  { id: 'sapling', at: 16, name: 'Party-tree sapling', blurb: 'A party-tree sapling takes root.' },
  { id: 'fence', at: 20, name: 'Friendly fence', blurb: 'A fence appears, mostly for leaning.' },
  { id: 'tree', at: 24, name: 'The party tree', blurb: 'The party tree is wide enough for a song.' },
  { id: 'lanterns', at: 30, name: 'Branch lanterns', blurb: 'Lanterns hang in the branches.' },
  { id: 'smial', at: 36, name: 'A neighbouring smial', blurb: 'A neighbouring smial shows its door.' },
  { id: 'bunting', at: 44, name: 'Party bunting', blurb: 'Bunting goes up. Guests are expected.' },
  { id: 'bees', at: 52, name: 'Garden bees', blurb: 'Bees busy themselves in the garden.' },
];

export function milestoneById(id: string): Milestone | undefined {
  return MILESTONES.find((item) => item.id === id);
}

export function isUnlocked(id: string, sessions: number): boolean {
  const milestone = milestoneById(id);
  return milestone !== undefined && sessions >= milestone.at;
}

export function nextMilestone(sessions: number): Milestone | null {
  return MILESTONES.find((item) => sessions < item.at) ?? null;
}

export function milestoneUnlockedAt(sessions: number): Milestone | null {
  return MILESTONES.find((item) => item.at === sessions) ?? null;
}
