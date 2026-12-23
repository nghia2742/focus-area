import type { Scene } from "@/data/scenes";
import { formatDurationShort } from "@/lib/timer/format";

const WIDTH = 1080;
const HEIGHT = 1350;

interface ShareCardData {
  scene: Scene;
  sessionSec: number;
  totalSec: number;
  streak: number;
}

/** Renders the session as a portrait image: the scene with the numbers over it. */
async function renderShareCard(data: ShareCardData): Promise<Blob> {
  const image = new Image();
  image.src = data.scene.imageUrl;
  await image.decode();

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable");

  const scale = Math.max(WIDTH / image.width, HEIGHT / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  ctx.drawImage(image, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height);

  const shade = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  shade.addColorStop(0, "rgba(10, 8, 6, 0.35)");
  shade.addColorStop(0.45, "rgba(10, 8, 6, 0.15)");
  shade.addColorStop(1, "rgba(10, 8, 6, 0.85)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const family = getComputedStyle(document.body).fontFamily;
  const write = (text: string, y: number, size: number, weight: number, alpha = 1) => {
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillStyle = `rgba(250, 246, 240, ${alpha})`;
    ctx.fillText(text, 80, y);
  };
  write("I focused for", 1010, 44, 500, 0.8);
  write(formatDurationShort(data.sessionSec), 1140, 132, 700);
  write(
    `${data.streak}-day streak  ·  ${formatDurationShort(data.totalSec)} in total`,
    1210,
    38,
    500,
    0.8,
  );
  write(window.location.host, 1280, 32, 500, 0.6);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Image export failed"))),
      "image/png",
    );
  });
}

/** Opens the system share sheet on touch devices, downloads the image elsewhere. */
export async function shareSession(data: ShareCardData): Promise<void> {
  const blob = await renderShareCard(data);
  const file = new File([blob], "focus-session.png", { type: "image/png" });
  const touch = window.matchMedia("(pointer: coarse)").matches;

  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      // Closing the share sheet is not a failure.
      if ((error as DOMException).name !== "AbortError") throw error;
    }
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
