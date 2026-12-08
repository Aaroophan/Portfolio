"use client";
import { useState, type ReactNode } from "react";

import { ActionButton, PortfolioIcon } from "../ui/Buttons";
import { CaseFileDialog } from "../ui/CaseFileDialog";
import { Tooltip } from "../ui/Tooltip";
export function FoundationDialogPreview({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <><Tooltip content="Open the reusable case-file dialog"><ActionButton variant="primary" onClick={() => setOpen(true)}><PortfolioIcon name="FileText" size={18} />Open case file</ActionButton></Tooltip><CaseFileDialog open={open} title={title} onClose={() => setOpen(false)}>{children}</CaseFileDialog></>;
}
