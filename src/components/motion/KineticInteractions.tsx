"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { clamp } from "@/lib/motion/chapters";
import { useMotionPolicy } from "./MotionProvider";
import { observeVisibility } from "./visibility";
import { seededRandom, subscribePointer } from "./scheduler";
const CARD = "[data-spotlight-surface],.hero-dossier,.project-archive-card,.project-spotlight,.skill-lane,[data-motion='focused-skill'],.professional-card,.reference-dossier,.contact-channel,.blog-card,.about-interactive-card";
const MAGNET = "[data-action-magnetic='true'],[data-motion='navigation'],[data-motion='hero-link'],.ui-action,.header-action,.footer-social,.contact-submit";
const TILT = "[data-tilt-surface]";
const field = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>+/#";
const small = "abcdefghijklmnopqrstuvwxyz0123456789";
const resetVars = (node: HTMLElement | null, keys: string[]) => { if (node) keys.forEach(key => node.style.removeProperty(key)); };
/** One delegated pointer/RAF loop; no per-card mouse listeners or pointer React state. */
export function KineticInteractions() {
  const pathname = usePathname(), policy = useMotionPolicy();
  const cursor = useRef<HTMLDivElement>(null);
  const revealed = useRef(new WeakSet<Element>());
  useEffect(() => {
    if (!policy.ambientEnabled) return;
    const full = policy.mode === "full" && policy.finePointer;
    const halo = cursor.current;
    let frame = 0, x = 0, y = 0, cx = 0, cy = 0, pointerKnown = false;
    let card: HTMLElement | null = null, magnet: HTMLElement | null = null, magnetHit: HTMLElement | null = null, tilt: HTMLElement | null = null;
    let magnetBounds: DOMRect | null = null, tiltBounds: DOMRect | null = null, cardBounds: DOMRect | null = null;
    let mx = 0, my = 0, tx = 0, ty = 0, ax = 0, ay = 0, rx = 0, ry = 0;
    const random = seededRandom(pathname);
    const active = new Map<HTMLElement, {start: number; last: number; original: string}>();
    const cooldown = new WeakMap<HTMLElement, number>();
    const seen = revealed.current, observers = new Map<HTMLElement, () => void>(), animations = new Set<Animation>();
    const clearScramble = (node: HTMLElement) => { delete node.dataset.glyph; active.delete(node); };
    function startScramble(node: HTMLElement, delay = 0) {
      const original = node.dataset.scrambleChar ?? "";
      const now = performance.now();
      if (!/[\p{L}\p{N}]/u.test(original) || active.has(node) || now - (cooldown.get(node) ?? -1000) < 700 || active.size >= 220) return;
      cooldown.set(node, now); active.set(node, {start: now + delay, last: -1, original}); schedule();
    }
    function cancelText() { for (const node of active.keys()) clearScramble(node); }
    function reveal(node: HTMLElement) {
      if (seen.has(node)) return;
      seen.add(node); observers.get(node)?.(); observers.delete(node);
      const letters = [...node.querySelectorAll<HTMLElement>("[data-scramble-char]")];
      const delay = Math.min(32, 380 / Math.max(1, letters.length));
      letters.forEach((letter, i) => {
        if (typeof letter.animate !== "function") return;
        const animation = letter.animate([{ transform: "translateY(.32em)", opacity: .35 }, { transform: "translateY(0)", opacity: 1 }], { duration: 370, delay: i * delay, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
        animations.add(animation); animation.onfinish = animation.oncancel = () => { animations.delete(animation); };
      });
    }
    function scan() { for (const [node, stop] of observers) if (!node.isConnected) { stop(); observers.delete(node); } document.querySelectorAll<HTMLElement>("[data-split-reveal='true']").forEach(node => { if (seen.has(node) || observers.has(node)) return; const stop = observeVisibility(node, visible => { if (visible) reveal(node); }); if (seen.has(node)) stop(); else observers.set(node, stop); }); }
    const mutation = new MutationObserver(scan); mutation.observe(document.querySelector("main") ?? document.body, { childList: true, subtree: true }); scan();
    function schedule() { if (!frame) frame = requestAnimationFrame(tick); }
    function tick(now: number) {
      frame = 0;
      for (const [node, item] of active) {
        if (!node.isConnected || now - item.start >= 360) { clearScramble(node); continue; }
        if (now < item.start) continue;
        const step = Math.floor((now - item.start) / 65);
        if (step !== item.last) { item.last = step; const pool = /[a-z]/.test(item.original) ? small : field; node.dataset.glyph = pool[Math.floor(random() * pool.length)]; }
      }
      if (full && pointerKnown && halo) { cx += (x-cx); cy += (y-cy); halo.style.transform = `translate3d(${cx}px,${cy}px,0)`; }
      if (magnet && !magnet.isConnected) magnet = magnetHit = null;
      if (tilt && !tilt.isConnected) tilt = null;
      ax += (mx-ax)*.23; ay += (my-ay)*.23; rx += (tx-rx)*.19; ry += (ty-ry)*.19;
      if (magnet) { magnet.style.setProperty("--magnet-x", `${ax.toFixed(2)}px`); magnet.style.setProperty("--magnet-y", `${ay.toFixed(2)}px`); }
      if (tilt) { tilt.style.setProperty("--tilt-x", `${rx.toFixed(2)}deg`); tilt.style.setProperty("--tilt-y", `${ry.toFixed(2)}deg`); }
      if (card && cardBounds) { card.style.setProperty("--spot-x", `${clamp((x-cardBounds.left)/Math.max(1,cardBounds.width))*100}%`); card.style.setProperty("--spot-y", `${clamp((y-cardBounds.top)/Math.max(1,cardBounds.height))*100}%`); }
      if (active.size || (pointerKnown && Math.abs(x-cx)+Math.abs(y-cy)>.5) || Math.abs(mx-ax)+Math.abs(my-ay)+Math.abs(tx-rx)+Math.abs(ty-ry)>.12) schedule();
    }
    function resetPointer() {
      pointerKnown = false; if (halo) halo.dataset.visible = "false";
      if (card) delete card.dataset.spotlight;
      resetVars(magnet,["--magnet-x","--magnet-y"]); resetVars(tilt,["--tilt-x","--tilt-y"]);
      card = magnet = magnetHit = tilt = null; magnetBounds = tiltBounds = cardBounds = null; mx = my = tx = ty = ax = ay = rx = ry = 0;
      cancelText();
    }
    function move(event: PointerEvent) {
      if (!full || event.pointerType !== "mouse") return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target || target.closest("input,textarea,select,[contenteditable],dialog,[data-scene-drag]")) { resetPointer(); return; }
      x = event.clientX; y = event.clientY;
      if (!pointerKnown) { cx = x; cy = y; pointerKnown = true; }
      if (halo) halo.dataset.visible = "true";
      const nextCard = target.closest<HTMLElement>(CARD);
      if (nextCard !== card) { if (card) delete card.dataset.spotlight; card = nextCard; cardBounds = card?.getBoundingClientRect() ?? null; if (card) card.dataset.spotlight = "true"; }
      const nextHit = target.closest<HTMLElement>(MAGNET);
      if (nextHit !== magnetHit) { resetVars(magnet,["--magnet-x","--magnet-y"]); magnetHit = nextHit; magnet = nextHit?.querySelector<HTMLElement>("[data-magnet-inner],.header-nav-label,svg") ?? null; magnetBounds = nextHit?.getBoundingClientRect() ?? null; ax=ay=0; }
      mx = magnetBounds ? clamp((x-magnetBounds.left)/Math.max(1,magnetBounds.width)*2-1,-1,1)*6 : 0;
      my = magnetBounds ? clamp((y-magnetBounds.top)/Math.max(1,magnetBounds.height)*2-1,-1,1)*5 : 0;
      const nextTilt = target.closest<HTMLElement>(TILT);
      if (nextTilt !== tilt) { resetVars(tilt,["--tilt-x","--tilt-y"]); tilt = nextTilt; tiltBounds = tilt?.getBoundingClientRect() ?? null; rx=ry=0; }
      const eligible = tiltBounds && !tilt?.matches(":focus-within") && !target.closest("a,button,input,textarea,select");
      tx = eligible && tiltBounds ? -clamp((y-tiltBounds.top)/Math.max(1,tiltBounds.height)*2-1,-1,1)*4 : 0;
      ty = eligible && tiltBounds ? clamp((x-tiltBounds.left)/Math.max(1,tiltBounds.width)*2-1,-1,1)*5 : 0;
      schedule();
    }
    function over(event: PointerEvent) {
      if (!full || event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
      const char = event.target.closest<HTMLElement>("[data-scramble-char]"); if (char) startScramble(char);
      const group = event.target.closest<HTMLElement>("[data-scramble-text]");
      if (group && (!(event.relatedTarget instanceof Node) || !group.contains(event.relatedTarget))) group.querySelectorAll<HTMLElement>("[data-scramble-char]").forEach((letter,i) => startScramble(letter, Math.min(140, i*12)));
    }
    function out(event: PointerEvent) { if (!(event.target instanceof Element)) return; const group = event.target.closest<HTMLElement>("[data-scramble-text]"); if (group && (!(event.relatedTarget instanceof Node) || !group.contains(event.relatedTarget))) group.querySelectorAll<HTMLElement>("[data-scramble-char]").forEach(clearScramble); }
    function focus(event: FocusEvent) { if (!(event.target instanceof HTMLElement) || !event.target.matches(":focus-visible")) return; event.target.querySelectorAll<HTMLElement>("[data-scramble-char]").forEach((letter,i) => startScramble(letter, Math.min(140,i*12))); }
    const offPointer = subscribePointer(move, resetPointer); document.addEventListener("pointerover",over,{passive:true}); document.addEventListener("pointerout",out,{passive:true}); document.addEventListener("focusin",focus); document.addEventListener("focusout",cancelText); window.addEventListener("scroll",resetPointer,{passive:true}); window.addEventListener("resize",resetPointer);
    return () => { cancelAnimationFrame(frame); resetPointer(); mutation.disconnect(); observers.forEach(stop=>stop()); animations.forEach(a=>a.cancel()); offPointer(); document.removeEventListener("pointerover",over); document.removeEventListener("pointerout",out); document.removeEventListener("focusin",focus); document.removeEventListener("focusout",cancelText); window.removeEventListener("scroll",resetPointer); window.removeEventListener("resize",resetPointer); };
  }, [pathname, policy.ambientEnabled, policy.mode, policy.finePointer]);
  return <div ref={cursor} className="kinetic-cursor" aria-hidden="true" data-visible="false"><i/><i/><i/><i/><b/></div>;
}
