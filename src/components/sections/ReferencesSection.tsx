import { Building2, GraduationCap, Mail, Phone, Quote, ExternalLink as Arrow } from "lucide-react";
import { RouteLink } from "../shell/RouteLink";
import type { Portfolio, ContactLink } from "@/content/types";
import { TechnicalCorners } from "../ui/TechnicalCorners";
import { ExternalLink } from "../ui/Buttons";
import { CopyAction } from "../ui/CopyAction";
import { Disclosure } from "../ui/Disclosure";
import { EmptySection, SectionScaffold, type SectionContext } from "./SectionScaffold";
function ContactRow({ contact, kind }: { contact: ContactLink; kind: "email" | "phone" }) {
  const Icon = kind === "email" ? Mail : Phone;
  return <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-lg border border-primary/10 bg-primary/5 p-3"><ExternalLink href={contact.href} className="flex min-w-0 flex-1 items-center gap-3 font-mono text-sm font-bold"><span className="rounded border border-primary/20 bg-background p-1.5 text-accent"><Icon size={16} aria-hidden="true" /></span><span className="min-w-0 break-all">{contact.display}</span><Arrow size={12} className="ml-auto shrink-0" aria-hidden="true" /></ExternalLink><CopyAction value={contact.display} label={`Copy ${kind}`} /></div>;
}
export function ReferencesSection({ model, context }: { model: Portfolio["references"]; context: SectionContext }) {
  const EntryHeading = context.standalone ? "h2" : "h3";
  return <SectionScaffold section="references" title={model.title} context={context} wide>
    {model.references.length ? <ul className="mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-2">{model.references.map(record => <li key={record.id} className="min-w-0"><article className="reference-dossier group relative flex h-full min-w-0 flex-col gap-6 rounded-xl p-6 sm:p-8">
      <TechnicalCorners padding={4} width={6} height={6} seed={`reference-${record.id}`} />
      <Quote aria-hidden="true" className="pointer-events-none absolute right-8 top-6 size-24 -rotate-12 text-primary/5 transition-transform group-hover:rotate-0 group-hover:scale-110" />
      <div className="relative flex flex-col gap-2"><EntryHeading className="break-words font-comic text-2xl font-bold tracking-wide">{record.name}</EntryHeading><p className="font-comic text-lg font-bold text-accent">{record.job}</p><p className="flex items-start gap-2 font-mono text-sm text-muted"><Building2 size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />{record.company}</p></div>
      {record.education && <div className="relative flex items-start gap-3 rounded-lg border border-primary/10 bg-background/30 p-4"><GraduationCap size={20} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" /><p className="min-w-0 break-words font-comic text-sm italic leading-relaxed">{record.education}</p></div>}
      <div aria-hidden="true" className="mt-auto h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      {record.publishContact && (record.contact?.email || record.contact?.phone) ? <Disclosure summary="Reveal contact details" collapseSummary="Hide contact details"><div className="space-y-3">{record.contact.email && <ContactRow kind="email" contact={record.contact.email} />}{record.contact.phone && <ContactRow kind="phone" contact={record.contact.phone} />}</div></Disclosure> : <RouteLink href={model.requestHref} className="flex min-w-0 items-center gap-3 rounded-lg border border-primary/10 bg-primary/5 p-3 text-sm text-accent hover:border-primary/30"><Mail size={18} className="shrink-0" aria-hidden="true" /><span className="min-w-0 break-words">{model.unavailableMessage}</span><Arrow size={14} className="ml-auto shrink-0" aria-hidden="true" /></RouteLink>}
    </article></li>)}</ul> : <EmptySection context={context} />}
  </SectionScaffold>;
}
