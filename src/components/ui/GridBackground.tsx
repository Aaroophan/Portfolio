"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useMotionPolicy } from "../motion/MotionProvider";
import { registerAmbient, seededRandom } from "../motion/scheduler";
export interface GridBackgroundProps { sectionId: string; ownerName: string; labels: { renderMode: string; sectionId: string; targetId: string }; extraLabels?: readonly string[]; }
export function GridBackground({ sectionId, ownerName, labels, extraLabels = [] }: GridBackgroundProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { ambientEnabled, mode } = useMotionPolicy();
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (mode === "reduced") { element.style.removeProperty("--grid-size"); element.style.removeProperty("--grid-offset"); element.style.removeProperty("--scan-y"); return; }
    if (!ambientEnabled || mode !== "full") return;
    const random = seededRandom(sectionId);
    return registerAmbient(element, 1800, () => {
      element.style.setProperty("--grid-size", `${(10 + Math.floor(random() * 5)) / 16}rem`);
      element.style.setProperty("--grid-offset", `${Math.floor(random() * 40) / 16}rem`);
      element.style.setProperty("--scan-y", `${Math.floor(random() * Math.min(180, element.clientHeight))}px`);
    });
  }, [ambientEnabled, mode, sectionId]);
  return <div ref={ref} className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden" aria-hidden="true" data-ambient>
    <div className="absolute inset-0 mask-linear-fade"><div className="technical-grid absolute inset-0 mask-linear-fade-y" /><div className="technical-scanline absolute inset-x-0 top-20 h-px" /></div>
    <div className="absolute inset-x-4 top-24 flex flex-wrap gap-x-10 gap-y-2 font-mono text-[0.625rem] font-bold tracking-widest text-primary/15 sm:left-10 sm:gap-x-20"><div>{labels.renderMode}<div>{labels.targetId}: {ownerName.replace(/\s/g, "_").toUpperCase()}</div><div>{labels.sectionId}: {sectionId}</div></div><div>{extraLabels.map((label, index): ReactNode => <div key={`${index}-${label}`}>{label}</div>)}</div></div>
  </div>;
}
export default GridBackground;
