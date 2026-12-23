"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { SceneEffects } from "@/components/media/SceneEffects";
import { getScene } from "@/data/scenes";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useSettingsStore } from "@/store/settingsStore";

/** Full-bleed artwork: the selected scene, behind both the idle and timer screens. */
export function MainBackground() {
  const hydrated = useSettingsStore((s) => s.hydrated);
  const scene = getScene(useSettingsStore((s) => s.settings.sceneId));
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div aria-hidden className="absolute inset-0 z-0 overflow-hidden">
      {hydrated &&
        (scene.videoUrl ? (
          <SceneVideo
            key={scene.id}
            src={scene.videoUrl}
            poster={scene.imageUrl}
            still={reducedMotion}
          />
        ) : (
          <Image
            key={scene.id}
            src={scene.imageUrl}
            alt=""
            fill
            sizes="100vw"
            loading="eager"
            className="object-cover"
          />
        ))}
      {hydrated && scene.effect && (
        <SceneEffects
          key={`${scene.id}-effect`}
          effect={scene.effect}
          areas={scene.effectAreas}
          still={reducedMotion}
        />
      )}
      <div className="scrim absolute inset-0" />
      <div className="noise absolute inset-0 opacity-[0.05] mix-blend-overlay" />
    </div>
  );
}

function SceneVideo({ src, poster, still }: { src: string; poster: string; still: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (still) {
      video.pause();
    } else {
      void video.play().catch(() => {});
    }
  }, [still]);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      className="size-full object-cover"
    />
  );
}
