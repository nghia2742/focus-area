/** Region of the artwork, as fractions of its width/height. */
export interface SceneArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type SceneEffect = "rain" | "snow" | "fireflies" | "stars" | "dust";

export interface Scene {
  id: string;
  name: string;
  /** Still artwork: the background itself, or the poster while `videoUrl` loads. */
  imageUrl: string;
  videoUrl?: string;
  effect?: SceneEffect;
  /** Areas the effect is clipped to (e.g. window panes). Omitted = full artwork. */
  effectAreas?: readonly SceneArea[];
}

/** The two window panes of the study-room artwork. */
const STUDY_WINDOW: readonly SceneArea[] = [
  { x: 0.367, y: 0.102, width: 0.205, height: 0.5 },
  { x: 0.596, y: 0.102, width: 0.197, height: 0.5 },
];

export const SCENES: readonly Scene[] = [
  {
    id: "sunset-cat",
    name: "Sunset Cat",
    imageUrl: "/scenes/sunset-cat.webp",
    videoUrl: "/backgrounds/270507_small.mp4",
  },
  { id: "study-room", name: "Study Room", imageUrl: "/scenes/study-room.webp" },
  {
    id: "rainy-night",
    name: "Rainy Night",
    imageUrl: "/scenes/night-room.webp",
    effect: "rain",
    effectAreas: STUDY_WINDOW,
  },
  {
    id: "firefly-moon",
    name: "Firefly Moon",
    imageUrl: "/scenes/night-cat.webp",
    effect: "fireflies",
  },
  {
    id: "first-snow",
    name: "First Snow",
    imageUrl: "/scenes/night-room.webp",
    effect: "snow",
    effectAreas: STUDY_WINDOW,
  },
  {
    id: "starfall",
    name: "Starfall",
    imageUrl: "/scenes/night-cat.webp",
    effect: "stars",
    effectAreas: [{ x: 0, y: 0, width: 1, height: 0.4 }],
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    imageUrl: "/scenes/study-room.webp",
    effect: "dust",
  },
];

export const DEFAULT_SCENE_ID = "sunset-cat";

export function getScene(id?: string): Scene {
  return SCENES.find((scene) => scene.id === id) ?? SCENES[0];
}
