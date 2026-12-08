import "server-only";
import type { Portfolio, SectionKey } from "@/content/types";
import type { CaseFileEntry } from "./CaseFileHost";
import { EntryList } from "../sections/SectionScaffold";
import { SocialLink } from "../ui/Buttons";
/** Build-time registry of only the case files mounted on this page. The dialog receives rendered public detail slots, never the raw document. */
export function caseFileEntries(portfolio: Portfolio, section: SectionKey): readonly CaseFileEntry[] {
  const entries: CaseFileEntry[] = [];
  if (section === "home" || section === "experience") for (const record of portfolio.experience.experiences) entries.push({ kind: "experience", id: record.id, title: record.title, legacyTitles: [record.title], content: <><h3 className="font-oswald text-3xl">{record.company}</h3><p>{record.dateLabel} · {record.jobType} · {record.locationType}</p><p>{record.location}</p><EntryList items={record.achievements} /></> });
  if (section === "home" || section === "projects") for (const record of portfolio.projects.projects) entries.push({ kind: "project", id: record.id, title: `${portfolio.site.labels.caseFile}: ${record.name}`, legacyTitles: [`CASE_FILE: ${record.name}`, `${portfolio.site.labels.caseFile}: ${record.name}`, record.name], content: <><p className="font-mono text-sm text-muted">{record.date}</p><p className="font-comic leading-relaxed">{record.description}</p><p className="text-sm text-muted">{record.skills.join(", ")}</p><div className="flex flex-wrap gap-2">{record.links.map(link => <SocialLink key={link.id} link={link} />)}</div></> });
  if (section === "home" || section === "education") for (const record of portfolio.education.educations) entries.push({ kind: "education", id: record.id, title: record.title, legacyTitles: [record.title], content: <><h3 className="font-oswald text-3xl">{record.institution}</h3><p>{record.dateLabel}</p><EntryList items={record.details} /></> });
  return entries;
}
