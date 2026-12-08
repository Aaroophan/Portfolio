"use client";
import { ActionButton, PortfolioIcon } from "@/components/ui/Buttons";

import { useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
export interface DisclosureProps { children: ReactNode; summary: ReactNode; collapseSummary?: ReactNode; defaultOpen?: boolean; className?: string; onOpenChange?: (open: boolean) => void; }
const subscribe = () => () => {};
/** Native details/summary remains operable before hydration and without JavaScript. */
export function Disclosure({ children, summary, collapseSummary, defaultOpen = false, className = "", onOpenChange }: DisclosureProps) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const enhanced = useSyncExternalStore(subscribe, () => true, () => false);
  const trigger = useRef<HTMLElement>(null), panel = useRef<HTMLDivElement>(null);
  return <details open={open} className={`ui-disclosure ${className}`} onToggle={event => {
    const expanded = event.currentTarget.open;
    if (!expanded && panel.current?.contains(document.activeElement)) trigger.current?.focus({ preventScroll: true });
    if (expanded !== open) { setOpen(expanded); onOpenChange?.(expanded); }
  }}>
    <ActionButton as="summary" variant="custom" ref={trigger} aria-controls={id} aria-expanded={enhanced ? open : undefined} className="w-fit rounded-lg border border-primary/30 bg-primary/10 px-4 py-2 font-mono text-xs font-semibold tracking-wide text-accent"><span className="inline-flex min-h-7 items-center gap-2">{open && collapseSummary !== undefined ? collapseSummary : summary}<PortfolioIcon name="ChevronDown" size={16} className="disclosure-chevron transition-transform" /></span></ActionButton>
    <div ref={panel} id={id} className="mt-4">{children}</div>
  </details>;
}
