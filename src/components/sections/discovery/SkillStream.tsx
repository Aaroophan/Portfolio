"use client";
import { ActionButton } from "@/components/ui/Buttons";
import { useEffect, useRef, useState } from "react";
import type { Skill, SkillLane } from "@/content/types";
import { useMotionPolicy } from "../../motion/MotionProvider";
import { observeVisibility } from "../../motion/visibility";
import { SkillIcon } from "./DiscoverySurfaces";

function SkillCardContent({ skill }: { skill: Skill }) {
  return <><span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/8 to-transparent" /><span className="relative flex items-start gap-4"><SkillIcon skill={skill} /><span className="min-w-0"><span className="block font-oswald text-xl tracking-widest">{skill.name}</span><span className="skill-stream-copy mt-2 block text-sm leading-6 text-muted">{skill.description}</span></span></span></>;
}
export function SkillBadge({ skill, active, onSelect, onHover }: { skill: Skill; active: boolean; onSelect: () => void; onHover?: () => void }) {
  return <ActionButton as="button" variant="custom" type="button" aria-pressed={active} onClick={onSelect} onFocus={onSelect} onPointerEnter={event => { if (event.pointerType === "mouse") onHover?.(); }} className="skill-badge inline-flex min-h-11 max-w-full items-center gap-2 rounded-full border border-primary/14 bg-background/55 px-3 py-2 text-left hover:border-primary/36 hover:text-accent aria-pressed:border-primary/60 aria-pressed:bg-primary/12 aria-pressed:text-accent"><SkillIcon skill={skill} size={28} /><span className="min-w-0 font-mono text-[0.625rem] tracking-[.12em]">{skill.name}</span></ActionButton>;
}
interface SkillStreamProps {
  lane: SkillLane; laneIndex: number; activeSkillId?: string; onSelect: (id: string, deliberate: boolean) => void; enhanced: boolean; paused: boolean; reading: boolean;
}
/** One accessible group and one noninteractive clone. No per-frame React updates. */
export function SkillStream({ lane, laneIndex, activeSkillId, onSelect, enhanced, paused, reading }: SkillStreamProps) {
  const viewport = useRef<HTMLDivElement>(null), group = useRef<HTMLUListElement>(null);
  const [visible, setVisible] = useState(false), [overflows, setOverflows] = useState(false), [manual, setManual] = useState(false);
  const { ambientEnabled, mode, finePointer, overlayOpen } = useMotionPolicy();
  const canAnimate = enhanced && mode === "full" && finePointer && overflows && lane.skills.length > 1 && !manual;
  const running = canAnimate && ambientEnabled && visible && !paused && !reading;
  useEffect(() => { if (canAnimate && viewport.current) viewport.current.scrollLeft = 0; }, [canAnimate]);
  useEffect(() => { const el = viewport.current; if (el) return observeVisibility(el, setVisible); }, []);
  useEffect(() => {
    const view = viewport.current, row = group.current;
    if (!view || !row) return;
    const measure = () => {
      const width = row.getBoundingClientRect().width;
      view.style.setProperty("--stream-distance", `${width}px`);
      view.style.setProperty("--stream-duration", `${Math.min(120, Math.max(12, width / 82))}s`);
      setOverflows(width > view.clientWidth + 1);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure); observer.observe(view); observer.observe(row); return () => observer.disconnect();
  }, [lane.skills]);
  const focusFrame = useRef<number | undefined>(undefined);
  useEffect(() => () => { if (focusFrame.current !== undefined) cancelAnimationFrame(focusFrame.current); }, []);
  function manualFocus(element: HTMLElement) {
    setManual(true);
    if (focusFrame.current !== undefined) cancelAnimationFrame(focusFrame.current);
    focusFrame.current = requestAnimationFrame(() => {
      const view = viewport.current; if (!view || !element.isConnected) return;
      const rect = element.getBoundingClientRect(), bounds = view.getBoundingClientRect();
      if (rect.left < bounds.left || rect.right > bounds.right) view.scrollTo({ left: view.scrollLeft + rect.left - bounds.left - 8, behavior: "auto" });
    });
  }
  if (!lane.skills.length) return null;
  return <div className="mt-4 min-w-0" data-skill-stream={lane.id}>
    {enhanced && lane.skills.length > 1 && <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span className="font-mono text-[0.625rem] tracking-widest text-muted">{running ? "LIVE STREAM" : "BROWSE STREAM"}</span><ActionButton as="button" variant="custom" type="button" aria-pressed={manual} className="min-h-11 rounded-full border border-primary/20 px-3 font-mono text-[0.625rem] hover:border-primary/50 hover:text-accent" onClick={() => setManual(previous => !previous)}>{manual ? "Resume automatic stream" : "Browse manually"}</ActionButton></div>}
    <div ref={viewport} data-stream-moving={canAnimate} data-stream-running={running} data-stream-direction={laneIndex % 2 ? "reverse" : "forward"} className="skill-stream-viewport scrollbar-custom relative min-w-0" aria-label={`${lane.title} skill stream`}>
      <div className="skill-stream-track flex w-max" data-ambient>
        <ul ref={group} className="skill-stream-group flex w-max shrink-0 gap-4 py-1 pr-4" aria-label={`${lane.title} skills`}>
          {lane.skills.map(skill => <li key={skill.id} className="w-[18rem] max-w-[calc(100vw-5rem)] shrink-0"><ActionButton as="button" variant="custom" type="button" data-skill-id={skill.id} aria-pressed={activeSkillId === skill.id} className="skill-stream-card relative block h-full w-full min-w-0 overflow-hidden rounded-[1.5rem] border border-primary/14 bg-background/68 p-4 text-left backdrop-blur-lg hover:border-primary/34 aria-pressed:border-primary/50 aria-pressed:bg-primary/12" onPointerEnter={event => { if (event.pointerType === "mouse" && finePointer && !overlayOpen && !document.activeElement?.closest("[data-skill-stream]")) onSelect(skill.id, false); }} onFocus={event => { if (enhanced) { manualFocus(event.currentTarget); onSelect(skill.id, true); } }} onClick={() => { setManual(true); onSelect(skill.id, true); }}><SkillCardContent skill={skill} /></ActionButton></li>)}
        </ul>
        {canAnimate && <div aria-hidden="true" inert className="skill-stream-group pointer-events-none flex w-max shrink-0 gap-4 py-1 pr-4">{lane.skills.map(skill => <div key={skill.id} data-active={activeSkillId === skill.id} className="skill-stream-card relative w-[18rem] max-w-[calc(100vw-5rem)] shrink-0 overflow-hidden rounded-[1.5rem] border border-primary/14 bg-background/68 p-4"><SkillCardContent skill={skill} /></div>)}</div>}
      </div>
    </div>
  </div>;
}
