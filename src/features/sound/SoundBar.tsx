"use client";

import { useState, useSyncExternalStore } from "react";
import { ChevronUpIcon, MusicIcon, PauseIcon, PlayIcon } from "lucide-react";
import { getAmbienceTrack, getMusicTrack } from "@/data/music";
import { SoundSheet } from "@/features/sound/SoundSheet";
import { useHotkey } from "@/hooks/useHotkey";
import { soundscape } from "@/lib/audio/soundscape";
import { useFocusStore } from "@/store/focusStore";
import { useSettingsStore } from "@/store/settingsStore";
import { Button } from "@/components/ui/button";

/** Mini player: play/pause plus the current selection, which opens the picker. */
export function SoundBar() {
  const [open, setOpen] = useState(false);
  const { musicId, ambienceId } = useSettingsStore((s) => s.settings);
  const inSession = useFocusStore((s) => s.session !== null);
  const playing = useSyncExternalStore(
    soundscape.subscribe,
    soundscape.isPlaying,
    () => false,
  );

  useHotkey("m", () => soundscape.toggle(), { allowInOverlay: true });

  const label = [getMusicTrack(musicId)?.name, getAmbienceTrack(ambienceId)?.name]
    .filter(Boolean)
    .join(" + ");

  return (
    <>
      <div className="artwork-surface flex max-w-full items-center gap-1 p-1">
        {/* Hidden while idle and silent: the big Play button is the one to press. */}
        {(playing || inSession) && (
          <Button
            variant="ghost"
            size="icon-lg"
            className="rounded-full text-artwork-ink hover:bg-artwork-line hover:text-artwork-ink"
            aria-label={playing ? "Pause sound" : "Play sound"}
            disabled={!label}
            onClick={() => soundscape.toggle()}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </Button>
        )}
        <Button
          variant="ghost"
          size="lg"
          className="min-w-0 rounded-full text-artwork-ink hover:bg-artwork-line hover:text-artwork-ink"
          aria-label={`Change sound, current: ${label || "none"}`}
          onClick={() => setOpen(true)}
        >
          <MusicIcon data-icon="inline-start" />
          <span className="truncate">{label || "Choose a sound"}</span>
          <ChevronUpIcon data-icon="inline-end" />
        </Button>
      </div>
      <SoundSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
