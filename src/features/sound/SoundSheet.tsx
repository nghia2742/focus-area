"use client";

import { LockIcon, Volume2Icon } from "lucide-react";
import { AMBIENCE_TRACKS, MUSIC_TRACKS } from "@/data/music";
import { useJourney } from "@/hooks/useJourney";
import { soundscape } from "@/lib/audio/soundscape";
import { lockedReward } from "@/lib/journey";
import { formatMilestone } from "@/lib/timer/format";
import { useSettingsStore } from "@/store/settingsStore";
import type { SoundTrack } from "@/types/focus";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface SoundSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Picks the music and the ambient layer. A choice plays right away. */
export function SoundSheet({ open, onOpenChange }: SoundSheetProps) {
  const { settings, update } = useSettingsStore();

  const select = (choice: { musicId: string } | { ambienceId: string }) => {
    update(choice);
    soundscape.play();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[86dvh] w-full gap-0 rounded-t-3xl border-0 p-0 sm:max-w-xl"
      >
        <SheetHeader className="gap-1 px-6 pt-6 pb-4 pr-14">
          <SheetTitle className="text-xl font-semibold tracking-tight">Sound</SheetTitle>
          <SheetDescription>
            Mix one track with one ambient layer. Tap a selected one to turn it off.
          </SheetDescription>
        </SheetHeader>
        <FieldGroup className="gap-6 overflow-y-auto px-6 pb-8">
          <TrackField
            label="Music"
            tracks={MUSIC_TRACKS}
            value={settings.musicId}
            onChange={(musicId) => select({ musicId })}
          />
          <TrackField
            label="Ambience"
            tracks={AMBIENCE_TRACKS}
            value={settings.ambienceId}
            onChange={(ambienceId) => select({ ambienceId })}
          />
          <Field>
            <FieldLabel>Volume</FieldLabel>
            <div className="flex items-center gap-3">
              <Volume2Icon className="size-4 shrink-0 text-muted-foreground" />
              <Slider
                aria-label="Volume"
                min={0}
                max={1}
                step={0.01}
                value={[settings.musicVolume]}
                onValueChange={([musicVolume = 0]) => {
                  update({ musicVolume });
                  soundscape.setVolume(musicVolume);
                }}
              />
            </div>
            <FieldDescription>
              Piano samples by Alexander Holm, guitar, cello and harp samples from
              tonejs-instruments, all{" "}
              <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">
                CC BY 3.0
              </a>
              .
            </FieldDescription>
          </Field>
        </FieldGroup>
      </SheetContent>
    </Sheet>
  );
}

interface TrackFieldProps {
  label: string;
  tracks: readonly SoundTrack[];
  value: string;
  onChange: (id: string) => void;
}

function TrackField({ label, tracks, value, onChange }: TrackFieldProps) {
  const { totalSec } = useJourney();

  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <ToggleGroup
        type="single"
        variant="solid"
        size="lg"
        aria-label={label}
        value={value}
        onValueChange={onChange}
        className="grid w-full grid-cols-2 sm:grid-cols-3"
      >
        {tracks.map((track) => {
          const locked = lockedReward(track.id, totalSec);
          return (
            <ToggleGroupItem key={track.id} value={track.id} disabled={!!locked}>
              <span className="truncate">{track.name}</span>
              {locked && (
                <span className="flex items-center gap-1 text-xs">
                  <LockIcon aria-hidden />
                  <span className="sr-only">Unlocks at</span>
                  {formatMilestone(locked.minutes)}
                </span>
              )}
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
    </Field>
  );
}
