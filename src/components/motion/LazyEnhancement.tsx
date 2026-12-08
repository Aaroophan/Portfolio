"use client";
import { type ReactNode } from "react";
import { useVisibility } from "./visibility";
import { useMotionPolicy } from "./MotionProvider";
/** Only optional decoration belongs in enhancement; children remain rendered and usable. */
export function LazyEnhancement({ children, enhancement, className }: { children: ReactNode; enhancement: ReactNode; className?: string }) {
  const { ref, visible } = useVisibility();
  const { ambientEnabled } = useMotionPolicy();
  return <div ref={ref} className={className}>{children}{visible && ambientEnabled ? enhancement : null}</div>;
}
