import type { Portfolio } from "@/content/types";
import { ProfessionalTimeline } from "../ui/ProfessionalTimeline";
import { ProfessionalCard } from "./ProfessionalDetails";
import { EmptySection, SectionScaffold, type SectionContext } from "./SectionScaffold";
export function EducationSection({ model, context }: { model: Portfolio["education"]; context: SectionContext }) {
  return <SectionScaffold section="education" title={model.title} context={context} wide>
    {model.educations.length ? <ProfessionalTimeline namespace="education" items={model.educations.map(record => ({ id: record.id, label: `${record.title}, ${record.institution}`, content: <ProfessionalCard item={{ kind: "education", record }} headingLevel={context.standalone ? 2 : 3} /> }))} /> : <EmptySection context={context} />}
  </SectionScaffold>;
}
