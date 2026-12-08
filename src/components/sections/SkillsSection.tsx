import type { Portfolio } from "@/content/types";
import { TechnicalCard } from "../ui/surfaces";
import { EmptySection, SectionScaffold, type SectionContext } from "./SectionScaffold";
export function SkillsSection({ model, context }: { model: Portfolio["skills"]; context: SectionContext }) {
  const EntryHeading = context.standalone ? "h2" : "h3";
  return <SectionScaffold section="skills" title={model.title} description={model.description} context={context}>
    {model.lanes.length ? model.lanes.map(lane => <TechnicalCard key={lane.id}><EntryHeading className="font-oswald text-2xl font-bold">{lane.title}</EntryHeading><p className="my-2 text-muted">{lane.description}</p><ul className="grid gap-2 sm:grid-cols-2">{lane.skills.map(skill => <li key={skill.id}><details><summary className="cursor-pointer font-semibold">{skill.name}</summary><p>{skill.description}</p></details></li>)}</ul></TechnicalCard>) : <EmptySection context={context} />}
  </SectionScaffold>;
}
