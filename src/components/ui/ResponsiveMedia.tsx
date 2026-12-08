"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { ImageVariant, Media } from "@/content/types";
import { useMotionPolicy } from "../motion/MotionProvider";
import { useVisibility } from "../motion/visibility";

interface PictureProps { src: string; variants: readonly ImageVariant[]; alt: string; width: number; height: number; sizes: string; priority: boolean; className?: string; onError?: () => void; }
function srcSet(variants: readonly ImageVariant[], format: ImageVariant["format"]) {
  const matching = variants.filter(v => v.format === format).sort((a, b) => a.width - b.width);
  return matching.length ? matching.map(v => `${v.src} ${v.width}w`).join(", ") : undefined;
}
function Picture({ src, variants, alt, width, height, sizes, priority, className = "", onError }: PictureProps) {
  const avif = srcSet(variants, "avif"), webp = srcSet(variants, "webp");
  const fallback = srcSet(variants, "jpeg") ?? srcSet(variants, "png");
  return <picture className={`block h-full w-full ${className}`}>
    {avif && <source type="image/avif" srcSet={avif} sizes={sizes} />}{webp && <source type="image/webp" srcSet={webp} sizes={sizes} />}
    {/* Static export uses already-prepared files, not the Next runtime optimizer. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} srcSet={fallback} sizes={fallback ? sizes : undefined} alt={alt} width={width} height={height} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding={priority ? "auto" : "async"} className="h-full w-full [object-fit:inherit] [object-position:inherit]" onError={onError} />
  </picture>;
}
export function MediaFallback({ alt = "", label, className = "" }: { alt?: string; label?: string; className?: string }) {
  const initials = label?.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0] ?? "").join("").toUpperCase();
  return <div {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true as const })} className={`relative grid h-full min-h-12 w-full place-items-center overflow-hidden bg-primary/10 text-accent ${className}`}><div aria-hidden="true" className="technical-grid absolute inset-0 opacity-50 mask-linear-fade" /><span aria-hidden="true" className="relative font-mono text-2xl font-bold tracking-widest">{initials || "◇"}</span></div>;
}
export interface ResponsiveMediaProps {
  media: Media; sizes?: string; priority?: boolean; fit?: "cover" | "contain"; className?: string; fallbackLabel?: string;
  /** Video stays poster-only unless its owner explicitly enables playback. */
  playVideo?: boolean; loop?: boolean; onEnded?: () => void; onPlaybackUnavailable?: () => void;
  /** Optional native video controls are owned by the calling section instead. */
}
function ImageMedia({ media, sizes = "100vw", priority = false, fit = "cover", className = "", fallbackLabel }: ResponsiveMediaProps) {
  const [failed, setFailed] = useState(false);
  const objectFit = fit === "contain" ? "object-contain" : "object-cover";
  return <div className={`relative block h-full w-full min-w-0 ${className}`} style={{ aspectRatio: `${media.width} / ${media.height}` }}>
    {failed || media.kind === "fallback" ? <MediaFallback alt={media.alt} label={fallbackLabel} /> : <Picture src={media.src} variants={media.variants} alt={media.alt} width={media.width} height={media.height} sizes={sizes} priority={priority} className={objectFit} onError={() => setFailed(true)} />}
  </div>;
}
function VideoMedia({ media, sizes = "100vw", priority = false, fit = "cover", className = "", fallbackLabel, playVideo = false, loop = false, onEnded, onPlaybackUnavailable }: ResponsiveMediaProps) {
  const { ref, visible } = useVisibility<HTMLDivElement>();
  const { ambientEnabled, mode } = useMotionPolicy();
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const failureCallback = useRef(onPlaybackUnavailable);
  useEffect(() => { failureCallback.current = onPlaybackUnavailable; }, [onPlaybackUnavailable]);
  const failureReported = useRef(false);
  const reportFailure = useCallback(() => {
    if (failureReported.current) return;
    failureReported.current = true;
    setFailed(true);
    failureCallback.current?.();
  }, []);
  const [posterFailed, setPosterFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const eligible = playVideo && visible && ambientEnabled && mode === "full" && !failed;
  const objectFit = fit === "contain" ? "object-contain" : "object-cover";
  useEffect(() => {
    const element = video.current;
    if (!element || !eligible) return;
    let active = true;
    element.muted = true;
    element.src = media.src;
    element.play().catch(() => { if (active) reportFailure(); });
    return () => { active = false; element.pause(); element.removeAttribute("src"); element.load(); };
  }, [eligible, media.src, reportFailure]);
  const poster: ReactNode = media.poster && !posterFailed ? <Picture src={media.poster} variants={media.posterVariants ?? []} alt={media.alt} width={media.width} height={media.height} sizes={sizes} priority={priority} className={objectFit} onError={() => setPosterFailed(true)} /> : <MediaFallback alt={media.alt} label={fallbackLabel} />;
  return <div ref={ref} className={`relative h-full w-full min-w-0 ${className}`} style={{ aspectRatio: `${media.width} / ${media.height}` }}>
    {poster}<video ref={video} muted playsInline loop={loop} preload="none" aria-hidden="true" tabIndex={-1} className={`pointer-events-none absolute inset-0 h-full w-full ${objectFit} ${eligible && playing ? "opacity-100" : "opacity-0"}`} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); onEnded?.(); }} onError={() => { if (eligible && video.current?.hasAttribute("src")) reportFailure(); }} />
  </div>;
}
export function ResponsiveMedia(props: ResponsiveMediaProps) {
  // A changed source resets the one-shot fallback and playback lifecycle.
  return props.media.kind === "video" ? <VideoMedia key={props.media.src} {...props} /> : <ImageMedia key={props.media.src} {...props} />;
}
