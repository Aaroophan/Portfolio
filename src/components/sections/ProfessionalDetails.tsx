import { Briefcase, Calendar, GraduationCap, MapPin } from "lucide-react";
import type { Education, Experience, Media } from "@/content/types";
import { caseCounter } from "@/lib/format";
import { ResponsiveMedia } from "../ui/ResponsiveMedia";
import { TechnicalCorners } from "../ui/TechnicalCorners";
import { Disclosure } from "../ui/Disclosure";
import { CaseFileTrigger } from "../shell/CaseFileHost";
import type { ReactNode } from "react";

type ProfessionalRecord = { kind: "experience"; record: Experience } | { kind: "education"; record: Education };
function Logo({ media, label, academic, compact }: { media: Media; label: string; academic: boolean; compact: boolean }) {
  return <div className={`professional-logo ${compact ? "size-16" : academic ? "size-24" : "size-20"}`}><ResponsiveMedia media={{ ...media, alt: "" }} sizes={compact ? "64px" : academic ? "96px" : "80px"} fit="contain" fallbackLabel={label} className="rounded-md overflow-hidden" /></div>;
}
function Meta({ icon, children }: { icon: ReactNode; children: ReactNode }) { return <span className="flex min-w-0 items-start gap-2 [&>svg]:shrink-0 [&>svg]:mt-0.5">{icon}<span className="min-w-0 break-words">{children}</span></span>; }
function RecordHeader({ item, headingLevel, compact = false }: { item: ProfessionalRecord; headingLevel: 2 | 3; compact?: boolean }) {
  const record = item.record;
  const company = item.kind === "experience" ? item.record.company : item.record.institution;
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return <>
    <div className="flex min-w-0 flex-col items-start gap-5 sm:flex-row">
      <Logo media={record.logo} label={company} academic={item.kind === "education"} compact={compact} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Heading className={`font-comic font-bold tracking-wide break-words ${compact ? "text-2xl" : "text-lg uppercase md:text-xl"}`}>{record.title}</Heading>
        <div className="flex flex-wrap items-center gap-2 font-comic text-base font-bold md:text-lg"><Meta icon={item.kind === "experience" ? <Briefcase size={16} className="text-accent" aria-hidden="true" /> : <GraduationCap size={20} className="text-accent" aria-hidden="true" />}>{company}</Meta>{item.kind === "experience" && item.record.jobType && <span className="rounded-sm border border-primary/30 px-2 py-0.5 text-sm font-normal text-accent">{item.record.jobType}</span>}</div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 font-mono text-sm text-muted">
          {item.kind === "experience" && <Meta icon={<MapPin size={14} aria-hidden="true" />}>{item.record.location}{item.record.locationType && <span className="ml-2">({item.record.locationType})</span>}</Meta>}
          <span className="text-accent"><Meta icon={<Calendar size={14} aria-hidden="true" />}>{record.dateLabel}</Meta></span>
        </div>
      </div>
    </div>
  </>;
}
function NumberedDetails({ items, offset = 0 }: { items: readonly string[]; offset?: number }) {
  return items.length ? <ol start={offset + 1} className="space-y-3 text-sm leading-relaxed md:text-base">{items.map((text, i) => <li key={`${i + offset}-${text}`} className="flex min-w-0 items-start gap-3"><span aria-hidden="true" className="mt-1 shrink-0 font-mono text-xs text-accent">{caseCounter(i + offset + 1)}</span><span className="min-w-0 break-words">{text}</span></li>)}</ol> : null;
}
const detailsFor = (item: ProfessionalRecord) => item.kind === "experience" ? item.record.achievements : item.record.details;
export function ProfessionalCard({ item, headingLevel }: { item: ProfessionalRecord; headingLevel: 2 | 3 }) {
  const details = detailsFor(item);
  return <div className="professional-card group relative flex min-w-0 flex-col gap-6 rounded-xl p-5 sm:p-8">
    <TechnicalCorners padding={2} width={6} height={6} seed={`${item.kind}-${item.record.id}`} />
    <RecordHeader item={item} headingLevel={headingLevel} />
    {details.length > 0 && <div className="border-t border-primary/10 pt-4"><NumberedDetails items={details.slice(0, 3)} />{details.length > 3 && <Disclosure summary="Show more" collapseSummary="Show less" className="mt-4 uppercase"><div className="normal-case"><NumberedDetails items={details.slice(3)} offset={3} /></div></Disclosure>}</div>}
    <div><CaseFileTrigger kind={item.kind} id={item.record.id}>Open case file<span className="sr-only">: {item.record.title}</span></CaseFileTrigger></div>
  </div>;
}
function ProfessionalCaseFile({ item }: { item: ProfessionalRecord }) {
  const details = detailsFor(item);
  return <div className="relative mx-auto flex max-w-4xl min-w-0 flex-col gap-6 rounded-xl border border-primary/30 bg-background p-5 sm:p-8">
    <TechnicalCorners padding={4} width={8} height={8} />
    <RecordHeader item={item} headingLevel={3} compact />
    {details.length > 0 && <div className="border-t border-primary/10 pt-5"><h4 className="mb-4 font-comic text-lg font-bold">{item.kind === "experience" ? "Responsibilities & Achievements" : "Details"}</h4><NumberedDetails items={details} /></div>}
  </div>;
}
export function ExperienceCaseFile({ record }: { record: Experience }) { return <ProfessionalCaseFile item={{ kind: "experience", record }} />; }
export function EducationCaseFile({ record }: { record: Education }) { return <ProfessionalCaseFile item={{ kind: "education", record }} />; }
