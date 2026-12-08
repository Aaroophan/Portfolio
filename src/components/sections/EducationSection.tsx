import type { Portfolio } from "@/content/types";
import { TechnicalCard } from "../ui/surfaces";
import { CaseFileTrigger } from "../shell/CaseFileHost";
import { EntryList, EmptySection, SectionScaffold, type SectionContext } from "./SectionScaffold";
export function EducationSection({ model, context }: { model: Portfolio["education"]; context: SectionContext }) {
  const EntryHeading = context.standalone ? "h2" : "h3";
  return <SectionScaffold section="education" title={model.title} context={context}>
    {model.educations.length ? <ol className="space-y-4">{model.educations.map(record => <li key={record.id} id={`education-${record.id}`}><TechnicalCard><EntryHeading className="font-oswald text-2xl font-bold">{record.title}</EntryHeading><p>{record.institution}</p><p className="font-mono text-sm text-muted">{record.dateLabel}</p><EntryList items={record.details} /><div className="mt-4"><CaseFileTrigger kind="education" id={record.id} /></div></TechnicalCard></li>)}</ol> : <EmptySection context={context} />}
  </SectionScaffold>;
}
