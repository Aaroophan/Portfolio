import { RouteLink } from "../shell/RouteLink";
import type { Portfolio } from "@/content/types";
import { TechnicalCard } from "../ui/surfaces";
import { ExternalLink } from "../ui/Buttons";
import { EmptySection, SectionScaffold, type SectionContext } from "./SectionScaffold";
export function ReferencesSection({ model, context }: { model: Portfolio["references"]; context: SectionContext }) {
  const EntryHeading = context.standalone ? "h2" : "h3";
  return <SectionScaffold section="references" title={model.title} context={context}>
    {model.references.length ? <ul className="grid gap-5 md:grid-cols-2">{model.references.map(record => <li key={record.id}><TechnicalCard className="h-full space-y-3"><EntryHeading className="font-oswald text-2xl font-bold">{record.name}</EntryHeading><p>{record.job} · {record.company}</p>{record.education && <p>{record.education}</p>}{record.publishContact && (record.contact?.email || record.contact?.phone) ? <div className="flex flex-wrap gap-2">{record.contact.email && <ExternalLink href={record.contact.email.href}>{record.contact.email.display}</ExternalLink>}{record.contact.phone && <ExternalLink href={record.contact.phone.href}>{record.contact.phone.display}</ExternalLink>}</div> : <RouteLink href={model.requestHref} className="text-accent underline">{model.unavailableMessage}</RouteLink>}</TechnicalCard></li>)}</ul> : <EmptySection context={context} />}
  </SectionScaffold>;
}
