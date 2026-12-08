"use client";
import { ActionButton, PortfolioIcon } from "@/components/ui/Buttons";
import { useState } from "react";

import type { Media } from "@/content/types";
import { ScrollImageExpansion } from "../motion/Surfaces";
import { useMotionPolicy } from "../motion/MotionProvider";
import { ResponsiveMedia } from "../ui/ResponsiveMedia";
import { TechnicalCorners } from "../ui/TechnicalCorners";

/** A deliberate video enhancement of the original circular portrait, not a second page background. */
export function AboutPortrait({ still, video, name, priority = false }: { still: Media; video?: Media; name: string; priority?: boolean }) {
  const { mode, ambientEnabled } = useMotionPolicy();
  const [selected, setSelected] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const useVideo = !!video && selected && mode === "full" && !unavailable;
  const media = useVideo && video ? {
    ...video, alt: still.alt,
    ...(still.kind === "image" ? { poster: still.src, posterVariants: still.variants } : {}),
  } : still;
  return <div className="about-portrait-group relative mx-auto flex shrink-0 flex-col items-center gap-3 lg:mx-0">
    <ScrollImageExpansion className="relative h-48 w-48 max-w-full" data-motion="profile-media">
      <TechnicalCorners padding={2} width={7} height={7} radius="xl" />
      <div className="about-portrait group relative h-full w-full overflow-hidden rounded-full border-4 border-primary/30 shadow-2xl">
        <ResponsiveMedia media={media} sizes="192px" priority={priority} fallbackLabel={name} playVideo={useVideo && ambientEnabled} loop
          onPlaybackUnavailable={() => { setUnavailable(true); setSelected(false); }} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
      </div>
    </ScrollImageExpansion>
    {video && !unavailable && <ActionButton as="button" magnetic={false} type="button" className="profile-video-toggle min-h-11 text-xs" variant="ghost" disabled={!selected && (mode !== "full" || !ambientEnabled)} aria-pressed={selected} onClick={() => setSelected(previous => !previous)}>
      {selected ? <PortfolioIcon name="ImageIcon" size={15} /> : <PortfolioIcon name="Play" size={15} />}{selected ? "Show portrait" : "Play profile video"}
    </ActionButton>}
    {unavailable && <p role="status" className="max-w-48 text-center font-mono text-xs text-muted">Profile video unavailable. Showing the portrait.</p>}
  </div>;
}
