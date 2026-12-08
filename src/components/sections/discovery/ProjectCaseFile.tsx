import type { Project } from "@/content/types";
import { ProjectCounter, ProjectImage, ProjectLinks, ProjectStack } from "./DiscoverySurfaces";

/** Build-time content slot. History and previous/next belong to the shared host. */
export function ProjectCaseFile({ project, index, total }: { project: Project; index: number; total: number }) {
  return <div className="relative space-y-6 font-comic" data-project-case={project.id}>
    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted"><span className="rounded-full border border-primary/16 bg-background/72 px-3 py-1.5">{project.date}</span><span className="rounded-full border border-primary/16 bg-background/72 px-3 py-1.5"><ProjectCounter index={index} total={total} label="Archive" /></span></div>
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,20rem)]">
      <div className="min-w-0 space-y-6"><ProjectImage project={project} wide sizes="(max-width: 1023px) 90vw, 800px" /><div className="rounded-[1.5rem] border border-primary/14 bg-background/72 p-5"><h3 className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">Project brief</h3><p className="mt-4 whitespace-pre-line text-sm leading-8 text-muted">{project.description}</p></div></div>
      <div className="min-w-0 space-y-5"><div className="rounded-[1.5rem] border border-primary/14 bg-gradient-to-b from-primary/12 to-primary/4 p-5"><h3 className="mb-4 font-mono text-xs tracking-widest text-accent uppercase">Technology stack</h3><ProjectStack skills={project.skills} /></div><div className="rounded-[1.5rem] border border-primary/14 bg-background/72 p-5"><h3 className="mb-4 font-mono text-xs tracking-widest text-accent uppercase">Links</h3><ProjectLinks project={project} /></div></div>
    </div>
  </div>;
}
