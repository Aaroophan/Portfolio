"use client";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { caseFileKey, type CaseFileIdentity, type CaseFileKind } from "@/lib/case-files";
import { caseCounter } from "@/lib/format";
import { useCaseFileUrl } from "./useCaseFileUrl";
import { CaseFileDialog } from "../ui/CaseFileDialog";
import { ActionButton, IconButton } from "../ui/Buttons";
export interface CaseFileEntry extends CaseFileIdentity { readonly content: ReactNode; }
interface Controller { selected?: CaseFileIdentity; open: (key: string) => void; replace: (key: string) => void; close: () => void; setProjectOrder: (ids: readonly string[] | undefined) => void; }
const Context = createContext<Controller | null>(null);
export function useCaseFiles() { const controller = useContext(Context); if (!controller) throw new Error("CaseFileHost is required"); return controller; }
export function CaseFileHost({ files, children }: { files: readonly CaseFileEntry[]; children: ReactNode }) {
  const controller = useCaseFileUrl(files);
  const selected = controller.selected;
  const [projectOrder, setProjectOrder] = useState<readonly string[] | undefined>();
  const allSiblings = selected ? files.filter(file => file.kind === selected.kind) : [];
  // A filtered project archive owns modal order. Direct links outside that order use All.
  const siblings = selected?.kind === "project" && projectOrder?.includes(selected.id) ? projectOrder.flatMap(id => { const file = allSiblings.find(item => item.id === id); return file ? [file] : []; }) : allSiblings;
  const index = selected ? siblings.findIndex(file => file.id === selected.id) : -1;
  const { open, replace, close } = controller;
  const context = useMemo<Controller>(() => ({ selected, open, replace, close, setProjectOrder }), [selected, open, replace, close]);
  const isProject = selected?.kind === "project";
  const navigation = selected && siblings.length > 1 ? <div className="flex items-center justify-between gap-3 border-t border-primary/20 pt-3"><IconButton label="Previous case file" onClick={() => controller.replace(caseFileKey(siblings[(index - 1 + siblings.length) % siblings.length]))}><ArrowLeft size={18} aria-hidden="true" />{isProject && <span className="hidden sm:inline">Previous</span>}</IconButton><span className="font-mono text-xs text-muted">{caseCounter(index + 1)} / {caseCounter(siblings.length)}</span><IconButton label="Next case file" onClick={() => controller.replace(caseFileKey(siblings[(index + 1) % siblings.length]))}>{isProject && <span className="hidden sm:inline">Next</span>}<ArrowRight size={18} aria-hidden="true" /></IconButton></div> : null;
  return <Context.Provider value={context}>
    {children}
    <CaseFileDialog open={!!selected} title={selected?.title ?? "Case file"} onClose={controller.close} contentKey={selected ? caseFileKey(selected) : undefined} fallbackFocusSelector={isProject ? "[data-project-spotlight-open]" : undefined} footer={navigation}>
      {selected?.content}
    </CaseFileDialog>
  </Context.Provider>;
}
export function CaseFileTrigger({ kind, id, children = "Open case file" }: { kind: CaseFileKind; id: string; children?: ReactNode }) {
  const { open } = useCaseFiles();
  const key = caseFileKey({ kind, id });
  return <ActionButton data-case-file-trigger={key} aria-haspopup="dialog" onClick={() => open(key)}><FileText size={16} aria-hidden="true" />{children}</ActionButton>;
}
