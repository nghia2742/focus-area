import type { SoundTrack } from "@/types/focus";

/** Instrumental tracks. At most one plays at a time. */
export const MUSIC_TRACKS: readonly SoundTrack[] = [
  { id: "felt-piano", name: "Felt Piano", audioUrl: "/music/felt-piano.mp3" },
  { id: "violin-velvet-study-room", name: "Velvet Violin", audioUrl: "/music/violin-velvet-study-room.mp3" },
  { id: "quiet-guitar", name: "Quiet Guitar", audioUrl: "/music/quiet-guitar.mp3" },
  { id: "late-night-study", name: "Late Night Study", audioUrl: "/music/late-night-study.mp3" },
  { id: "harp-garden", name: "Harp Garden", audioUrl: "/music/harp-garden.mp3" },
  { id: "cello-dusk", name: "Cello Dusk", audioUrl: "/music/cello-dusk.mp3" },
];

/** Ambient sounds, layered under the music or played alone. */
export const AMBIENCE_TRACKS: readonly SoundTrack[] = [
  { id: "rain", name: "Rain", audioUrl: "/ambience/rain.mp3" },
  { id: "forest", name: "Forest", audioUrl: "/ambience/forest.mp3" },
  { id: "waves", name: "Waves", audioUrl: "/ambience/waves.mp3" },
  { id: "wind", name: "Wind", audioUrl: "/ambience/wind.mp3" },
  { id: "fireplace", name: "Fireplace", audioUrl: "/ambience/fireplace.mp3" },
  { id: "brown-noise", name: "Brown noise", audioUrl: "/ambience/brown-noise.mp3" },
];

export const DEFAULT_MUSIC_ID = "felt-piano";

export function getMusicTrack(id?: string): SoundTrack | undefined {
  return MUSIC_TRACKS.find((track) => track.id === id);
}

export function getAmbienceTrack(id?: string): SoundTrack | undefined {
  return AMBIENCE_TRACKS.find((track) => track.id === id);
}
