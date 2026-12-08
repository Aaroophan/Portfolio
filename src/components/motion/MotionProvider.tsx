"use client";
import { ActionButton } from "@/components/ui/Buttons";
import { createContext, useContext, useEffect, useMemo, useCallback, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePageVisibility, usePointerCapabilities } from "./visibility";
import { constrainedDevice, GRAPHICS_BUDGET, type GraphicsTier } from "@/lib/motion/graphics-quality";
export type MotionMode = "full" | "balanced" | "reduced";
const storageKey = "portfolio:motion";
const reducedQuery = "(prefers-reduced-motion: reduce)";
const wideQuery = "(min-width: 1024px) and (min-height: 600px)";
const isMode = (v: unknown): v is MotionMode => v === "full" || v === "balanced" || v === "reduced";
const listeners = new Set<() => void>();
let preference: MotionMode | null | undefined;
let paused = false;
let overlays = 0;
function readPreference() {
  if (preference === undefined) {
    try { const stored = localStorage.getItem(storageKey); preference = isMode(stored) ? stored : null; }
    catch { preference = null; }
  }
  return preference;
}
function emit() { listeners.forEach(fn => fn()); }
function setPreference(mode: MotionMode | null) {
  if (mode !== null && !isMode(mode)) return;
  preference = mode;
  try { if (mode === null) localStorage.removeItem(storageKey); else localStorage.setItem(storageKey, mode); } catch { /* retain in-memory choice */ }
  emit();
}
function setPaused(value: boolean) { paused = value; emit(); }
/** Reference-counted so a drawer/dialog can overlap without accidentally resuming ambient motion. */
export function suspendAmbientMotion() {
  overlays += 1; emit(); let released = false;
  return () => { if (!released) { released = true; overlays = Math.max(0, overlays - 1); emit(); } };
}
function read() { return `${readPreference() ?? "default"}:${paused ? 1 : 0}:${overlays > 0 ? 1 : 0}:${matchMedia(reducedQuery).matches ? 1 : 0}:${matchMedia(wideQuery).matches ? 1 : 0}`; }
let detach: (() => void) | undefined;
function subscribe(fn: () => void) {
  listeners.add(fn);
  if (!detach) {
    const reduced = matchMedia(reducedQuery), wide = matchMedia(wideQuery);
    const storage = (e: StorageEvent) => { if (e.key === storageKey || e.key === null) { preference = isMode(e.newValue) ? e.newValue : null; emit(); } };
    reduced.addEventListener("change", emit); wide.addEventListener("change", emit); window.addEventListener("storage", storage);
    detach = () => { reduced.removeEventListener("change", emit); wide.removeEventListener("change", emit); window.removeEventListener("storage", storage); };
  }
  return () => { listeners.delete(fn); if (!listeners.size) { detach?.(); detach = undefined; } };
}
export interface MotionPolicy {
  graphicsTier: GraphicsTier;
  reportGraphicsPressure: () => void;
  reportGraphicsHealthy: () => void;
  graphicsFallback: () => void;
  preference: MotionMode | null;
  mode: MotionMode;
  paused: boolean;
  overlayOpen: boolean;
  pageVisible: boolean;
  finePointer: boolean;
  ambientEnabled: boolean;
  setPreference: (mode: MotionMode | null) => void;
  setPaused: (paused: boolean) => void;
}
const MotionContext = createContext<MotionPolicy | null>(null);
export function MotionProvider({ defaultMode, children }: { defaultMode: MotionMode; children: ReactNode }) {
  const value = useSyncExternalStore(subscribe, read, () => "default:0:0:1:0");
  const [saved, pause, overlay, osReduced, wide] = value.split(":");
  const pageVisible = usePageVisibility(), finePointer = usePointerCapabilities();
  const [constrained, setConstrained] = useState(false);
  const [graphicsTier, setGraphicsTier] = useState<GraphicsTier>(4);
  const lastPressure = useRef(-Infinity), recovered = useRef(false);
  useEffect(() => {
    const connection = (navigator as Navigator & {connection?: EventTarget}).connection;
    const update = () => setConstrained(constrainedDevice());
    update(); connection?.addEventListener("change", update);
    return () => connection?.removeEventListener("change", update);
  }, []);
  const reportGraphicsPressure = useCallback(() => {
    const now = performance.now();
    if (now - lastPressure.current < GRAPHICS_BUDGET.cooldownMs) return;
    lastPressure.current = now;
    setGraphicsTier(tier => Math.max(0, tier - 1) as GraphicsTier);
  }, []);
  const reportGraphicsHealthy = useCallback(() => {
    // One cautious recovery trial per page session; avoid repeated quality oscillation.
    if (recovered.current || performance.now() - lastPressure.current < GRAPHICS_BUDGET.recoveryMs) return;
    setGraphicsTier(tier => {
      if (tier === 0 || tier === 4) return tier;
      return (tier + 1) as GraphicsTier;
    });
    recovered.current = true;
  }, []);
  const graphicsFallback = useCallback(() => { lastPressure.current = performance.now(); setGraphicsTier(0); }, []);
  const chosen = isMode(saved) ? saved : null;
  const requested = chosen ?? defaultMode;
  const mode: MotionMode = osReduced === "1" || requested === "reduced" ? "reduced" : requested === "balanced" || wide !== "1" || !finePointer || constrained ? "balanced" : "full";
  const ambientEnabled = mode !== "reduced" && pause !== "1" && overlay !== "1" && pageVisible;
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motionMode = mode;
    root.dataset.motionPaused = String(!ambientEnabled);
    return () => { delete root.dataset.motionMode; delete root.dataset.motionPaused; };
  }, [mode, ambientEnabled]);
  const context = useMemo<MotionPolicy>(() => ({ graphicsTier, reportGraphicsPressure, reportGraphicsHealthy, graphicsFallback, preference: chosen, mode, paused: pause === "1", overlayOpen: overlay === "1", pageVisible, finePointer, ambientEnabled, setPreference, setPaused }), [graphicsTier, reportGraphicsPressure, reportGraphicsHealthy, graphicsFallback, chosen, mode, pause, overlay, pageVisible, finePointer, ambientEnabled]);
  return <MotionContext.Provider value={context}>{children}</MotionContext.Provider>;
}
export function useMotionPolicy() { const context = useContext(MotionContext); if (!context) throw new Error("MotionProvider is required"); return context; }
export function MotionPreferences() {
  const { preference, setPreference, paused, setPaused, mode, graphicsTier } = useMotionPolicy();
  return <fieldset className="space-y-2"><legend className="font-mono text-xs uppercase">Motion</legend><label className="flex flex-wrap items-center gap-3">Motion level<select className="rounded-lg border border-[var(--control-border)] bg-background p-2" value={preference ?? "default"} onChange={e => setPreference(isMode(e.target.value) ? e.target.value : null)}><option value="default">Default</option><option value="full">Full</option><option value="balanced">Balanced</option><option value="reduced">Reduced</option></select></label><p className="text-xs text-muted">Effective mode: {mode}. Graphics quality: {graphicsTier === 0 ? "static" : graphicsTier === 4 ? "normal" : "adaptive"}. Reduced-motion system preferences take priority.</p><ActionButton as="button" magnetic={false} type="button" variant="outline" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? "Resume ambient motion" : "Pause ambient motion"}</ActionButton></fieldset>;
}
