"use client";
import { useEffect, useState, type CSSProperties } from "react";
import type { Media } from "@/content/types";
import { ResponsiveMedia } from "./ResponsiveMedia";
import { useVisibility } from "../motion/visibility";
import { ParallaxLayer } from "../motion/Surfaces";
import { useActiveChapter } from "../motion/ScrollChoreography";
import { useMotionPolicy } from "../motion/MotionProvider";

interface PendingSlide { index: number; ticket: number; ready: boolean; holdDone: boolean; }
interface SequenceState { current: number; pending: PendingSlide | null; rejected: readonly number[]; ticket: number; playbackFailed: boolean; reduced: boolean; }
interface FadingBackgroundProps { media: readonly Media[]; holdMs: number; fadeMs: number; }
const initial: SequenceState = { current: 0, pending: null, rejected: [], ticket: 0, playbackFailed: false, reduced: false };
const loadDeadlineMs = 10000;
function nextIndex(media: readonly Media[], state: SequenceState) {
  for (let offset = 1; offset < media.length; offset++) {
    const index = (state.current + offset) % media.length;
    const asset = media[index];
    if (!state.rejected.includes(index) && asset.kind !== "fallback" && (asset.kind !== "video" || asset.poster)) return index;
  }
  return undefined;
}
function queue(media: readonly Media[], state: SequenceState, holdDone: boolean): SequenceState {
  if (state.reduced) return state;
  const index = nextIndex(media, state);
  return index === undefined ? { ...state, pending: null } : { ...state, ticket: state.ticket + 1, pending: { index, ticket: state.ticket + 1, ready: false, holdDone } };
}
function BackgroundSequence({ media, holdMs, fadeMs }: FadingBackgroundProps) {
  const { ref, visible } = useVisibility<HTMLDivElement>();
  const { mode, ambientEnabled } = useMotionPolicy();
  const chapter = useActiveChapter();
  const active = visible && ambientEnabled && (chapter === null || chapter === "home");
  const reduced = mode === "reduced";
  const [state, setState] = useState<SequenceState>(() => ({ ...initial, reduced }));
  // Reset the two slots before rendering after a reduced-motion change. No stale decoded
  // state is carried over from a slide that has been unmounted.
  if (state.reduced !== reduced) setState({ ...initial, reduced });
  const { current, pending, playbackFailed } = state;
  const currentAsset = media[current];
  const isVideo = currentAsset?.kind === "video";
  const canAdvance = nextIndex(media, state) !== undefined;
  const playingVideo = isVideo && mode === "full" && !playbackFailed;
  const lead = Math.min(800, Math.floor(holdMs / 3));
  const fading = !!pending?.ready && !!pending.holdDone;
  const pendingTicket = pending?.ticket;
  const pendingReady = pending?.ready;
  const holdDone = pending?.holdDone;
  // Only one phase timer owns advancing the visible slide. Preload the next picture shortly before the hold ends.
  useEffect(() => {
    if (!active || pendingTicket !== undefined || !canAdvance || !currentAsset) return;
    const delay = playingVideo ? Math.max(holdMs, Math.ceil((currentAsset.duration ?? 15) * 1000) + 5000) : holdMs - lead;
    const timer = window.setTimeout(() => setState(previous => {
      if (previous.current !== current || previous.pending) return previous;
      // The video deadline also handles stalled playback or a missing ended event.
      return queue(media, previous, !!playingVideo);
    }), delay);
    return () => window.clearTimeout(timer);
  }, [active, canAdvance, current, currentAsset, holdMs, lead, media, pendingTicket, playingVideo]);
  useEffect(() => {
    if (!active || pendingTicket === undefined || holdDone) return;
    const timer = window.setTimeout(() => setState(previous => previous.pending?.ticket === pendingTicket ? { ...previous, pending: { ...previous.pending, holdDone: true } } : previous), lead);
    return () => window.clearTimeout(timer);
  }, [active, holdDone, lead, pendingTicket]);
  useEffect(() => {
    if (!active || pendingTicket === undefined || pendingReady) return;
    const timer = window.setTimeout(() => setState(previous => {
      const slide = previous.pending;
      if (!slide || slide.ticket !== pendingTicket || slide.ready) return previous;
      return queue(media, { ...previous, rejected: [...previous.rejected, slide.index], pending: null }, true);
    }), loadDeadlineMs);
    return () => window.clearTimeout(timer);
  }, [active, media, pendingReady, pendingTicket]);
  useEffect(() => {
    if (!active || !fading || pendingTicket === undefined) return;
    const timer = window.setTimeout(() => setState(previous => {
      const slide = previous.pending;
      if (!slide || slide.ticket !== pendingTicket) return previous;
      return { ...previous, current: slide.index, pending: null, playbackFailed: false };
    }), fadeMs);
    return () => window.clearTimeout(timer);
  }, [active, fadeMs, fading, pendingTicket]);
  const visibleIndex = reduced ? 0 : current;
  const indices = !reduced && pending ? [current, pending.index] : [visibleIndex];
  return <div ref={ref} aria-hidden="true" className="hero-photography absolute inset-0 z-0 overflow-hidden bg-background" data-scene-slot="hero-photography" style={{ "--hero-fade-ms": `${fadeMs}ms` } as CSSProperties}>
    <ParallaxLayer className="hero-photo-stack absolute inset-0">
      {indices.map(index => {
        const asset = media[index];
        const incoming = !reduced && pending?.index === index;
        const ticket = incoming ? pending?.ticket : undefined;
        const showIncoming = incoming && fading && active;
        return <div key={index} className="hero-photo-slot absolute inset-0" data-incoming={incoming ? "true" : "false"} data-show={showIncoming ? "true" : "false"} data-active={active ? "true" : "false"}>
          <ResponsiveMedia media={asset} sizes="100vw" priority={index === 0 && current === 0 && !incoming && state.ticket === 0} eager fit="cover" playVideo={!reduced && !incoming && active && !playbackFailed && mode === "full"} loop={media.length === 1}
            onReady={ticket === undefined ? undefined : () => setState(previous => previous.pending?.ticket === ticket && !previous.pending.ready ? { ...previous, pending: { ...previous.pending, ready: true } } : previous)}
            onMediaUnavailable={() => setState(previous => {
              if (ticket !== undefined && previous.pending?.ticket === ticket) {
                const rejectedSlide = { ...previous, rejected: [...previous.rejected, index], pending: null };
                return active ? queue(media, rejectedSlide, true) : rejectedSlide;
              }
              if (previous.current !== index || previous.rejected.includes(index)) return previous;
              return { ...previous, rejected: [...previous.rejected, index] };
            })}
            onPlaybackUnavailable={() => setState(previous => previous.current === index && !previous.playbackFailed ? { ...previous, playbackFailed: true } : previous)}
            onEnded={() => { if (active && canAdvance && mode === "full") setState(previous => previous.current === index && !previous.pending ? queue(media, previous, true) : previous); }} />
        </div>;
      })}
    </ParallaxLayer>
    <div className="hero-photo-scrim absolute inset-0 pointer-events-none" />
  </div>;
}
/** Only the first picture is prerendered. A changed media list resets the controller. */
export function FadingBackground(props: FadingBackgroundProps) {
  if (!props.media.length) return <div aria-hidden="true" className="absolute inset-0 bg-background technical-grid mask-linear-fade" />;
  const key = JSON.stringify(props.media.map(asset => [asset.kind, asset.src, asset.poster]));
  return <BackgroundSequence key={key} {...props} />;
}
export default FadingBackground;
