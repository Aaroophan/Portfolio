"use client";
import { ActionButton } from "@/components/ui/Buttons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { subscribeScrollFrame } from "../motion/scheduler";
import { useMotionPolicy } from "../motion/MotionProvider";
export interface ProfessionalMilestone { readonly id: string; readonly label: string; readonly content: ReactNode; }
/** One rail per section; content is supplied as server-rendered slots. */
export function ProfessionalTimeline({ items, namespace }: { items: readonly ProfessionalMilestone[]; namespace: "experience" | "education" }) {
  const root = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState<string>();
  const revealed = useRef(new Set<string>());
  const activeRef = useRef<string | undefined>(undefined);
  const { mode, ambientEnabled } = useMotionPolicy();
  useEffect(() => {
    const list = root.current;
    if (!list || !items.length) return;
    const nodes = Array.from(list.querySelectorAll<HTMLElement>("[data-milestone-node]"));
    const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-milestone-row]"));
    if (!nodes.length) return;
    const animations = new Map<HTMLElement, Animation>();
    const update = () => {
      const rect = list.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) { animations.forEach(animation => animation.cancel()); animations.clear(); return; }
      const positions = nodes.map(node => { const r = node.getBoundingClientRect(); return r.top + r.height / 2; });
      const first = positions[0], last = positions[positions.length - 1];
      const line = innerHeight * .35;
      const progress = positions.length === 1 ? (line >= first ? 1 : 0) : Math.max(0, Math.min(1, (line - first) / Math.max(1, last - first)));
      list.style.setProperty("--rail-start", `${first - rect.top}px`);
      list.style.setProperty("--rail-length", `${Math.max(0, last - first)}px`);
      list.style.setProperty("--rail-progress", String(mode === "reduced" ? 1 : progress));
      let index = 0;
      positions.forEach((position, i) => { if (Math.abs(position - line) < Math.abs(positions[index] - line)) index = i; });
      if (activeRef.current !== items[index].id) { activeRef.current = items[index].id; setActive(items[index].id); }
      if (ambientEnabled) rows.forEach((row, i) => {
        const r = row.getBoundingClientRect(), id = items[i].id;
        if (r.top >= innerHeight || r.bottom <= 0) { animations.get(row)?.cancel(); animations.delete(row); return; }
        if (revealed.current.has(id)) return;
        revealed.current.add(id);
        const card = row.querySelector<HTMLElement>(".professional-card");
        if (!card || typeof card.animate !== "function" || card.contains(document.activeElement)) return;
        const animation = card.animate([{ transform: "translateY(8px)", opacity: .96 }, { transform: "translateY(0)", opacity: 1 }], { duration: 500, easing: "ease-out" });
        animations.set(row, animation);
        animation.onfinish = () => { animations.delete(row); };
      });
    };
    const unsubscribe = subscribeScrollFrame(update);
    const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : undefined;
    resize?.observe(list);
    return () => { unsubscribe(); resize?.disconnect(); animations.forEach(animation => animation.cancel()); animations.clear(); };
  }, [items, mode, ambientEnabled]);
  return <ol ref={root} className="professional-timeline" data-multiple={items.length > 1} data-motion={`${namespace}-timeline`}>
    {items.map((item, index) => <li key={item.id} data-milestone-row data-side={index % 2 ? "left" : "right"} data-active={active === item.id} className="professional-row">
      <ActionButton as="a" variant="custom" data-milestone-node href={`#${namespace}-${item.id}`} aria-label={`Go to ${item.label}`} aria-current={active === item.id ? "step" : undefined} className="professional-node" onClick={event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const target = document.getElementById(`${namespace}-${item.id}`);
        if (!target) return;
        event.preventDefault();
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "start", behavior: ambientEnabled ? "smooth" : "instant" });
      }}><span aria-hidden="true" /></ActionButton>
      <article id={`${namespace}-${item.id}`} tabIndex={-1} data-section-anchor className="professional-entry">{item.content}</article>
    </li>)}
  </ol>;
}
