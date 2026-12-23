import type { PomodoroConfig, PomodoroState } from "@/features/pomodoro/types";

export type FocusMode = "open" | "target" | "pomodoro";

/** Status of a persisted, completed focus session. */
export type SessionStatus = "completed" | "cancelled";

/** Live status of the active (in-progress) session. */
export type ActiveSessionStatus = "running" | "paused" | "target_reached" | "overtime";

/** A completed focus session stored in history. */
export interface FocusSession {
  id: string;
  taskName: string;
  mode: FocusMode;
  /** Target duration in minutes (target mode only). */
  targetDuration?: number;
  /** Actual focused duration in seconds (pauses excluded). */
  actualDuration: number;
  /** Epoch ms when the session started. */
  startedAt: number;
  /** Epoch ms when the session ended. */
  endedAt: number;
  status: SessionStatus;
  musicId?: string;
  backgroundId?: string;
  /** Pomodoro sessions only: rounds that ran their full focus duration. */
  roundsCompleted?: number;
  /** Pomodoro sessions only: rounds planned at start. */
  roundsPlanned?: number;
  /** Epoch ms when the record was created. */
  createdAt: number;
}

/**
 * The in-progress session. This is the persisted "source of truth" the UI
 * derives elapsed time from — never from a ticking counter.
 */
export interface ActiveSession {
  id: string;
  taskName: string;
  mode: FocusMode;
  /** Target duration in minutes (target mode only). */
  targetDuration?: number;
  status: ActiveSessionStatus;
  /** Epoch ms when the session started. */
  startedAt: number;
  /** Epoch ms when the session was last paused. */
  pausedAt: number | null;
  /** Accumulated paused time in ms (current pause excluded). */
  totalPausedDuration: number;
  /** Epoch ms when overtime began (only while in overtime). */
  overtimeSince: number | null;
  musicId?: string;
  backgroundId?: string;
  /** Custom body for the finish notification (target mode only). */
  completionMessage?: string;
  /** Pomodoro mode only: the full phase machine state. */
  pomodoro?: PomodoroState;
  createdAt: number;
}

export interface SoundTrack {
  id: string;
  name: string;
  audioUrl: string;
}

export interface AppSettings {
  defaultMode: FocusMode;
  defaultDuration: number;
  /** Volume of the soundscape and the notification sounds. */
  musicVolume: number;
  /** Sound played when a Target session reaches zero. */
  completionSoundId: string;
  /** Selected music track; empty = no music. */
  musicId: string;
  /** Selected ambient layer; empty = none. */
  ambienceId: string;
  /** Selected background scene. */
  sceneId: string;
  /** Remembered custom finish-notification message (empty = default body). */
  completionMessage?: string;
}

/** User's choices when launching a new focus session. */
export interface FocusConfig {
  taskName: string;
  mode: FocusMode;
  targetDuration?: number;
  completionMessage?: string;
  musicId?: string;
  backgroundId?: string;
  /** Pomodoro mode only: config snapshot for the new session. */
  pomodoro?: PomodoroConfig;
}

export const FOCUS_DURATION_PRESETS: readonly number[] = [25, 50, 90];
export const DEFAULT_TASK_NAME = "Focus Session";
/** Max length of the custom finish-notification message. */
export const MAX_COMPLETION_MESSAGE_LENGTH = 100;
