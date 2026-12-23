import { getAmbienceTrack, getMusicTrack } from "@/data/music";
import type { ActiveSession, SoundTrack } from "@/types/focus";
import { useFocusStore } from "@/store/focusStore";
import { useSettingsStore } from "@/store/settingsStore";

/**
 * The focus soundscape: one music track plus one ambient layer, looped.
 *
 * Lives outside React so playback starts inside the click that asked for it
 * (browsers only allow audio from a user gesture). What to play and how loud
 * always comes from the persisted settings.
 */

const FADE_MS = 500;
const FADE_STEP_MS = 50;

class LoopChannel {
  private audio: HTMLAudioElement | null = null;
  private url: string | undefined;
  private fade: ReturnType<typeof setInterval> | undefined;

  constructor(private readonly onChange: () => void) {}

  get playing(): boolean {
    return this.audio !== null && !this.audio.paused;
  }

  /** Must run inside a user gesture the first time. */
  play(track: SoundTrack | undefined, volume: number): void {
    if (!track) {
      this.pause();
      return;
    }
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.loop = true;
      for (const event of ["play", "pause", "error"]) {
        this.audio.addEventListener(event, this.onChange);
      }
    }
    if (this.url !== track.audioUrl) {
      this.url = track.audioUrl;
      this.audio.src = track.audioUrl;
      this.audio.volume = 0;
    }
    // Blocked or failed playback just leaves the play button showing.
    void this.audio.play().catch(this.onChange);
    this.fadeTo(volume);
  }

  pause(): void {
    if (this.playing) this.fadeTo(0, () => this.audio?.pause());
  }

  setVolume(volume: number): void {
    if (!this.audio) return;
    clearInterval(this.fade);
    this.audio.volume = volume;
  }

  private fadeTo(volume: number, onDone?: () => void): void {
    const { audio } = this;
    if (!audio) return;
    clearInterval(this.fade);
    const step = ((volume - audio.volume) * FADE_STEP_MS) / FADE_MS;
    let left = FADE_MS / FADE_STEP_MS;
    this.fade = setInterval(() => {
      left -= 1;
      audio.volume = left > 0 ? Math.min(1, Math.max(0, audio.volume + step)) : volume;
      if (left > 0) return;
      clearInterval(this.fade);
      onDone?.();
    }, FADE_STEP_MS);
  }
}

class Soundscape {
  private listeners = new Set<() => void>();
  private emit = () => this.listeners.forEach((listener) => listener());
  private music = new LoopChannel(this.emit);
  private ambience = new LoopChannel(this.emit);
  /** The intent, so the button reacts at once instead of after the fade. */
  private on = false;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  isPlaying = (): boolean => this.on && (this.music.playing || this.ambience.playing);

  /** Plays the selected sounds, switching tracks if the selection changed. */
  play(): void {
    const { musicId, ambienceId, musicVolume } = useSettingsStore.getState().settings;
    this.on = true;
    this.music.play(getMusicTrack(musicId), musicVolume);
    this.ambience.play(getAmbienceTrack(ambienceId), musicVolume);
    this.emit();
  }

  pause(): void {
    this.on = false;
    this.music.pause();
    this.ambience.pause();
    this.emit();
  }

  toggle(): void {
    if (this.isPlaying()) this.pause();
    else this.play();
  }

  setVolume(volume: number): void {
    if (!this.on) return;
    this.music.setVolume(volume);
    this.ambience.setVolume(volume);
  }
}

export const soundscape = new Soundscape();

function isPaused(session: ActiveSession): boolean {
  return (session.pomodoro?.status ?? session.status) === "paused";
}

/** Whether pausing the session is what stopped the sound, so resuming restores it. */
let pausedBySession = false;

/*
 * The sound follows the session. A store subscription runs synchronously inside
 * the click that changed the session, which an effect would not guarantee.
 */
useFocusStore.subscribe(({ session, startedLocally }, { session: previous }) => {
  if (session === previous) return;
  if (!session) {
    soundscape.pause();
  } else if (!previous) {
    pausedBySession = false;
    // A restored session has no gesture yet: its Resume button starts the sound.
    if (startedLocally) soundscape.play();
  } else if (isPaused(session) && !isPaused(previous)) {
    pausedBySession = soundscape.isPlaying();
    soundscape.pause();
  } else if (!isPaused(session) && isPaused(previous) && pausedBySession) {
    pausedBySession = false;
    soundscape.play();
  }
});
