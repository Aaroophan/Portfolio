"use client";
import { PortfolioIcon } from "@/components/ui/Buttons";
import { useEffect, useState, useSyncExternalStore } from "react";

import type { Hero } from "@/content/types";
import { TechnicalCorners } from "../ui/TechnicalCorners";
import { useMotionPolicy } from "../motion/MotionProvider";
import { ScrambleText } from "../motion/KineticText";
import { useVisibility } from "../motion/visibility";

type GreetingPeriod = keyof NonNullable<Hero["greetings"]>;
function currentPeriod(): GreetingPeriod {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 15) return "afternoon";
  if (hour >= 15 && hour < 18) return "lateAfternoon";
  return "evening";
}
function subscribePeriod(notify: () => void) {
  const timer = window.setInterval(notify, 60000);
  document.addEventListener("visibilitychange", notify);
  return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", notify); };
}
const serverPeriod = (): GreetingPeriod | null => null;
const noPeriodSubscription = () => () => {};
const greetingIcons = { morning: "Compass", afternoon: "Brain", lateAfternoon: "Globe", evening: "Sunset" } as const;
export function TimelyGreeting({ title, greeting, greetings }: Pick<Hero, "title" | "greeting" | "greetings">) {
  const period = useSyncExternalStore<GreetingPeriod | null>(greetings ? subscribePeriod : noPeriodSubscription, currentPeriod, serverPeriod);
  const text = greetings ? (period ? greetings[period] : title) : greeting;
  const Icon = greetings && period ? greetingIcons[period] : "Coffee";
  return <div className="hero-greeting-wrap relative inline-flex max-w-full rotate-[4deg] px-1 sm:px-0">
    <span className="absolute -left-2 -top-5 text-xl text-primary/60 sm:-left-4 sm:text-2xl" aria-hidden="true">&quot;</span>
    <div className="hero-greeting relative inline-flex min-w-0 items-center gap-2 rounded-lg border border-primary/25 bg-background/60 px-3 py-2 shadow-lg backdrop-blur-md sm:gap-3 sm:px-4">
      <TechnicalCorners padding={2} width={4} height={2} radius="full" />
      <i className="font-inkfree text-xs font-bold text-accent sm:text-sm" data-motion="greeting">{text}</i>
      <PortfolioIcon name={Icon} className="h-4 w-4 shrink-0 text-foreground/70 sm:h-5 sm:w-5" />
    </div>
    <span className="absolute -bottom-6 -right-2 text-xl text-primary/60 sm:-right-4 sm:text-2xl" aria-hidden="true">&quot;</span>
  </div>;
}

function TagCycle({ tags }: { tags: readonly string[] }) {
  const { ref, visible } = useVisibility<HTMLDivElement>();
  const { ambientEnabled, mode, finePointer } = useMotionPolicy();
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const selected = mode === "reduced" ? 0 : index % tags.length;
  useEffect(() => {
    if (!visible || !ambientEnabled || hovered || focused || tags.length < 2) return;
    const timer = window.setTimeout(() => setIndex(previous => (previous + 1) % tags.length), 4000);
    return () => window.clearTimeout(timer);
  }, [ambientEnabled, focused, hovered, index, tags.length, visible]);
  // Overlaid hidden text reserves the longest wrapped line, preventing layout jumps.
  return <div ref={ref} className="hero-tag-cycle mt-3 min-w-0 w-full px-1 text-center font-mono text-xs font-bold tracking-wider sm:mt-4 sm:text-sm md:text-base lg:text-lg" tabIndex={tags.length > 1 ? 0 : undefined}
    onPointerEnter={() => { if (finePointer) setHovered(true); }} onPointerLeave={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
    <span className="sr-only">{tags.join("; ")}</span>
    <div className="grid min-w-0" aria-hidden="true">{tags.map((tag, i) => <span key={`${i}-${tag}`} className="hero-tag col-start-1 row-start-1" data-active-tag={i === selected ? "true" : "false"}><ScrambleText text={tag} /></span>)}</div>
  </div>;
}
export function RotatingTags({ tags }: { tags: readonly string[] }) {
  return tags.length ? <TagCycle key={JSON.stringify(tags)} tags={tags} /> : null;
}
