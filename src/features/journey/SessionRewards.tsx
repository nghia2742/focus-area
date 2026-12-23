"use client";

import { useState } from "react";
import Image from "next/image";
import { FlameIcon, MusicIcon, ShareIcon, SparklesIcon } from "lucide-react";
import { toast } from "sonner";
import type { Reward } from "@/data/rewards";
import { getScene } from "@/data/scenes";
import { shareSession } from "@/features/journey/shareCard";
import { useJourney } from "@/hooks/useJourney";
import { rewardsBetween } from "@/lib/journey";
import { formatTimeLeft } from "@/lib/timer/format";
import { useHistoryStore } from "@/store/historyStore";
import { useSettingsStore } from "@/store/settingsStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface SessionRewardsProps {
  sessionId: string;
  durationSec: number;
}

/** What a finished session earned: new unlocks, progress to the next, the streak. */
export function SessionRewards({ sessionId, durationSec }: SessionRewardsProps) {
  const { totalSec, streak, next, progress } = useJourney();
  const scene = getScene(useSettingsStore((s) => s.settings.sceneId));
  // Very short Pomodoro sessions are not saved, so they earn nothing.
  const saved = useHistoryStore((s) => s.sessions.some(({ id }) => id === sessionId));
  const unlocked = saved ? rewardsBetween(totalSec - durationSec, totalSec) : [];

  const handleShare = () => {
    shareSession({ scene, sessionSec: durationSec, totalSec, streak }).catch(() => {
      toast.error("Couldn't create the image. Try again.");
    });
  };

  return (
    <div className="flex w-full flex-col gap-4">
      {unlocked.map((reward) => (
        <UnlockedReward key={reward.itemId} reward={reward} />
      ))}

      {next && (
        <div className="flex flex-col gap-2">
          <Progress value={progress} aria-label="Progress to the next unlock" />
          <p className="text-xs text-muted-foreground">
            {formatTimeLeft(next.minutes * 60 - totalSec)} until {next.name}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <Badge variant="secondary">
          <FlameIcon data-icon="inline-start" />
          {streak}-day streak
        </Badge>
        <Button variant="ghost" size="sm" onClick={handleShare}>
          <ShareIcon data-icon="inline-start" />
          Share
        </Button>
      </div>
    </div>
  );
}

function UnlockedReward({ reward }: { reward: Reward }) {
  const [applied, setApplied] = useState(false);
  const update = useSettingsStore((s) => s.update);
  const isScene = reward.kind === "scene";

  const apply = () => {
    update(isScene ? { sceneId: reward.itemId } : { musicId: reward.itemId });
    setApplied(true);
  };

  return (
    <div className="flex items-center gap-3 rounded-xl bg-primary/10 p-3 text-left motion-safe:animate-in motion-safe:duration-500 motion-safe:zoom-in-90 motion-safe:fade-in">
      <span className="relative grid h-14 w-24 shrink-0 place-items-center overflow-hidden rounded-lg bg-primary/10 text-primary">
        {isScene ? (
          <Image
            src={getScene(reward.itemId).imageUrl}
            alt=""
            fill
            sizes="6rem"
            className="object-cover"
          />
        ) : (
          <MusicIcon aria-hidden />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex items-center gap-1 text-xs text-primary">
          <SparklesIcon className="size-3" aria-hidden />
          {isScene ? "New scene" : "New music"}
        </span>
        <span className="truncate text-sm font-medium">{reward.name}</span>
      </span>
      <Button size="sm" variant="secondary" disabled={applied} onClick={apply}>
        {applied ? "In use" : "Use"}
      </Button>
    </div>
  );
}
