"use client";
import { useEffect, useId, useRef, type CSSProperties } from "react";
import { useMotionPolicy } from "../motion/MotionProvider";
import { registerAmbient, seededRandom } from "../motion/scheduler";
export type CornerRadius = "none" | "sm" | "md" | "lg" | "xl" | "full";
export interface TechnicalCornersProps { padding?: number; width?: number; height?: number; radius?: CornerRadius; animate?: boolean; seed?: string; }
const radii: Record<CornerRadius, string> = { none: "0px", sm: ".125rem", md: ".375rem", lg: ".5rem", xl: ".75rem", full: "9999px" };
const corners = ["tl", "tr", "bl", "br"] as const;
const units = (value: number, min: number) => Number.isFinite(value) ? Math.max(min, Math.min(100, value)) : min;
const spacing = (value: number) => `${value * .25}rem`;
export function TechnicalCorners({ padding = 2, width = 8, height = 8, radius = "lg", animate = true, seed }: TechnicalCornersProps) {
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const { ambientEnabled, mode } = useMotionPolicy();
  const w = units(width, 1), h = units(height, 1);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const arms = [...element.querySelectorAll<HTMLElement>("[data-corner]")];
    if (mode === "reduced" || !animate) {
      for (const arm of arms) { arm.style.removeProperty("--corner-w"); arm.style.removeProperty("--corner-h"); }
      return;
    }
    if (!ambientEnabled) return;
    const random = seededRandom(seed ?? id);
    const delay = (250 + random() * 750) * (mode === "balanced" ? 2 : 1);
    return registerAmbient(element, delay, () => {
      for (const arm of arms) {
        arm.style.setProperty("--corner-w", spacing(Math.floor(random() * Math.floor(w * 2)) + 1));
        arm.style.setProperty("--corner-h", spacing(Math.floor(random() * Math.floor(h * 2)) + 1));
      }
    });
  }, [ambientEnabled, animate, h, id, mode, seed, w]);
  return <span ref={ref} aria-hidden="true" data-ambient className="technical-corners" style={{ "--corner-padding": spacing(units(padding, 0)), "--corner-w": spacing(w), "--corner-h": spacing(h), "--corner-radius": radii[radius] } as CSSProperties}>
    {corners.map(corner => <span key={corner} className="technical-corner" data-corner={corner} />)}
  </span>;
}
