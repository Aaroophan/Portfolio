"use client";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";

import type { Project, ProjectLane } from "@/content/types";
import { useCaseFiles } from "../../shell/CaseFileHost";
import { useMotionPolicy } from "../../motion/MotionProvider";
import { TechnicalCorners } from "../../ui/TechnicalCorners";
import { ResponsiveMedia } from "../../ui/ResponsiveMedia";
import { ActionButton, IconButton, PortfolioIcon } from "../../ui/Buttons";
import { ProjectCounter, ProjectImage, ProjectLinks, ProjectStack } from "./DiscoverySurfaces";
import { ProjectJourney } from "./ProjectJourney";

const subscribe = () => () => {};
const PREVIEW_COUNT = 6;
function laneProjects(projects: readonly Project[], lanes: readonly ProjectLane[], laneId: string) {
  if (laneId === "all") return projects;
  const lane = lanes.find(item => item.id === laneId);
  const byId = new Map(projects.map(project => [project.id, project]));
  return (lane?.projectIds ?? []).flatMap(id => { const project = byId.get(id); return project ? [project] : []; });
}
function ProjectCard({ project, active, headingLevel, onSelect, onHover, onOpen }: { project: Project; active: boolean; headingLevel: 2 | 3; onSelect: () => void; onHover: () => void; onOpen: () => void }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return <li id={`project-${project.id}`} data-project-id={project.id} className="min-w-0 scroll-mt-[calc(var(--header-height)+1rem)]">
    <article data-active={active} className="project-archive-card group relative flex h-full min-w-0 flex-col rounded-xl border shadow-lg backdrop-blur-xs" onPointerEnter={event => { if (event.pointerType === "mouse") onHover(); }} onFocusCapture={event => { if (!event.target.closest("[data-case-restoring-focus]")) onSelect(); }}>
      <TechnicalCorners padding={2} width={8} height={8} seed={project.id} />
      <div className="relative h-60 overflow-hidden rounded-t-xl"><div className="project-card-image h-full w-full"><ResponsiveMedia media={project.image} sizes="(min-width: 1280px) 450px, (min-width: 768px) 48vw, 96vw" fallbackLabel={project.name} /></div><div aria-hidden="true" className="discovery-scanlines pointer-events-none absolute inset-0" /></div>
      <div className="relative flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2"><Heading className="min-w-0 text-xl font-bold group-hover:text-accent">{project.name}</Heading><span className="rounded border border-primary/20 bg-primary/10 px-2 py-1 font-mono text-[10px] sm:text-xs">{project.date}</span></div>
        <p className="project-card-copy mb-4 whitespace-pre-line text-sm leading-relaxed text-muted">{project.description}</p>
        <div className="mb-5"><ProjectStack skills={project.skills} square /></div>
        <div className="mt-auto space-y-3"><ProjectLinks project={project} compact /><ActionButton as="button" variant="custom" type="button" data-case-file-trigger={`project:${project.id}`} aria-label={`Open case file: ${project.name}`} aria-haspopup="dialog" onClick={onOpen} className="project-enhancement flex min-h-11 w-full items-center gap-2 font-mono text-xs text-accent uppercase"><span aria-hidden="true" className="h-px flex-1 bg-primary/30" />Open<span className="sr-only"> case file</span></ActionButton></div>
      </div>
    </article>
  </li>;
}
function ProjectSpotlight({ project, index, total, archiveIndex, archiveTotal, laneLabel, headingLevel, onRotate, onOpen }: { project: Project; index: number; total: number; archiveIndex: number; archiveTotal: number; laneLabel?: string; headingLevel: 2 | 3; onRotate: (offset: number) => void; onOpen: () => void }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const header = document.querySelector("header");
    const measure = () => { element.dataset.stickyFit = String(element.getBoundingClientRect().height + (header?.getBoundingClientRect().height ?? 80) + 32 <= window.innerHeight); };
    measure(); window.addEventListener("resize", measure, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(element); if (header) observer?.observe(header);
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); };
  }, []);
  return <aside ref={panel} aria-label="Project spotlight" className="project-spotlight relative min-w-0 self-start rounded-[1.75rem] border border-primary/16 bg-background/78 p-5 backdrop-blur-xl" data-active-project={project.id}>
    <TechnicalCorners padding={1} width={6} height={6} />
    <div className="flex items-center justify-between gap-3"><Heading className="min-w-0 font-oswald text-3xl tracking-[.08em]">{project.name}</Heading><div className="project-enhancement flex shrink-0 gap-2"><IconButton label="Show previous project" disabled={total < 2} onClick={() => onRotate(-1)} className="rounded-full"><PortfolioIcon name="ArrowLeft" size={16} /></IconButton><IconButton label="Show next project" disabled={total < 2} onClick={() => onRotate(1)} className="rounded-full"><PortfolioIcon name="ArrowRight" size={16} /></IconButton></div></div>
    <div key={project.id} className="project-spotlight-body mt-5 space-y-5"><ProjectImage project={project} index={archiveIndex} total={archiveTotal} sizes="(min-width: 1280px) 380px, 95vw" />
      {laneLabel && <p className="text-accent"><ProjectCounter index={index} total={total} label={laneLabel} /></p>}
      <p className="whitespace-pre-line text-sm leading-7 text-muted">{project.description}</p><ProjectStack skills={project.skills} /><ProjectLinks project={project} />
    </div>
    <ActionButton data-project-spotlight-open data-case-file-trigger={`project:${project.id}`} aria-haspopup="dialog" aria-label={`Open case file: ${project.name}`} onClick={onOpen} variant="primary" className="project-enhancement mt-5 rounded-full px-5 py-3 font-mono text-[11px] tracking-widest uppercase">Open</ActionButton>
  </aside>;
}
interface ExplorerState { laneId: string; activeId: string; expanded: boolean; lastCaseId: string | undefined; initialized: boolean; }
export function ProjectExplorer({ projects, lanes, defaultLane, journeyEnabled, standalone, emptyMessage }: { projects: readonly Project[]; lanes: readonly ProjectLane[]; defaultLane: string; journeyEnabled: boolean; standalone: boolean; emptyMessage: string }) {
  const enhanced = useSyncExternalStore(subscribe, () => true, () => false);
  const { selected, open, setProjectOrder } = useCaseFiles();
  const { finePointer, overlayOpen } = useMotionPolicy();
  const initialLane = lanes.some(lane => lane.id === defaultLane) ? defaultLane : "all";
  const [state, setState] = useState<ExplorerState>(() => ({ laneId: "all", activeId: projects[0]?.id ?? "", expanded: false, lastCaseId: undefined, initialized: false }));
  const selectedCaseId = selected?.kind === "project" ? selected.id : undefined;
  // Reconcile an externally selected URL before rendering. A direct link outside the lane
  // switches to All; modal rotation expands the archive when its selected card is hidden.
  if (enhanced && !state.initialized) {
    const initial = laneProjects(projects, lanes, initialLane);
    const nextLane = selectedCaseId && !initial.some(p => p.id === selectedCaseId) ? "all" : initialLane;
    const list = laneProjects(projects, lanes, nextLane);
    setState({ laneId: nextLane, activeId: selectedCaseId ?? list[0]?.id ?? "", expanded: !!selectedCaseId && list.findIndex(p => p.id === selectedCaseId) >= PREVIEW_COUNT, lastCaseId: selectedCaseId, initialized: true });
  } else if (selectedCaseId !== state.lastCaseId) {
    if (selectedCaseId) {
      const current = laneProjects(projects, lanes, state.laneId);
      const nextLane = current.some(p => p.id === selectedCaseId) ? state.laneId : "all";
      const nextList = laneProjects(projects, lanes, nextLane);
      setState({ ...state, laneId: nextLane, activeId: selectedCaseId, expanded: state.expanded || nextList.findIndex(p => p.id === selectedCaseId) >= PREVIEW_COUNT, lastCaseId: selectedCaseId });
    } else setState(previous => ({ ...previous, lastCaseId: undefined }));
  }
  const visible = useMemo(() => laneProjects(projects, lanes, state.laneId), [projects, lanes, state.laneId]);
  const projectIds = useMemo(() => visible.map(project => project.id), [visible]);
  useEffect(() => { setProjectOrder(projectIds); return () => setProjectOrder(undefined); }, [projectIds, setProjectOrder]);
  const active = visible.find(project => project.id === state.activeId) ?? visible[0];
  const activeIndex = active ? visible.findIndex(p => p.id === active.id) : -1;
  const lane = lanes.find(item => item.id === state.laneId);
  const headingLevel = standalone ? 2 : 3;
  const overflow = useRef<HTMLDetailsElement>(null), summary = useRef<HTMLElement>(null);
  const filterId = useId();
  function chooseLane(id: string) {
    const list = laneProjects(projects, lanes, id);
    setState(previous => ({ ...previous, laneId: id, activeId: list.some(project => project.id === previous.activeId) ? previous.activeId : list[0]?.id ?? "", expanded: false }));
  }
  function select(id: string) { if (!selected && !overlayOpen) setState(previous => previous.activeId === id ? previous : { ...previous, activeId: id }); }
  function openProject(id: string) { setState(previous => ({ ...previous, activeId: id })); open(`project:${id}`); }
  function rotate(offset: number) { if (visible.length) select(visible[(activeIndex + offset + visible.length) % visible.length].id); }
  function card(project: Project) { return <ProjectCard key={project.id} project={project} active={active?.id === project.id} headingLevel={headingLevel} onSelect={() => select(project.id)} onHover={() => { if (finePointer && !selected && !overlayOpen) select(project.id); }} onOpen={() => openProject(project.id)} />; }
  return <div className="project-explorer grid min-w-0 gap-8 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:items-start" data-enhanced={enhanced} data-project-lane={state.laneId} data-selected-project={active?.id}>
    {active ? <ProjectSpotlight project={active} index={activeIndex} total={visible.length} archiveIndex={projects.findIndex(p => p.id === active.id)} archiveTotal={projects.length} laneLabel={lane?.title} headingLevel={headingLevel} onRotate={rotate} onOpen={() => openProject(active.id)} /> : <aside className="rounded-[1.75rem] border border-primary/16 p-5 text-muted">{emptyMessage}</aside>}
    <div className="min-w-0">
      <div className="project-enhancement mb-5 rounded-xl border border-primary/16 bg-background/55 p-4"><p id={filterId} className="mb-3 font-mono text-xs tracking-widest text-accent uppercase">Project lanes</p><div role="group" aria-labelledby={filterId} className="flex flex-wrap gap-2">
        {[{ id: "all", title: "All" }, ...lanes].map(item => <ActionButton key={item.id} aria-pressed={state.laneId === item.id} onClick={() => chooseLane(item.id)} className="discovery-filter rounded-full font-mono text-xs">{item.title}</ActionButton>)}
      </div>{lane && <p className="mt-3 text-sm leading-relaxed text-muted">{lane.description}</p>}<p className="mt-3 font-mono text-[11px] text-muted">{visible.length} / {projects.length} projects</p></div>
      {enhanced && journeyEnabled && active && visible.length > 1 && <div className="mb-6"><ProjectJourney projects={visible} selectedId={active.id} onSelect={select} /></div>}
      {visible.length ? <><ul className="grid min-w-0 grid-cols-1 gap-8 md:grid-cols-2">{visible.slice(0, PREVIEW_COUNT).map(card)}</ul>
        {visible.length > PREVIEW_COUNT && <details key={state.laneId} ref={overflow} open={state.expanded} className="project-overflow mt-8" onToggle={event => {
          const next = event.currentTarget.open;
          if (!next && overflow.current?.querySelector("ul")?.contains(document.activeElement)) summary.current?.focus({ preventScroll: true });
          setState(previous => previous.laneId !== state.laneId || previous.expanded === next ? previous : { ...previous, expanded: next });
        }}><ActionButton as="summary" variant="custom" ref={summary} className="mx-auto flex min-h-11 w-fit cursor-pointer items-center gap-2 border border-primary/30 bg-primary/10 px-6 py-3 font-comic font-bold uppercase tracking-wider hover:border-primary hover:bg-primary/20"><span className="archive-expand">EXPAND_ARCHIVE</span><span className="archive-collapse">COLLAPSE_ARCHIVE</span><PortfolioIcon name="ChevronDown" size={16} /></ActionButton><ul className="mt-8 grid min-w-0 grid-cols-1 gap-8 md:grid-cols-2">{visible.slice(PREVIEW_COUNT).map(card)}</ul></details>}</> : <p className="text-muted">{emptyMessage}</p>}
    </div>
  </div>;
}
