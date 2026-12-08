export type CaseFileKind = "project" | "experience" | "education";
export interface CaseFileIdentity { readonly kind: CaseFileKind; readonly id: string; readonly title: string; readonly legacyTitles: readonly string[]; }
export function caseFileKey(file: Pick<CaseFileIdentity, "kind" | "id">) { return `${file.kind}:${file.id}`; }
/** Exact canonical keys first, then unique legacy titles; never guess an ambiguous title. */
export function resolveCaseFile<T extends CaseFileIdentity>(files: readonly T[], action: string | null): T | undefined {
  if (!action) return undefined;
  const key = action.trim();
  const canonical = files.find(file => caseFileKey(file) === key);
  if (canonical) return canonical;
  const matches = files.filter(file => file.legacyTitles.includes(key));
  return matches.length === 1 ? matches[0] : undefined;
}
