"use client";

import Image from "next/image";
import { CheckIcon, FlameIcon, LockIcon, MusicIcon } from "lucide-react";
import { REWARDS } from "@/data/rewards";
import { SCENES } from "@/data/scenes";
import { useJourney } from "@/hooks/useJourney";
import { lockedReward } from "@/lib/journey";
import { formatDurationShort, formatMilestone, formatTimeLeft } from "@/lib/timer/format";
import { cn } from "@/lib/utils";
import { useHistoryStore } from "@/store/historyStore";
import { useSettingsStore } from "@/store/settingsStore";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface JourneyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Milestones: what focus time has unlocked, what comes next, and the scene picker. */
export function JourneyDialog({ open, onOpenChange }: JourneyDialogProps) {
  const hydrated = useHistoryStore((s) => s.hydrated);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85dvh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
        <DialogHeader className="shrink-0 px-6 pt-6 pb-4 pr-14">
          <DialogTitle>Journey</DialogTitle>
          <DialogDescription>
            Every focused minute counts toward new scenes and music.
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-col gap-6 overflow-y-auto px-6 pt-1 pb-6">
          {hydrated ? <JourneyContent /> : <Skeleton className="h-72 w-full" />}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function JourneyContent() {
  const { totalSec, streak, next, progress } = useJourney();
  const sceneId = useSettingsStore((s) => s.settings.sceneId);
  const update = useSettingsStore((s) => s.update);
  const musicRewards = REWARDS.filter((reward) => reward.kind === "music");

  return (
    <>
      <Card className="shrink-0">
        <CardHeader>
          <CardDescription>Total focus</CardDescription>
          <CardTitle className="font-tabular text-4xl font-semibold tracking-tight">
            {formatDurationShort(totalSec)}
          </CardTitle>
          <CardAction>
            <Badge variant="secondary">
              <FlameIcon data-icon="inline-start" />
              {streak > 0 ? `${streak}-day streak` : "No streak yet"}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Progress value={progress} aria-label="Progress to the next unlock" />
          <p className="text-sm text-muted-foreground">
            {next
              ? `${formatTimeLeft(next.minutes * 60 - totalSec)} until ${next.name}. A rest day keeps your streak alive.`
              : "Everything is unlocked. Enjoy the view."}
          </p>
        </CardContent>
      </Card>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Scenes</h3>
        <ToggleGroup
          type="single"
          aria-label="Background scene"
          value={sceneId}
          onValueChange={(id) => {
            if (id) update({ sceneId: id });
          }}
          className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3"
        >
          {SCENES.map((scene) => {
            const locked = lockedReward(scene.id, totalSec);
            return (
              <ToggleGroupItem
                key={scene.id}
                value={scene.id}
                disabled={!!locked}
                className="h-auto flex-col items-stretch gap-2 p-2"
              >
                <span className="relative block aspect-video overflow-hidden rounded-md">
                  <Image
                    src={scene.imageUrl}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 15rem, 45vw"
                    className={cn("object-cover", locked && "blur-sm")}
                  />
                </span>
                <span className="flex items-center justify-between gap-2 px-1">
                  <span className="truncate">{scene.name}</span>
                  {locked ? (
                    <LockLabel minutes={locked.minutes} />
                  ) : (
                    scene.id === sceneId && <CheckIcon className="size-4 text-primary" aria-hidden />
                  )}
                </span>
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-medium">Music</h3>
        <ul className="grid gap-3 sm:grid-cols-2">
          {musicRewards.map((reward) => {
            const locked = lockedReward(reward.itemId, totalSec);
            return (
              <li
                key={reward.itemId}
                className={cn(
                  "flex items-center gap-3 rounded-lg bg-muted/40 px-4 py-3 text-sm",
                  locked && "text-muted-foreground",
                )}
              >
                <MusicIcon className="size-4 shrink-0" aria-hidden />
                <span className="flex-1 truncate font-medium">{reward.name}</span>
                {locked ? (
                  <LockLabel minutes={locked.minutes} />
                ) : (
                  <Badge variant="secondary">Unlocked</Badge>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function LockLabel({ minutes }: { minutes: number }) {
  return (
    <span className="flex shrink-0 items-center gap-1 text-xs">
      <LockIcon className="size-3" aria-hidden />
      <span className="sr-only">Unlocks at</span>
      {formatMilestone(minutes)}
    </span>
  );
}
