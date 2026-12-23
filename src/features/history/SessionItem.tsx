"use client";

import { useState } from "react";
import { Trash2Icon } from "lucide-react";
import type { FocusSession } from "@/types/focus";
import { useHistoryStore } from "@/store/historyStore";
import { Button } from "@/components/ui/button";
import { formatDurationCompact, formatDayGroup, formatTime } from "@/lib/timer/format";
import { Badge } from "@/components/ui/badge";

interface SessionItemProps {
  session: FocusSession;
  now: number;
}

export function SessionItem({ session, now }: SessionItemProps) {
  const removeSession = useHistoryStore((s) => s.removeSession);
  // Two clicks instead of an undo toast: toasts can't be clicked behind a dialog.
  const [confirming, setConfirming] = useState(false);

  const modeLabel =
    session.mode === "target" && session.targetDuration
      ? `Target · ${session.targetDuration}m`
      : session.mode === "pomodoro"
        ? `Pomodoro · ${session.roundsCompleted ?? 0}/${session.roundsPlanned ?? 0} rounds`
        : "Open";

  return (
    <li className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 px-4 py-3 transition-colors hover:bg-muted/60">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="truncate text-sm font-medium">{session.taskName}</span>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary">{modeLabel}</Badge>
          <span className="truncate">
            {formatDayGroup(session.startedAt, now)} · {formatTime(session.startedAt)}
          </span>
        </span>
      </div>
      <span className="font-tabular shrink-0 rounded-full bg-muted px-3 py-1 text-xs font-semibold">
        {formatDurationCompact(session.actualDuration)}
      </span>
      <Button
        variant={confirming ? "destructive" : "ghost"}
        size={confirming ? "sm" : "icon-sm"}
        aria-label={`${confirming ? "Confirm delete" : "Delete"} session: ${session.taskName}`}
        onClick={() => (confirming ? removeSession(session.id) : setConfirming(true))}
        onBlur={() => setConfirming(false)}
      >
        {confirming ? "Delete?" : <Trash2Icon />}
      </Button>
    </li>
  );
}
