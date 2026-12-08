"use client";
import { useState, type ReactNode } from "react";
import { FileText } from "lucide-react";
import { ActionButton } from "../ui/Buttons";
import { CaseFileDialog } from "../ui/CaseFileDialog";
import { Tooltip } from "../ui/Tooltip";
export function FoundationDialogPreview({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <><Tooltip content="Open the reusable case-file dialog"><ActionButton variant="primary" onClick={() => setOpen(true)}><FileText size={18} aria-hidden="true" />Open case file</ActionButton></Tooltip><CaseFileDialog open={open} title={title} onClose={() => setOpen(false)}>{children}</CaseFileDialog></>;
}
