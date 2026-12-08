"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useMotionPolicy } from "../../motion/MotionProvider";
import { observeVisibility } from "../../motion/visibility";

/** One shared observer; static content is never hidden while awaiting a reveal. */
export function CommunicationReveal({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef(new WeakSet<HTMLElement>());
  const { ambientEnabled } = useMotionPolicy();
  useEffect(() => {
    const container = root.current;
    if (!container || !ambientEnabled) return;
    const targets = [...container.querySelectorAll<HTMLElement>("[data-communication-reveal]")];
    const animations = new Map<HTMLElement, Animation>();
    const stops = targets.map((element, index) => observeVisibility(element, visible => {
      if (!visible) { animations.get(element)?.cancel(); animations.delete(element); return; }
      if (seen.current.has(element)) return;
      seen.current.add(element);
      const scan = element.dataset.communicationReveal === "scan";
      const animated = scan ? element.querySelector<HTMLElement>(".communication-scan") : element;
      if (!animated || typeof animated.animate !== "function" || element.contains(document.activeElement)) return;
      const animation = animated.animate(scan ? [{ transform: "translateX(-100%)" }, { transform: "translateX(300%)" }] : [{ transform: "translateY(8px)", opacity: .94 }, { transform: "translateY(0)", opacity: 1 }], { duration: scan ? 1100 : 420, delay: scan ? 0 : (index % 3) * 45, easing: "ease-out" });
      animations.set(element, animation);
      animation.onfinish = () => { animations.delete(element); };
    }));
    const onFocus = (event: FocusEvent) => { for (const [element, animation] of animations) if (event.target instanceof Node && element.contains(event.target)) { animation.cancel(); animations.delete(element); } };
    container.addEventListener("focusin", onFocus);
    return () => { stops.forEach(stop => stop()); animations.forEach(animation => animation.cancel()); container.removeEventListener("focusin", onFocus); };
  }, [ambientEnabled, children]);
  return <div ref={root} className={className}>{children}</div>;
}
