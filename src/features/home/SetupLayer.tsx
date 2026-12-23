"use client";

import { useEffect, useRef, useState } from "react";
import { PlayIcon, TimerIcon } from "lucide-react";
import { FocusSetupSheet } from "@/features/focus/FocusSetupSheet";
import { SoundBar } from "@/features/sound/SoundBar";
import { ZenFade } from "@/components/layout/ZenFade";
import { ensureNotificationPermission } from "@/lib/notifications";
import { useHotkey } from "@/hooks/useHotkey";
import { useJourney } from "@/hooks/useJourney";
import { formatTimeLeft } from "@/lib/timer/format";
import { useFocusStore } from "@/store/focusStore";
import { useSettingsStore } from "@/store/settingsStore";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";

const SHORTCUTS = [
  { key: "P", label: "Play" },
  { key: "F", label: "Timer" },
  { key: "M", label: "Sound" },
  { key: "J", label: "Journey" },
  { key: "S", label: "Settings" },
  { key: "H", label: "History" },
  { key: "Z", label: "Zen" },
] as const;

/**
 * The home-screen setup chrome when no session is active: the bottom-center
 * Play button, which starts the sound and an Open session in one tap, next to
 * the button that opens the Focus Setup sheet. It fades with Zen Mode. The
 * sheet itself is not wrapped, so it keeps full opacity when open.
 */
export function SetupLayer() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const { musicId, sceneId } = useSettingsStore((s) => s.settings);
  const startSession = useFocusStore((s) => s.start);
  const { totalSec, streak, next } = useJourney();
  const ctaRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const openSheet = () => {
    // A browser only shows its permission prompt from a user gesture, so this
    // early click is the earliest we can ask (Start asks again, as a fallback).
    void ensureNotificationPermission();
    setSheetOpen(true);
  };

  /** One tap: the soundscape follows the session, so starting it plays the sound. */
  const play = () => {
    startSession({ taskName: "", mode: "open", musicId, backgroundId: sceneId });
  };

  useHotkey("f", openSheet);
  useHotkey("p", play);

  const hint = [
    next && `${formatTimeLeft(next.minutes * 60 - totalSec)} until ${next.name}`,
    streak > 0 && `${streak}-day streak`,
  ]
    .filter(Boolean)
    .join(" · ");

  useEffect(() => {
    if (wasOpenRef.current && !sheetOpen) {
      ctaRef.current?.focus();
    }
    wasOpenRef.current = sheetOpen;
  }, [sheetOpen]);

  return (
    <>
      <ZenFade>
        <div className="fixed inset-x-4 bottom-8 z-30 flex flex-col items-center gap-4">
          <div className="hidden items-center gap-4 text-xs text-artwork-ink-muted sm:flex">
            {SHORTCUTS.map(({ key, label }) => (
              <span key={key} className="flex items-center gap-1.5">
                <Kbd className="bg-artwork-veil text-artwork-ink">{key}</Kbd>
                {label}
              </span>
            ))}
          </div>
          {hint && <p className="text-sm text-artwork-ink">{hint}</p>}
          <SoundBar />
          <div className="flex items-center gap-2">
            <Button size="xl" className="rounded-full px-8" onClick={play}>
              <PlayIcon data-icon="inline-start" />
              Play
            </Button>
            <Button
              ref={ctaRef}
              variant="outline"
              size="xl"
              className="rounded-full px-5"
              onClick={openSheet}
            >
              <TimerIcon data-icon="inline-start" />
              Set a timer
            </Button>
          </div>
        </div>
      </ZenFade>
      <FocusSetupSheet open={sheetOpen} onOpenChange={setSheetOpen} />
    </>
  );
}
