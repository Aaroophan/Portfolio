import type { Portfolio } from "@/content/types";
import { TechnicalCard } from "../ui/surfaces";
import { SocialLink } from "../ui/Buttons";
import { CaseFileTrigger } from "../shell/CaseFileHost";
import { EmptySection, SectionScaffold, type SectionContext } from "./SectionScaffold";
export function ProjectsSection({ model, context }: { model: Portfolio["projects"]; context: SectionContext }) {
  const EntryHeading = context.standalone ? "h2" : "h3";
  return <SectionScaffold section="projects" title={model.title} description={model.description} context={context}>
    {model.projects.length ? <ul className="grid gap-5 md:grid-cols-2">{model.projects.map(record => <li key={record.id} id={`project-${record.id}`}><TechnicalCard className="h-full space-y-3"><EntryHeading className="font-oswald text-2xl font-bold">{record.name}</EntryHeading><p className="font-mono text-sm text-muted">{record.date}</p><details><summary className="cursor-pointer font-semibold">Project brief</summary><p className="mt-2">{record.description}</p><p className="mt-3 text-sm text-muted">{record.skills.join(", ")}</p></details><div className="flex flex-wrap gap-2"><CaseFileTrigger kind="project" id={record.id} />{record.links.map(link => <SocialLink key={link.id} link={link} />)}</div></TechnicalCard></li>)}</ul> : <EmptySection context={context} />}
  </SectionScaffold>;
}
