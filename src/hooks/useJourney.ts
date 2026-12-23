"use client";

import { useMemo } from "react";
import { focusStreak, nextReward, progressToNext, totalFocusSec } from "@/lib/journey";
import { useReferenceNow } from "@/hooks/useReferenceNow";
import { useHistoryStore } from "@/store/historyStore";

/** Total focus time, streak and the next milestone, from the session history. */
export function useJourney() {
  const sessions = useHistoryStore((s) => s.sessions);
  const now = useReferenceNow();

  return useMemo(() => {
    const totalSec = totalFocusSec(sessions);
    return {
      totalSec,
      streak: focusStreak(sessions, now),
      next: nextReward(totalSec),
      progress: progressToNext(totalSec),
    };
  }, [sessions, now]);
}
