"use client";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

type VisibilityListener = (visible: boolean) => void;
const targets = new Map<Element, { callbacks: Set<VisibilityListener>; visible?: boolean }>();
let observer: IntersectionObserver | undefined;
export function observeVisibility(element: Element, listener: VisibilityListener): () => void {
  if (typeof IntersectionObserver === "undefined") { listener(false); return () => {}; }
  if (!observer) observer = new IntersectionObserver(entries => {
    for (const entry of entries) { const target = targets.get(entry.target); if (target) { target.visible = entry.isIntersecting; target.callbacks.forEach(fn => fn(entry.isIntersecting)); } }
  }, { threshold: 0 });
  const target: { callbacks: Set<VisibilityListener>; visible?: boolean } = targets.get(element) ?? { callbacks: new Set<VisibilityListener>() };
  if (!targets.has(element)) { targets.set(element, target); observer.observe(element); }
  target.callbacks.add(listener);
  if (target.visible !== undefined) listener(target.visible);
  return () => {
    target.callbacks.delete(listener);
    if (!target.callbacks.size) { observer?.unobserve(element); targets.delete(element); }
    if (!targets.size) { observer?.disconnect(); observer = undefined; }
  };
}
export function useVisibility<T extends HTMLElement = HTMLDivElement>() {
  const [element, setElement] = useState<T | null>(null);
  const [visible, setVisible] = useState(false);
  const ref = useCallback((node: T | null) => setElement(node), []);
  useEffect(() => { if (element) return observeVisibility(element, setVisible); }, [element]);
  return { ref, visible };
}
const subscribePage = (fn: () => void) => { document.addEventListener("visibilitychange", fn); return () => document.removeEventListener("visibilitychange", fn); };
export function usePageVisibility() { return useSyncExternalStore(subscribePage, () => document.visibilityState === "visible", () => false); }
const pointerQuery = "(hover: hover) and (pointer: fine)";
const subscribePointer = (fn: () => void) => { const media = matchMedia(pointerQuery); media.addEventListener("change", fn); return () => media.removeEventListener("change", fn); };
export function usePointerCapabilities() { return useSyncExternalStore(subscribePointer, () => matchMedia(pointerQuery).matches, () => false); }
