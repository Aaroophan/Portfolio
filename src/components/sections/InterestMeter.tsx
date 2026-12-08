"use client";
import { useEffect, useRef } from "react";
import type { GradientToken } from "@/lib/display-tokens";
import { useMotionPolicy } from "../motion/MotionProvider";
import { observeVisibility } from "../motion/visibility";

/** The final level is present in the static DOM. Motion enhances its first visible reveal only. */
export function InterestMeter({ name, level, color }: { name: string; level: number; color: GradientToken }) {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const { ambientEnabled, mode } = useMotionPolicy();
  useEffect(() => {
    const element = root.current, fill = bar.current;
    if (!element || !fill || seen.current) return;
    let animation: Animation | undefined;
    const stop = observeVisibility(element, visible => {
      if (!visible) { animation?.cancel(); return; }
      if (seen.current) return;
      seen.current = true;
      if (ambientEnabled && mode !== "reduced" && level > 0 && typeof fill.animate === "function") {
        animation = fill.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 650, easing: "cubic-bezier(.2,.75,.25,1)" });
      }
    });
    return () => { animation?.cancel(); stop(); };
  }, [ambientEnabled, level, mode]);
  return <div className="min-w-0 flex-1">
    <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <span className="font-comic font-bold">{name}</span>
      <span aria-hidden="true" className="font-mono text-sm text-muted">{level}%</span>
    </div>
    <div ref={root} role="meter" aria-label={`${name} interest level`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={level} className="relative h-3 w-full overflow-hidden rounded-full bg-foreground/10">
      <div ref={bar} className={`h-full origin-left rounded-full bg-gradient-to-r ${color} shadow-[0_0_0.625rem_var(--mono-4)]`} style={{ width: `${level}%` }} />
    </div>
  </div>;
}
