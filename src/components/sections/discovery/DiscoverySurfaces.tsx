import { ScrollImageExpansion } from "../../motion/Surfaces";
import { SplitReveal } from "../../motion/KineticText";
import type { Highlight, Project, Skill } from "@/content/types";

import { caseCounter } from "@/lib/format";
import { ExternalLink, PortfolioIcon } from "../../ui/Buttons";
import { ResponsiveMedia } from "../../ui/ResponsiveMedia";
import { TechnicalCorners } from "../../ui/TechnicalCorners";

export function DiscoveryHeading({ title, description, guidance, standalone }: { title: string; description: string; guidance: string; standalone: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  return <div className="mx-auto mb-10 max-w-4xl text-center lg:mb-14">
    <div className="inline-block"><Heading data-motion="section-heading" className="mb-2 font-oswald text-4xl font-bold tracking-[.08em] sm:text-6xl"><SplitReveal text={title} /></Heading><div aria-hidden="true" className="discovery-underline h-2 overflow-hidden rounded-full bg-gradient-to-r from-transparent via-primary to-transparent" /></div>
    {description && <p className="mx-auto mt-5 max-w-3xl font-mono text-sm leading-relaxed text-muted">{description}</p>}
    {guidance && <p className="mx-auto mt-2 max-w-3xl font-mono text-xs leading-relaxed text-muted">{guidance}</p>}
  </div>;
}
export function DiscoveryHighlight({ highlight, headingLevel = 3 }: { highlight: Highlight; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return <article className="relative rounded-[1.75rem] border border-primary/16 bg-background/68 p-5 backdrop-blur-xl"><TechnicalCorners padding={2} width={3} height={3} />
    <div className="flex items-start gap-4"><span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-accent"><PortfolioIcon name={highlight.icon} size={22} /></span><div className="min-w-0"><Heading className="font-oswald text-2xl tracking-[.1em]">{highlight.title}</Heading><p className="mt-2 text-sm leading-7 text-muted">{highlight.description}</p></div></div>
  </article>;
}
export function ProjectCounter({ index, total, label }: { index: number; total: number; label?: string }) {
  return <span className="font-mono text-[0.6875rem] tracking-[.12em]">{label && <span>{label} · </span>}{caseCounter(index + 1)} / {caseCounter(total)}</span>;
}
export function ProjectImage({ project, wide = false, index, total, laneLabel, sizes }: { project: Project; wide?: boolean; index?: number; total?: number; laneLabel?: string; sizes: string }) {
  return <ScrollImageExpansion tilt={!wide} data-motion="project-image" className={`project-media relative isolate overflow-hidden rounded-[1.25rem] border border-primary/16 ${wide ? "aspect-video" : "aspect-[4/3]"}`}>
    <ResponsiveMedia media={project.image} sizes={sizes} fallbackLabel={project.name} />
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#000e230d] to-[#000e23c4]" /><div aria-hidden="true" className="discovery-scanlines pointer-events-none absolute inset-0" />
    <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-3 text-white sm:p-4">
      {wide ? <span className="font-oswald text-3xl tracking-[.1em] sm:text-4xl">{project.name}</span> : <><span className="project-image-pill">{project.date}</span>{index !== undefined && total !== undefined && <span className="project-image-pill"><ProjectCounter index={index} total={total} label={laneLabel} /></span>}</>}
    </div>
  </ScrollImageExpansion>;
}
export function ProjectStack({ skills, square = false }: { skills: readonly string[]; square?: boolean }) {
  return skills.length ? <ul aria-label="Technology stack" className="flex flex-wrap gap-2">{skills.map((skill, index) => <li key={`${skill}-${index}`} className={`${square ? "rounded-none border-foreground/10 bg-foreground/5 px-2 py-1" : "rounded-full border-primary/16 bg-background/78 px-3 py-1.5"} border font-mono text-[0.625rem] tracking-wide text-muted`}>{skill}</li>)}</ul> : null;
}
export function ProjectLinks({ project, compact = false }: { project: Project; compact?: boolean }) {
  if (!project.links.length) return compact ? null : <p className="rounded-[1rem] border border-dashed border-primary/18 p-4 text-sm leading-7 text-muted">No public links were published for this project.</p>;
  return <ul aria-label={`${project.name} links`} className={compact ? "flex flex-wrap gap-2" : "grid gap-3"}>{project.links.map(link => <li key={link.id}>
    <ExternalLink href={link.href} aria-label={`${project.name}: ${link.name}`} className={compact ? "inline-flex min-h-11 items-center gap-2 rounded-lg border border-primary/18 px-3 font-mono text-xs text-muted hover:text-accent" : "group flex min-h-11 items-center gap-3 rounded-[1rem] border border-primary/16 bg-background/82 px-4 py-3 no-underline hover:border-primary/40 hover:bg-primary/10"}>
      <span className={compact ? "text-accent" : "flex size-9 shrink-0 items-center justify-center rounded-full border border-primary/18 bg-background text-accent"}><PortfolioIcon name={link.icon} size={16} /></span><span className="min-w-0 font-mono text-[0.6875rem] tracking-widest uppercase">{link.name}</span>{!compact && <PortfolioIcon name="ArrowUpRight" size={15} className="ml-auto shrink-0 text-muted" />}
    </ExternalLink>
  </li>)}</ul>;
}
export function SkillIcon({ skill, size = 56 }: { skill: Skill; size?: number }) {
  return <span aria-hidden="true" className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-primary/18 bg-background/78 ${size <= 32 ? "p-1" : "p-2"}`} style={{ width: `${size / 16}rem`, height: `${size / 16}rem` }}>
    {skill.icon.kind === "fallback" ? <PortfolioIcon name="Code2" size={Math.round(size * .45)} className="text-accent" /> : <ResponsiveMedia media={{ ...skill.icon, alt: "" }} fit="contain" sizes={`${size}px`} fallbackLabel={skill.name} className="rounded-sm bg-[#e7f1ff]" />}
  </span>;
}
