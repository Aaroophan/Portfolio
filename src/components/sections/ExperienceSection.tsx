import type { Portfolio } from "@/content/types";
import { ProfessionalTimeline } from "../ui/ProfessionalTimeline";
import { ProfessionalCard } from "./ProfessionalDetails";
import { EmptySection, SectionScaffold, type SectionContext } from "./SectionScaffold";
export function ExperienceSection({ model, context }: { model: Portfolio["experience"]; context: SectionContext }) {
  return <SectionScaffold section="experience" title={model.title} context={context} wide>
    {model.experiences.length ? <ProfessionalTimeline namespace="experience" items={model.experiences.map(record => ({ id: record.id, label: `${record.title}, ${record.company}`, content: <ProfessionalCard item={{ kind: "experience", record }} headingLevel={context.standalone ? 2 : 3} /> }))} /> : <EmptySection context={context} />}
  </SectionScaffold>;
}
