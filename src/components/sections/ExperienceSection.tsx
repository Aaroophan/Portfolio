import type { Portfolio } from "@/content/types";
import { TechnicalCard } from "../ui/surfaces";
import { CaseFileTrigger } from "../shell/CaseFileHost";
import { EntryList, EmptySection, SectionScaffold, type SectionContext } from "./SectionScaffold";
export function ExperienceSection({ model, context }: { model: Portfolio["experience"]; context: SectionContext }) {
  const EntryHeading = context.standalone ? "h2" : "h3";
  return <SectionScaffold section="experience" title={model.title} context={context}>
    {model.experiences.length ? <ol className="space-y-4">{model.experiences.map(record => <li key={record.id} id={`experience-${record.id}`}><TechnicalCard><EntryHeading className="font-oswald text-2xl font-bold">{record.title}</EntryHeading><p>{record.company}</p><p className="font-mono text-sm text-muted">{record.dateLabel} · {record.jobType} · {record.locationType}</p><p className="text-sm">{record.location}</p>{record.achievements.length > 0 && <details className="my-4"><summary className="cursor-pointer font-semibold">Responsibilities &amp; achievements</summary><div className="mt-2"><EntryList items={record.achievements} /></div></details>}<CaseFileTrigger kind="experience" id={record.id} /></TechnicalCard></li>)}</ol> : <EmptySection context={context} />}
  </SectionScaffold>;
}
