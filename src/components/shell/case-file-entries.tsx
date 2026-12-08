import "server-only";
import type { Portfolio, SectionKey } from "@/content/types";
import type { CaseFileEntry } from "./CaseFileHost";
/** Build-time registry of only the case files mounted on this page. The dialog receives narrow public record references, not duplicate pre-rendered card trees. */
export function caseFileEntries(portfolio: Portfolio, section: SectionKey): readonly CaseFileEntry[] {
  const entries: CaseFileEntry[] = [];
  if (section === "home" || section === "experience") for (const record of portfolio.experience.experiences) entries.push({ kind: "experience", id: record.id, title: record.title, legacyTitles: [record.title, `${record.title} (${record.company})`], detail: { kind: "experience", record } });
  if (section === "home" || section === "projects") portfolio.projects.projects.forEach((record, index) => entries.push({ kind: "project", id: record.id, title: `${portfolio.site.labels.caseFile}: ${record.name}`, legacyTitles: [`CASE_FILE: ${record.name}`, `${portfolio.site.labels.caseFile}: ${record.name}`, record.name], detail: { kind: "project", record, index, total: portfolio.projects.projects.length } }));
  if (section === "home" || section === "education") for (const record of portfolio.education.educations) entries.push({ kind: "education", id: record.id, title: record.title, legacyTitles: [record.title, `${record.title} (${record.institution})`], detail: { kind: "education", record } });
  return entries;
}
