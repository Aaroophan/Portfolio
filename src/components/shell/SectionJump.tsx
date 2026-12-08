"use client";
import { ActionButton } from "@/components/ui/Buttons";
import { useEffect, useRef, type ReactNode } from "react";
import { useMotionPolicy } from "../motion/MotionProvider";
export function SectionJump({ fragment, children, className }: { fragment: string; children: ReactNode; className?: string }) {
  const { mode } = useMotionPolicy();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const frame = useRef<number | undefined>(undefined);
  useEffect(() => {
    const clear = () => { clearTimeout(timer.current); document.documentElement.removeAttribute("data-section-jump"); };
    window.addEventListener("popstate", clear);
    window.addEventListener("scrollend", clear);
    return () => { window.removeEventListener("popstate", clear); window.removeEventListener("scrollend", clear); clear(); if (frame.current !== undefined) cancelAnimationFrame(frame.current); };
  }, []);
  return <ActionButton as="a" variant="custom" href={`#${fragment}`} className={className} onClick={event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
    const target = document.getElementById(fragment);
    if (!target) return;
    if (mode !== "reduced") { document.documentElement.dataset.sectionJump = "smooth"; clearTimeout(timer.current); timer.current = setTimeout(() => document.documentElement.removeAttribute("data-section-jump"), 1000); }
    // Keep the native anchor/history operation; focus the real target after its default action.
    if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => { target.focus({ preventScroll: true }); });
  }}>{children}</ActionButton>;
}
