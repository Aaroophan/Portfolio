"use client";
import { useEffect, useRef } from "react";
import { useMotionPolicy } from "./MotionProvider";
export function SectionTransition() {
  const policy = useMotionPolicy();
  const iris = useRef<HTMLDivElement>(null);
  // Navigation is immediate. The overlay never intercepts a click or waits for a route payload.
  useEffect(() => {
    const node = iris.current;
    if (!node || policy.mode === "reduced" || !policy.pageVisible || policy.paused) return;
    let animation: Animation | undefined;
    function clear() { animation?.cancel(); if (node) node.style.opacity = "0"; }
    function click(event: MouseEvent) {
      if (!node || typeof node.animate !== "function" || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const a = event.target.closest<HTMLAnchorElement>("a[href]"); if (!a || a.target && a.target !== "_self" || a.download || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href); if (url.origin !== location.origin || url.pathname === location.pathname || url.hash) return;
      clear(); const r = a.getBoundingClientRect(); const px = event.detail ? event.clientX : r.left+r.width/2, py = event.detail ? event.clientY : r.top+r.height/2;
      node.style.setProperty("--iris-x",`${px}px`); node.style.setProperty("--iris-y",`${py}px`);
      animation = node.animate([{opacity:.7,clipPath:`circle(0px at ${px}px ${py}px)`},{opacity:.52,clipPath:`circle(150vmax at ${px}px ${py}px)`,offset:.62},{opacity:0,clipPath:`circle(150vmax at ${px}px ${py}px)`}],{duration:350,easing:"ease-out"});
    }
    document.addEventListener("click",click,true); window.addEventListener("popstate",clear); return () => { clear(); document.removeEventListener("click",click,true); window.removeEventListener("popstate",clear); };
  }, [policy.mode, policy.pageVisible, policy.paused]);
  return <div ref={iris} aria-hidden="true" className="kinetic-iris" />;
}
