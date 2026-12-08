"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { caseFileKey, type CaseFileIdentity, type CaseFileKind } from "@/lib/case-files";
import { useCaseFileUrl } from "./useCaseFileUrl";
import { CaseFileDialog } from "../ui/CaseFileDialog";
import { ActionButton, IconButton } from "../ui/Buttons";
export interface CaseFileEntry extends CaseFileIdentity { readonly content: ReactNode; }
interface Controller { selected?: CaseFileIdentity; open: (key: string) => void; replace: (key: string) => void; close: () => void; }
const Context = createContext<Controller | null>(null);
export function useCaseFiles() { const controller = useContext(Context); if (!controller) throw new Error("CaseFileHost is required"); return controller; }
export function CaseFileHost({ files, children }: { files: readonly CaseFileEntry[]; children: ReactNode }) {
  const controller = useCaseFileUrl(files);
  const selected = controller.selected;
  const siblings = selected ? files.filter(file => file.kind === selected.kind) : [];
  const index = selected ? siblings.findIndex(file => file.id === selected.id) : -1;
  const { open, replace, close } = controller;
  const context = useMemo<Controller>(() => ({ selected, open, replace, close }), [selected, open, replace, close]);
  // Default focus restoration comes from the dialog's actual opening element. Direct entries can fall back to the main landmark.
  return <Context.Provider value={context}>
    {children}
    <CaseFileDialog open={!!selected} title={selected?.title ?? "Case file"} onClose={controller.close}>
      {selected && <>{selected.content}{siblings.length > 1 && <div className="flex items-center justify-between gap-3 border-t border-primary/20 pt-4"><IconButton label="Previous case file" onClick={() => controller.replace(caseFileKey(siblings[(index - 1 + siblings.length) % siblings.length]))}><ArrowLeft size={18} /></IconButton><span className="font-mono text-xs text-muted">{index + 1} / {siblings.length}</span><IconButton label="Next case file" onClick={() => controller.replace(caseFileKey(siblings[(index + 1) % siblings.length]))}><ArrowRight size={18} /></IconButton></div>}</>}
    </CaseFileDialog>
  </Context.Provider>;
}
export function CaseFileTrigger({ kind, id, children = "Open case file" }: { kind: CaseFileKind; id: string; children?: ReactNode }) {
  const { open } = useCaseFiles();
  const key = caseFileKey({ kind, id });
  return <ActionButton data-case-file-trigger={key} aria-haspopup="dialog" onClick={() => open(key)}><FileText size={16} aria-hidden="true" />{children}</ActionButton>;
}
