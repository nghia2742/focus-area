export interface Reward {
  kind: "scene" | "music";
  /** Id of the scene or music track this milestone unlocks. */
  itemId: string;
  name: string;
  /** Total focused minutes needed. */
  minutes: number;
}

/**
 * Milestones, in order. Early ones are close together so the first day already
 * pays off. Anything not listed here is free from the start: the core sounds
 * must never be locked.
 */
export const REWARDS: readonly Reward[] = [
  { kind: "scene", itemId: "study-room", name: "Study Room", minutes: 15 },
  { kind: "music", itemId: "harp-garden", name: "Harp Garden", minutes: 60 },
  { kind: "scene", itemId: "rainy-night", name: "Rainy Night", minutes: 3 * 60 },
  { kind: "music", itemId: "cello-dusk", name: "Cello Dusk", minutes: 6 * 60 },
  { kind: "scene", itemId: "firefly-moon", name: "Firefly Moon", minutes: 10 * 60 },
  { kind: "scene", itemId: "first-snow", name: "First Snow", minutes: 20 * 60 },
  { kind: "scene", itemId: "starfall", name: "Starfall", minutes: 40 * 60 },
  { kind: "scene", itemId: "golden-hour", name: "Golden Hour", minutes: 70 * 60 },
];
