"use client";
import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { chapters, clamp, type Chapter } from "@/lib/motion/chapters";
import { subscribeScrollFrame } from "./scheduler";
import { useMotionPolicy } from "./MotionProvider";
let active: Chapter = null;
const listeners = new Set<() => void>();
function publish(value: Chapter) { if (value !== active) { active = value; listeners.forEach(fn => fn()); } }
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export function useActiveChapter() { return useSyncExternalStore(subscribe, () => active, () => null); }
/** Native document position is the sole timeline. No wheel interception or virtual scroll. */
export function ScrollChoreography() {
  const pathname = usePathname();
  const { mode, ambientEnabled } = useMotionPolicy();
  useEffect(() => {
    if (!ambientEnabled) { publish(null); return; }
    let targets: { key: Exclude<Chapter, null>; node: HTMLElement; top: number; height: number }[] = [];
    let dirty = true;
    let disposed = false;
    const stage = document.querySelector<HTMLElement>(".hero-stage");
    const heroNode = document.getElementById("Hero");
    function pinHero() { if (stage && heroNode) { const eligible = mode === "full" && innerWidth >= 1024 && heroNode.offsetHeight <= innerHeight + 2 && innerHeight >= 600; stage.dataset.pinned = String(eligible); } }
    let frame = 0;
    const root = document.documentElement;
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => { dirty = true; queue(); }) : undefined;
    function scan() {
      observer?.disconnect();
      targets = chapters.flatMap(({ key, fragment }) => { const node = document.getElementById(fragment); return node ? [{ key, node, top: 0, height: 0 }] : []; });
      for (const { node } of targets) observer?.observe(node);
      observer?.observe(document.body); dirty = true;
    }
    function measure() {
      pinHero();
      for (const target of targets) { const geometry = target.node.getBoundingClientRect(); const stage = target.key === "home" ? target.node.closest<HTMLElement>(".hero-stage") : null; target.top = (stage?.getBoundingClientRect().top ?? geometry.top) + scrollY; target.height = stage?.offsetHeight ?? geometry.height; }
      dirty = false;
    }
    function update() {
      if (disposed || document.hidden) return;
      if (dirty) measure();
      const reading = scrollY + innerHeight * .32;
      let nearest: typeof targets[number] | undefined;
      for (const target of targets) {
        if (!target.node.isConnected) continue;
        const { node, top, height } = target;
        const p = clamp((reading - top) / Math.max(1, height));
        const entry = clamp((scrollY + innerHeight - top) / Math.max(1, Math.min(innerHeight * .7, height)));
        const exit = clamp((scrollY - top - height + innerHeight) / Math.max(1, innerHeight));
        if (top <= reading && top + height > reading) nearest = target;
        if (top + height < scrollY - innerHeight || top > scrollY + innerHeight * 2) continue;
        node.style.setProperty("--chapter-progress", p.toFixed(4));
        node.style.setProperty("--chapter-entry", entry.toFixed(4));
        node.style.setProperty("--chapter-exit", exit.toFixed(4));
      }
      publish(nearest?.key ?? targets.find(t => t.top > reading)?.key ?? targets.at(-1)?.key ?? null);
      const hero = targets.find(t => t.key === "home")?.node;
      if (hero) {
        const about = document.getElementById("about"), rect = hero.getBoundingClientRect();
        const coverage = mode === "full" && about ? clamp((rect.bottom - about.getBoundingClientRect().top) / Math.max(1, rect.height)) : 0;
        hero.style.setProperty("--hero-cover", coverage.toFixed(4));
        hero.style.setProperty("--hero-depth", clamp(-rect.top / Math.max(1, rect.height)).toFixed(4));
      }
      const activeMedia = document.querySelectorAll<HTMLElement>("[data-motion='profile-media'], .project-spotlight [data-motion='project-image']");
      if (mode === "full") for (const media of activeMedia) { const r = media.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) media.style.setProperty("--media-progress", clamp((innerHeight - r.top) / Math.max(1, innerHeight + r.height)).toFixed(4)); }
      root.dataset.activeChapter = nearest?.key ?? "";
    }
    function queue() { if (!disposed && !frame) frame = requestAnimationFrame(() => { frame = 0; update(); }); }
    const invalidate = () => { dirty = true; queue(); };
    const mutations = typeof MutationObserver !== "undefined" ? new MutationObserver(() => { dirty = true; queue(); }) : undefined;
    scan(); update();
    mutations?.observe(document.querySelector("main") ?? document.body, { childList: true, subtree: true });
    const unsub = subscribeScrollFrame(update);
    window.addEventListener("resize", invalidate); document.fonts?.ready.then(invalidate).catch(() => {});
    return () => { disposed = true; if (stage) delete stage.dataset.pinned; observer?.disconnect(); mutations?.disconnect(); unsub(); cancelAnimationFrame(frame); window.removeEventListener("resize", invalidate); for (const {node} of targets) for (const property of ["--chapter-progress", "--chapter-entry", "--chapter-exit", "--hero-cover", "--hero-depth"]) node.style.removeProperty(property); document.querySelectorAll<HTMLElement>("[data-motion='profile-media'], [data-motion='project-image']").forEach(node => node.style.removeProperty("--media-progress")); delete root.dataset.activeChapter; publish(null); };
  }, [pathname, mode, ambientEnabled]);
  return null;
}
