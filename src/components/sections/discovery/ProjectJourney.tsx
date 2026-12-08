"use client";
import { ActionButton } from "@/components/ui/Buttons";
import { useEffect, useRef } from "react";
import type { Project } from "@/content/types";
import { caseCounter } from "@/lib/format";
import { useMotionPolicy } from "../../motion/MotionProvider";
import { subscribeScrollFrame } from "../../motion/scheduler";
import { clamp } from "@/lib/motion/chapters";
import { ResponsiveMedia } from "../../ui/ResponsiveMedia";

/** Native track first; data markers and measured travel are the Issue 9 integration boundary. */
export function ProjectJourney({ projects, selectedId, onSelect }: { projects: readonly Project[]; selectedId: string; onSelect: (id: string) => void }) {
  const viewport = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null), panel = useRef<HTMLDivElement>(null);
  const pinned = useRef(false), manual = useRef(false), automaticId = useRef<string | null>(null);
  const { mode, ambientEnabled, finePointer } = useMotionPolicy();
  const startOffset = useRef(0);
  const userScrolling = useRef(false), timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const onSelectRef = useRef(onSelect);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);
  useEffect(() => {
    const view = viewport.current, row = track.current;
    if (!view || !row) return;
    const measure = () => view.style.setProperty("--journey-travel", `${Math.max(0, view.scrollWidth - view.clientWidth)}px`);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure); observer.observe(view); observer.observe(row);
    return () => observer.disconnect();
  }, [projects]);
  useEffect(() => { manual.current = false; automaticId.current = null; if (stage.current) delete stage.current.dataset.journeyManual; }, [projects]);
  useEffect(() => {
    const view = viewport.current, row = track.current, outer = stage.current, inner = panel.current;
    if (!view || !row || !outer || !inner || mode !== "full" || !ambientEnabled || !finePointer || projects.length < 2) return;
    let travel = 0, distance = 0, headerHeight = 0, lastProgress = -1;
    const measure = () => {
      headerHeight = (document.querySelector<HTMLElement>("[data-portfolio-header]")?.offsetHeight ?? 80) + 16;
      const available = Math.max(0, row.scrollWidth - view.clientWidth);
      const eligible = innerWidth >= 1280 && innerHeight >= 650 && inner.offsetHeight + headerHeight + 48 < innerHeight && available > 80;
      pinned.current = eligible; outer.dataset.pinned = String(eligible);
      // Bound the automatic segment; the rest of the archive remains natively browsable.
      travel = Math.min(available, Math.round(innerWidth * .75)); distance = Math.min(travel, Math.round(innerHeight * 0), 640);
      outer.style.setProperty("--journey-pin-distance", eligible ? `${distance}px` : "0px");
      outer.style.setProperty("--journey-pin-top", `${headerHeight}px`);
    };
    const update = () => {
      if (!pinned.current || manual.current || !distance || outer.contains(document.activeElement) || document.activeElement?.closest(".project-spotlight,[data-project-id]")) return;
      const r = outer.getBoundingClientRect();
      if (r.top > headerHeight || r.bottom < headerHeight + inner.offsetHeight) return;
      const progress = clamp((headerHeight - r.top) / distance);
      if (Math.abs(progress-lastProgress)<.001) return; lastProgress=progress;
      view.scrollLeft = travel*progress;
      const items=[...row.querySelectorAll<HTMLButtonElement>("[data-journey-id]")];
      const center=view.scrollLeft+view.clientWidth/2;
      const first=items[0], nearest=progress<.02?first:items.reduce<HTMLButtonElement|undefined>((best,item)=>!best||Math.abs(item.offsetLeft+item.offsetWidth/2-center)<Math.abs(best.offsetLeft+best.offsetWidth/2-center)?item:best,undefined);
      const id=nearest?.dataset.journeyId;if(id&&automaticId.current!==id){automaticId.current=id;onSelectRef.current(id);}
    };
    const resize=typeof ResizeObserver!=="undefined"?new ResizeObserver(measure):undefined;resize?.observe(view);resize?.observe(row);resize?.observe(inner);window.addEventListener("resize",measure);measure();const off=subscribeScrollFrame(update);
    return()=>{off();resize?.disconnect();window.removeEventListener("resize",measure);pinned.current=false;delete outer.dataset.pinned;outer.style.removeProperty("--journey-pin-distance");outer.style.removeProperty("--journey-pin-top");};
  },[projects,mode,ambientEnabled,finePointer]);
  useEffect(() => {
    const view = viewport.current;
    if (!view || userScrolling.current || (pinned.current && !manual.current && automaticId.current === selectedId)) return;
    const item = [...view.querySelectorAll<HTMLButtonElement>("[data-journey-id]")].find(el => el.dataset.journeyId === selectedId);
    if (!item) return;
    // Only move the horizontal container, never the document scroll.
    const bounds = view.getBoundingClientRect(), rect = item.getBoundingClientRect();
    if (rect.left < bounds.left || rect.right > bounds.right) view.scrollTo({ left: view.scrollLeft + rect.left - bounds.left - (view.clientWidth - item.clientWidth) / 2, behavior: "instant" });
  }, [selectedId, projects]);
  useEffect(() => () => { if (timer.current !== undefined) clearTimeout(timer.current); userScrolling.current = false; }, [projects]);
  function markManual() { manual.current = true; if(stage.current) stage.current.dataset.journeyManual = "true"; }
  function markScrollIntent() { markManual(); if (!userScrolling.current) startOffset.current = viewport.current?.scrollLeft ?? 0; userScrolling.current = true; }
  function scrollSelection() {
    if (!userScrolling.current) return;
    if (timer.current !== undefined) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const view = viewport.current;
      if (!view) { userScrolling.current = false; return; }
      if (Math.abs(view.scrollLeft - startOffset.current) < 1) { userScrolling.current = false; return; }
      const bounds = view.getBoundingClientRect();
      const center = bounds.left + bounds.width / 2;
      const items = [...view.querySelectorAll<HTMLButtonElement>("[data-journey-id]")];
      const nearest = items.reduce<HTMLButtonElement | undefined>((best, el) => {
        const distance = (node: HTMLElement) => { const r = node.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - center); };
        return !best || distance(el) < distance(best) ? el : best;
      }, undefined);
      const id = view.scrollLeft <= 2 ? items[0]?.dataset.journeyId : view.scrollLeft + view.clientWidth >= view.scrollWidth - 2 ? items.at(-1)?.dataset.journeyId : nearest?.dataset.journeyId;
      if (id) onSelectRef.current(id);
      userScrolling.current = false;
    }, 140);
  }
  if (projects.length < 2) return null;
  return <div ref={stage} className="journey-stage mt-5 min-w-0" data-motion="project-journey" data-selected-project={selectedId}><div ref={panel} className="journey-panel min-w-0 rounded-xl border border-primary/16 bg-background/90 p-3">
    <div className="mb-2 flex flex-wrap justify-between gap-2 font-mono text-[0.625rem] tracking-widest text-muted uppercase"><span>Project journey</span><span className="journey-native-label">Scroll to explore →</span><span className="journey-cinematic-label">Scroll down to explore · or swipe →</span></div>
    <div ref={viewport} data-journey-viewport className="journey-viewport scrollbar-custom relative flex min-w-0 snap-x snap-mandatory overflow-x-auto overscroll-x-contain pb-2" aria-label="Project journey" onPointerDown={markScrollIntent} onPointerUp={() => { if (userScrolling.current) scrollSelection(); }} onPointerCancel={() => { if (userScrolling.current) scrollSelection(); }} onWheel={event => { if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey) { markScrollIntent(); scrollSelection(); } }} onScroll={scrollSelection}>
      <div ref={track} data-journey-track className="flex w-max min-w-full gap-2">
        {projects.map((project, index) => <ActionButton as="button" variant="custom" key={project.id} type="button" data-journey-id={project.id} aria-pressed={selectedId === project.id} aria-label={`${caseCounter(index + 1)}. ${project.name}`} onClick={() => { markManual(); userScrolling.current = false; if (timer.current !== undefined) clearTimeout(timer.current); onSelect(project.id); }} onFocus={markManual} onKeyDown={event => {
          markManual();
          const offset = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
          if (!offset && event.key !== "Home" && event.key !== "End") return;
          event.preventDefault(); const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? projects.length - 1 : Math.max(0, Math.min(projects.length - 1, index + offset));
          onSelect(projects[nextIndex].id); const item = track.current?.children[nextIndex] as HTMLElement | undefined; item?.focus({ preventScroll: true });
        }} className="project-journey-item group w-[7.75rem] shrink-0 snap-start rounded-lg border border-primary/16 p-1.5 text-left aria-pressed:border-primary aria-pressed:bg-primary/10">
          <span className="block aspect-video overflow-hidden rounded-md"><ResponsiveMedia media={{ ...project.image, alt: "" }} sizes="124px" /></span><span className="mt-1 block font-mono text-[0.625rem] text-accent">{caseCounter(index + 1)}</span><span className="block truncate text-xs font-semibold" title={project.name}>{project.name}</span>
        </ActionButton>)}
      </div>
    </div>
  </div></div>;
}
