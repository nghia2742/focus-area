import { test } from "node:test";
import assert from "node:assert/strict";
import {
  focusStreak,
  lockedReward,
  nextReward,
  progressToNext,
  rewardsBetween,
  totalFocusSec,
} from "./journey.ts";

const NOW = new Date(2026, 0, 20, 12).getTime();
const daysAgo = (n: number, actualDuration = 600) => ({
  startedAt: new Date(2026, 0, 20 - n, 9).getTime(),
  actualDuration,
});

test("a milestone unlocks exactly at its threshold", () => {
  assert.equal(lockedReward("study-room", 15 * 60 - 1)?.itemId, "study-room");
  assert.equal(lockedReward("study-room", 15 * 60), undefined);
  assert.equal(lockedReward("felt-piano", 0), undefined);
});

test("one long session can cross several milestones", () => {
  assert.deepEqual(
    rewardsBetween(0, 3600).map((reward) => reward.itemId),
    ["study-room", "harp-garden"],
  );
  assert.deepEqual(rewardsBetween(3600, 3700), []);
});

test("progress runs between neighbouring milestones and ends at 100", () => {
  assert.equal(progressToNext(0), 0);
  assert.equal(progressToNext(15 * 60), 0);
  assert.equal(progressToNext(120 * 60), 50);
  assert.equal(nextReward(1e9), undefined);
  assert.equal(progressToNext(1e9), 100);
});

test("the streak survives one rest day but not two", () => {
  assert.equal(focusStreak([], NOW), 0);
  assert.equal(focusStreak([daysAgo(0), daysAgo(1), daysAgo(3)], NOW), 3);
  assert.equal(focusStreak([daysAgo(0), daysAgo(3)], NOW), 1);
  assert.equal(focusStreak([daysAgo(2)], NOW), 1);
  assert.equal(focusStreak([daysAgo(3)], NOW), 0);
});

test("several sessions on one day count once, and seconds-long ones don't count", () => {
  assert.equal(focusStreak([daysAgo(0), daysAgo(0)], NOW), 1);
  assert.equal(focusStreak([daysAgo(0, 20)], NOW), 0);
  assert.equal(totalFocusSec([daysAgo(0, 20), daysAgo(1, 40)]), 60);
});
