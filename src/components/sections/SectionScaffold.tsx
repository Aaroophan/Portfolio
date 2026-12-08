import type { ReactNode } from "react";
import type { Portfolio, SectionKey } from "@/content/types";
import { sectionFragment } from "@/lib/routes";
import { SectionFrame, SectionHeading } from "../ui/surfaces";
import { GridBackground } from "../ui/GridBackground";
export interface SectionContext { readonly standalone: boolean; readonly ownerName: string; readonly labels: Pick<Portfolio["site"]["labels"], "renderMode" | "sectionId" | "targetId" | "archiveEmpty">; }
export function SectionScaffold({ section, title, description, context, children, wide = false }: { wide?: boolean; section: SectionKey; title: string; description?: string; context: SectionContext; children: ReactNode }) {
  const id = sectionFragment(section);
  return <SectionFrame id={id} standalone={context.standalone} layout={section === "projects" ? "archive" : "standard"} decoration={<GridBackground sectionId={id} ownerName={context.ownerName} labels={{ renderMode: context.labels.renderMode, sectionId: context.labels.sectionId, targetId: context.labels.targetId }} />}>
    <SectionHeading title={title} description={description} level={context.standalone || section === "home" ? 1 : 2} className={wide ? "professional-heading" : ""} />
    <div className={`mx-auto ${wide ? "max-w-[90rem]" : "max-w-5xl"} min-w-0 space-y-6 font-comic leading-relaxed`}>{children}</div>
  </SectionFrame>;
}
export function EntryList({ items }: { items: readonly string[] }) { return items.length ? <ul className="list-disc space-y-2 pl-6">{items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul> : null; }
export function SectionParagraphs({ text }: { text: string }) { return <div className="space-y-4">{text.split(/\n\s*\n/).map((part, index) => <p key={index} className="whitespace-pre-line">{part}</p>)}</div>; }
export function EmptySection({ context }: { context: SectionContext }) { return <p className="text-muted">{context.labels.archiveEmpty}</p>; }
