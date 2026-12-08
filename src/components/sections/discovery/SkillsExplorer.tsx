"use client";
import { useState, useSyncExternalStore } from "react";

import type { Highlight, SkillLane } from "@/content/types";
import { caseCounter } from "@/lib/format";
import { useMotionPolicy } from "../../motion/MotionProvider";
import { IconButton, ActionButton, PortfolioIcon } from "../../ui/Buttons";
import { TechnicalCorners } from "../../ui/TechnicalCorners";
import { DiscoveryHighlight, SkillIcon } from "./DiscoverySurfaces";
import { TiltSurface } from "../../motion/Surfaces";
import { OrbitSlot } from "../../scenes/SceneSlots";
import { SkillBadge, SkillStream } from "./SkillStream";

/** Issue 9.5 can pass an orbit renderer using this same selection contract. No WebGL is loaded here. */
export interface SkillOrbitSelection {
  readonly laneId: string;
  readonly nodes: readonly { readonly id: string; readonly label: string }[];
  readonly selectedId: string;
  readonly onSelect: (id: string) => void;
}
const subscribe = () => () => {};
export function SkillsExplorer({ lanes, highlights, standalone, defaultView, emptyMessage }: { lanes: readonly SkillLane[]; highlights: readonly Highlight[]; standalone: boolean; defaultView: "stream" | "orbit"; emptyMessage: string }) {
  const enhanced = useSyncExternalStore(subscribe, () => true, () => false);
  const initialLane = lanes.find(lane => lane.skills.length) ?? lanes[0];
  const [selection, setSelection] = useState({ activeLaneId: initialLane?.id ?? "", activeSkillId: initialLane?.skills[0]?.id ?? "" });
  const [view, setView] = useState<"stream" | "orbit">(defaultView);
  const [paused, setPaused] = useState(false), [reading, setReading] = useState(false);
  const { finePointer, overlayOpen, ambientEnabled, mode } = useMotionPolicy();
  const lane = lanes.find(item => item.id === selection.activeLaneId);
  const skill = lane?.skills.find(item => item.id === selection.activeSkillId);
  const activeIndex = lane?.skills.findIndex(item => item.id === skill?.id) ?? -1;
  const Heading = standalone ? "h2" : "h3";
  function select(laneId: string, skillId: string, deliberate = true) {
    if (overlayOpen || (!deliberate && (!finePointer || document.activeElement?.closest("[data-skill-selection]")))) return;
    setSelection(previous => previous.activeLaneId === laneId && previous.activeSkillId === skillId ? previous : { activeLaneId: laneId, activeSkillId: skillId });
  }
  function selectLane(item: SkillLane) { select(item.id, item.id === lane?.id && skill ? skill.id : item.skills[0]?.id ?? ""); }
  function rotate(offset: number) { if (lane?.skills.length) select(lane.id, lane.skills[(activeIndex + offset + lane.skills.length) % lane.skills.length].id); }
  const orbitSelection: SkillOrbitSelection = { laneId: lane?.id ?? "", nodes: lane?.skills.map(item => ({ id: item.id, label: item.name })) ?? [], selectedId: skill?.id ?? "", onSelect: id => { if (lane?.skills.some(item => item.id === id)) select(lane.id, id); } };
  return <>
  <div className="skills-explorer grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,22.5rem)] xl:items-start" data-enhanced={enhanced} data-active-lane={selection.activeLaneId} data-active-skill={selection.activeSkillId} data-skills-view={enhanced ? view : "stream"} data-requested-view={defaultView}>
    <div className="min-w-0 space-y-4">
      {enhanced && <div className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/16 bg-background/55 p-3"><div role="group" aria-label="Skills view" className="flex flex-wrap gap-2"><ActionButton aria-pressed={view === "stream"} onClick={() => setView("stream")}>Stream</ActionButton><ActionButton aria-pressed={view === "orbit"} onClick={() => setView("orbit")}>Orbit</ActionButton></div><ActionButton aria-pressed={paused} onClick={() => setPaused(value => !value)} className="ml-auto rounded-full font-mono text-xs">{paused ? "Resume streams" : "Pause streams"}</ActionButton>{(!ambientEnabled || mode !== "full") && <span className="w-full text-xs text-muted">Automatic movement is off. Browse the skills directly.</span>}{view === "orbit" && <p className="w-full text-xs text-muted">Select a node or use the lane controls. The constellation has a static fallback.</p>}</div>}
      {enhanced && view === "orbit" && orbitSelection.nodes.length > 0 && <OrbitSlot nodes={orbitSelection.nodes} selectedId={orbitSelection.selectedId} onSelect={orbitSelection.onSelect} />}
      {!lanes.length && <p className="text-muted">{emptyMessage}</p>}
      {lanes.map((item, laneIndex) => <article key={item.id} data-active={item.id === lane?.id} className="skill-lane relative min-w-0 rounded-xl border border-primary/14 bg-background/58 p-5 backdrop-blur-lg"><TechnicalCorners padding={1} width={6} height={6} seed={item.id} />
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0 flex-1"><Heading className="font-oswald text-2xl tracking-[.12em]">{item.title}</Heading><p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{item.description}</p></div><span className="font-mono text-xs text-accent">{caseCounter(item.skills.length)} skills</span></div>
        {enhanced && <div data-skill-selection className="mt-3 flex flex-wrap items-center gap-2"><ActionButton as="button" variant="custom" type="button" aria-pressed={item.id === lane?.id} onClick={() => selectLane(item)} className="min-h-11 rounded-full border border-primary/18 px-3 font-mono text-[0.625rem] aria-pressed:border-primary aria-pressed:bg-primary/10">Focus lane</ActionButton>{item.skills.map(entry => <ActionButton as="button" variant="custom" type="button" key={entry.id} aria-pressed={item.id === lane?.id && entry.id === skill?.id} onClick={() => select(item.id, entry.id)} onFocus={() => select(item.id, entry.id)} className="min-h-11 rounded-full border border-primary/14 px-3 font-mono text-[0.625rem] text-muted hover:text-accent aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-accent">{entry.name}</ActionButton>)}</div>}
        {item.skills.length ? <SkillStream lane={item} laneIndex={laneIndex} activeSkillId={item.id === lane?.id ? skill?.id : undefined} enhanced={enhanced} paused={paused || view === "orbit"} reading={reading} onSelect={(id, deliberate) => select(item.id, id, deliberate)} /> : <p className="mt-3 text-sm text-muted">{emptyMessage}</p>}
      </article>)}
    </div>
    <aside aria-label="Focused skill" className="skills-detail-column discovery-sticky-panel min-w-0 self-start" data-skill-selection>
      <TiltSurface className="relative rounded-[1.75rem] border border-primary/16 bg-background/74 backdrop-blur-xl" data-motion="focused-skill" data-orbit-lane={orbitSelection.laneId} data-orbit-selected={orbitSelection.selectedId} onPointerEnter={() => setReading(true)} onPointerLeave={() => setReading(false)} onFocusCapture={() => setReading(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setReading(false); }}><TechnicalCorners padding={2} width={5} height={5} />
        <div className="discovery-panel-scroll p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.625rem] tracking-[.25em] text-accent"><span>Focused Skill</span>{skill && lane && <span>{caseCounter(activeIndex + 1)} / {caseCounter(lane.skills.length)}</span>}</div>
          {lane && <p className="mt-3 font-mono text-[0.625rem] tracking-[.2em] text-muted">{lane.title}</p>}
          {skill ? <div className="mt-4 flex items-start gap-4"><SkillIcon skill={skill} size={64} /><div className="min-w-0"><Heading className="font-oswald text-3xl tracking-[.08em]">{skill.name}</Heading><p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted">{skill.description}</p></div></div> : <div className="mt-4 flex items-center gap-3 text-muted"><PortfolioIcon name="CircleHelp" size={28} /><p>{emptyMessage}</p></div>}
          {lane && <div className="mt-5 rounded-[1.25rem] border border-primary/12 bg-background/55 p-4"><p className="font-mono text-[0.625rem] tracking-[.28em] text-muted">Lane Summary</p><p className="mt-2 text-sm leading-6 text-muted">{lane.description}</p></div>}
          {enhanced && lane && lane.skills.length > 0 && <><div className="mt-5 flex items-center justify-between gap-3"><IconButton label="Previous skill" disabled={lane.skills.length < 2} onClick={() => rotate(-1)}><PortfolioIcon name="ArrowLeft" size={16} /></IconButton><span className="font-mono text-xs text-muted">Explore lane</span><IconButton label="Next skill" disabled={lane.skills.length < 2} onClick={() => rotate(1)}><PortfolioIcon name="ArrowRight" size={16} /></IconButton></div><div className="mt-4 flex flex-wrap gap-2">{lane.skills.map(entry => <SkillBadge key={entry.id} skill={entry} active={entry.id === skill?.id} onSelect={() => orbitSelection.onSelect(entry.id)} onHover={() => select(lane.id, entry.id, false)} />)}</div></>}
        </div>
      </TiltSurface>
    </aside>
  </div>
  {highlights.length > 0 && <div className="mt-6 grid min-w-0 gap-4 xl:grid-cols-3">
      {highlights.map(highlight => <DiscoveryHighlight key={highlight.id} highlight={highlight} headingLevel={standalone ? 2 : 3} />)}
  </div>}
  </>;
}
