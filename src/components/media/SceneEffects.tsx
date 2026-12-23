"use client";

import { useEffect, useRef } from "react";
import type { Scene, SceneEffect } from "@/data/scenes";

/** Canvas size. Same 16:9 box as the artwork, so `object-cover` lines both up. */
const WIDTH = 960;
const HEIGHT = 540;
const FRAME_MS = 1000 / 30;
const FULL_AREA = [{ x: 0, y: 0, width: 1, height: 1 }] as const;

interface Particle {
  x: number;
  y: number;
  /** 0..1, varies size, speed and brightness together (a cheap depth cue). */
  depth: number;
  phase: number;
}

const COUNTS: Record<SceneEffect, number> = {
  rain: 220,
  snow: 160,
  fireflies: 34,
  stars: 90,
  dust: 46,
};

/** Draws one frame. Positions are a pure function of time, so nothing drifts. */
const DRAW: Record<
  SceneEffect,
  (ctx: CanvasRenderingContext2D, p: Particle, t: number) => void
> = {
  rain(ctx, { x, y, depth }, t) {
    const length = 8 + depth * 14;
    const top = ((y * HEIGHT + t * (380 + depth * 320)) % (HEIGHT + 40)) - 20;
    const left = x * WIDTH - top * 0.06;
    ctx.strokeStyle = `rgba(190, 210, 245, ${0.22 + depth * 0.4})`;
    ctx.lineWidth = 0.8 + depth * 0.7;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left - length * 0.06, top + length);
    ctx.stroke();
  },
  snow(ctx, { x, y, depth, phase }, t) {
    const top = ((y * HEIGHT + t * (14 + depth * 26)) % (HEIGHT + 10)) - 5;
    const left = x * WIDTH + Math.sin(t * 0.6 + phase) * 10;
    dot(ctx, left, top, 0.7 + depth * 1.6, `rgba(240, 245, 255, ${0.35 + depth * 0.5})`);
  },
  fireflies(ctx, { x, y, depth, phase }, t) {
    const left = x * WIDTH + Math.sin(t * 0.23 + phase) * 46;
    const top = HEIGHT * (0.45 + y * 0.52) + Math.cos(t * 0.31 + phase * 2) * 24;
    const glow = Math.max(0, Math.sin(t * (0.5 + depth * 0.5) + phase)) ** 2;
    dot(ctx, left, top, 7 + depth * 5, `rgba(255, 214, 110, ${glow * 0.14})`);
    dot(ctx, left, top, 1.2 + depth, `rgba(255, 236, 170, ${glow * 0.95})`);
  },
  stars(ctx, { x, y, depth, phase }, t) {
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.25 + depth * 0.4) + phase));
    dot(ctx, x * WIDTH, y * HEIGHT * 0.38, 0.5 + depth, `rgba(225, 232, 255, ${twinkle * 0.8})`);
  },
  dust(ctx, { x, y, depth, phase }, t) {
    const top = HEIGHT - ((y * HEIGHT + t * (4 + depth * 7)) % HEIGHT);
    const left = x * WIDTH + Math.sin(t * 0.2 + phase) * 24;
    const glow = 0.25 + 0.45 * Math.abs(Math.sin(t * 0.4 + phase));
    dot(ctx, left, top, 0.8 + depth * 1.5, `rgba(255, 205, 130, ${glow})`);
  },
};

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** A shooting star crosses the sky for about a second, every nine seconds. */
function drawShootingStar(ctx: CanvasRenderingContext2D, t: number) {
  const progress = (t % 9) / 1.1;
  if (progress > 1) return;
  const seed = Math.floor(t / 9);
  const x = WIDTH * (0.15 + ((seed * 0.37) % 0.6)) + progress * 230;
  const y = HEIGHT * (0.04 + ((seed * 0.13) % 0.12)) + progress * 90;
  const trail = ctx.createLinearGradient(x, y, x - 80, y - 31);
  trail.addColorStop(0, `rgba(240, 244, 255, ${Math.sin(progress * Math.PI)})`);
  trail.addColorStop(1, "rgba(240, 244, 255, 0)");
  ctx.strokeStyle = trail;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 80, y - 31);
  ctx.stroke();
}

interface SceneEffectsProps {
  effect: SceneEffect;
  areas?: Scene["effectAreas"];
  /** Reduced motion: draw a single still frame. */
  still: boolean;
}

/** Weather and light over the still artwork, drawn on one small canvas. */
export function SceneEffects({ effect, areas = FULL_AREA, still }: SceneEffectsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    const particles: Particle[] = Array.from({ length: COUNTS[effect] }, () => ({
      x: Math.random(),
      y: Math.random(),
      depth: Math.random(),
      phase: Math.random() * Math.PI * 2,
    }));

    const draw = (t: number) => {
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      ctx.save();
      ctx.beginPath();
      for (const area of areas) {
        ctx.rect(area.x * WIDTH, area.y * HEIGHT, area.width * WIDTH, area.height * HEIGHT);
      }
      ctx.clip();
      for (const particle of particles) DRAW[effect](ctx, particle, t);
      if (effect === "stars" && !still) drawShootingStar(ctx, t);
      ctx.restore();
    };

    if (still) {
      draw(2);
      return;
    }

    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now - last < FRAME_MS - 2) return;
      last = now;
      draw(now / 1000);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [effect, areas, still]);

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      className="absolute inset-0 size-full object-cover"
    />
  );
}
