import type { FocusSession } from "@/types/focus";
import { REWARDS, type Reward } from "../data/rewards.ts";
import { startOfDay } from "./timer/format.ts";

/**
 * Milestones and streak, always derived from the session history: there is no
 * unlock state to persist, migrate or get out of sync.
 */

type Sessions = readonly Pick<FocusSession, "startedAt" | "actualDuration">[];

/** A day counts toward the streak from one focused minute. */
const MIN_STREAK_SEC = 60;
const DAY_MS = 86_400_000;

export function totalFocusSec(sessions: Sessions): number {
  return sessions.reduce((sum, session) => sum + session.actualDuration, 0);
}

export function isRewardUnlocked(reward: Reward, totalSec: number): boolean {
  return totalSec >= reward.minutes * 60;
}

/** The milestone guarding an item, if it is still locked. */
export function lockedReward(itemId: string, totalSec: number): Reward | undefined {
  return REWARDS.find(
    (reward) => reward.itemId === itemId && !isRewardUnlocked(reward, totalSec),
  );
}

export function nextReward(totalSec: number): Reward | undefined {
  return REWARDS.find((reward) => !isRewardUnlocked(reward, totalSec));
}

/** Milestones crossed when the total went from `beforeSec` to `afterSec`. */
export function rewardsBetween(beforeSec: number, afterSec: number): Reward[] {
  return REWARDS.filter(
    (reward) => !isRewardUnlocked(reward, beforeSec) && isRewardUnlocked(reward, afterSec),
  );
}

/** Progress (0-100) from the previous milestone to the next one. */
export function progressToNext(totalSec: number): number {
  const next = nextReward(totalSec);
  if (!next) return 100;
  const previous = REWARDS[REWARDS.indexOf(next) - 1]?.minutes ?? 0;
  return ((totalSec / 60 - previous) / (next.minutes - previous)) * 100;
}

/**
 * Number of focused days in the current run. One missed day in a row is a rest
 * day and keeps the run alive; two in a row end it.
 */
export function focusStreak(sessions: Sessions, now: number): number {
  const perDay = new Map<number, number>();
  for (const session of sessions) {
    const day = startOfDay(session.startedAt);
    perDay.set(day, (perDay.get(day) ?? 0) + session.actualDuration);
  }

  let streak = 0;
  let reference = startOfDay(now);
  const days = [...perDay].filter(([, sec]) => sec >= MIN_STREAK_SEC).map(([day]) => day);
  for (const day of days.sort((a, b) => b - a)) {
    // Rounded: a day is 23 or 25 hours long around daylight-saving changes.
    if (Math.round((reference - day) / DAY_MS) > 2) break;
    streak += 1;
    reference = day;
  }
  return streak;
}
