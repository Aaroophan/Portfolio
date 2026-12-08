"use client";
import { observeVisibility } from "./visibility";
/** Deterministic PRNG; never called during render to choose changing layout. */
export function seededRandom(seed: string) {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i++) { state ^= seed.charCodeAt(i); state = Math.imul(state, 16777619); }
  return () => { state = (state + 0x6d2b79f5) | 0; let n = Math.imul(state ^ state >>> 15, 1 | state); n ^= n + Math.imul(n ^ n >>> 7, 61 | n); return ((n ^ n >>> 14) >>> 0) / 4294967296; };
}
type AmbientEntry = { visible: boolean; due: number; delay: number; tick: () => void };
const entries = new Set<AmbientEntry>();
let timer: ReturnType<typeof setInterval> | undefined;
function reconcile() {
  const shouldRun = [...entries].some(entry => entry.visible);
  if (shouldRun && timer === undefined) timer = setInterval(() => {
    const now = performance.now();
    for (const entry of entries) if (entry.visible && now >= entry.due) { entry.due = now + entry.delay; entry.tick(); }
  }, 100);
  if (!shouldRun && timer !== undefined) { clearInterval(timer); timer = undefined; }
}
export function registerAmbient(element: HTMLElement, delay: number, tick: () => void) {
  const entry = { visible: false, due: 0, delay: Math.max(250, delay), tick };
  entries.add(entry);
  const stop = observeVisibility(element, visible => { entry.visible = visible; entry.due = performance.now() + entry.delay; reconcile(); });
  return () => { stop(); entries.delete(entry); reconcile(); };
}

/** Coalesced native scroll/resize subscription. Consumers write refs or CSS variables. */
const scrollListeners = new Set<(time: number) => void>();
let frame: number | undefined;
let resize: ResizeObserver | undefined;
function schedule() {
  if (frame !== undefined || !scrollListeners.size || document.hidden) return;
  frame = requestAnimationFrame(time => { frame = undefined; if (!document.hidden) scrollListeners.forEach(fn => fn(time)); });
}
export function subscribeScrollFrame(fn: (time: number) => void) {
  scrollListeners.add(fn);
  if (scrollListeners.size === 1) {
    window.addEventListener("scroll", schedule, { passive: true }); window.addEventListener("resize", schedule, { passive: true }); document.addEventListener("visibilitychange", schedule); window.addEventListener("popstate", schedule); window.addEventListener("hashchange", schedule); document.addEventListener("load", schedule, true); document.fonts?.ready.then(schedule).catch(() => {});
    if (typeof ResizeObserver !== "undefined") { resize = new ResizeObserver(schedule); resize.observe(document.documentElement); if (document.body) resize.observe(document.body); }
  }
  schedule();
  return () => {
    scrollListeners.delete(fn);
    if (!scrollListeners.size) { window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); document.removeEventListener("visibilitychange", schedule); window.removeEventListener("popstate", schedule); window.removeEventListener("hashchange", schedule); document.removeEventListener("load", schedule, true); resize?.disconnect(); resize = undefined; if (frame !== undefined) cancelAnimationFrame(frame); frame = undefined; }
  };
}

/** One passive pointer source for cinematic consumers; coalesce native events to one frame. */
type PointerSubscriber = { move: (event: PointerEvent) => void; clear: () => void };
const pointerSubscribers = new Set<PointerSubscriber>();
let pointerFrame = 0;
let pointerEvent: PointerEvent | undefined;
function dispatchPointer(event: PointerEvent) {
  pointerEvent = event;
  if (!pointerFrame) pointerFrame = requestAnimationFrame(() => {
    pointerFrame = 0; const latest = pointerEvent; pointerEvent = undefined;
    if (latest && !document.hidden) pointerSubscribers.forEach(subscriber => subscriber.move(latest));
  });
}
function clearPointer() {
  cancelAnimationFrame(pointerFrame); pointerFrame = 0; pointerEvent = undefined;
  pointerSubscribers.forEach(subscriber => subscriber.clear());
}
export function subscribePointer(move: PointerSubscriber["move"], clear: PointerSubscriber["clear"]) {
  const subscriber = { move, clear }; pointerSubscribers.add(subscriber);
  if (pointerSubscribers.size === 1) {
    document.addEventListener("pointermove", dispatchPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", clearPointer);
    window.addEventListener("blur", clearPointer);
  }
  return () => {
    pointerSubscribers.delete(subscriber);
    if (!pointerSubscribers.size) {
      document.removeEventListener("pointermove", dispatchPointer);
      document.documentElement.removeEventListener("pointerleave", clearPointer);
      window.removeEventListener("blur", clearPointer);
      clearPointer();
    }
  };
}
