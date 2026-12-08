"use client";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { suspendAmbientMotion } from "../motion/MotionProvider";
import { IconButton } from "./Buttons";
import { TechnicalCorners } from "./TechnicalCorners";

let locks = 0;
let unlockDocument: (() => void) | undefined;
export function lockDocumentScroll() {
  if (locks++ === 0) {
    const body = document.body, root = document.documentElement;
    const overflow = body.style.overflow, rootOverflow = root.style.overflow, padding = body.style.paddingRight;
    const gap = Math.max(0, innerWidth - root.clientWidth);
    if (gap) body.style.paddingRight = `calc(${getComputedStyle(body).paddingRight} + ${gap}px)`;
    body.style.overflow = "hidden"; root.style.overflow = "hidden";
    unlockDocument = () => { body.style.overflow = overflow; root.style.overflow = rootOverflow; body.style.paddingRight = padding; };
  }
  let released = false;
  return () => { if (!released) { released = true; if (--locks === 0) { unlockDocument?.(); unlockDocument = undefined; } } };
}
export interface CaseFileDialogProps { open: boolean; title: string; children: ReactNode; onClose: () => void; closeLabel?: string; restoreFocus?: () => HTMLElement | null; size?: "wide" | "compact"; }
/** Native top-layer modal: browser handles background inertness and focus containment. URL/history belongs to Issue 4. */
export function CaseFileDialog({ open, title, children, onClose, closeLabel = "Close case file", restoreFocus, size = "wide" }: CaseFileDialogProps) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null), heading = useRef<HTMLHeadingElement>(null);
  const restore = useRef(restoreFocus);
  const pointerOutside = useRef(false);
  useEffect(() => { restore.current = restoreFocus; }, [restoreFocus]);
  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    const origin = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!element.open) element.showModal();
    const unlock = lockDocumentScroll(), resume = suspendAmbientMotion();
    heading.current?.focus({ preventScroll: true });
    return () => {
      if (element.open) element.close();
      unlock(); resume();
      const target = restore.current?.() ?? (origin && origin !== document.body && origin !== document.documentElement && origin.isConnected ? origin : document.getElementById("main-content"));
      if (target?.isConnected && !target.closest("[inert]")) target.focus({ preventScroll: true });
    };
  }, [open]);
  // Keep the controlled dialog element mounted. No open attribute on the SSR output.
  return <dialog ref={dialog} aria-labelledby={titleId} aria-modal="true" className={`case-dialog ${size === "compact" ? "case-dialog-compact" : ""}`} onCancel={event => { event.preventDefault(); onClose(); }} onPointerDown={event => { pointerOutside.current = event.target === event.currentTarget; }} onPointerUp={event => { if (event.target !== event.currentTarget) pointerOutside.current = false; }} onClick={event => { if (pointerOutside.current && event.target === event.currentTarget) onClose(); pointerOutside.current = false; }}>
    <div className="technical-surface glass-panel relative flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col rounded-[1.5rem] p-5 shadow-[0_24px_80px_rgba(0,14,35,0.18)] sm:p-8">
      <TechnicalCorners padding={1} width={6} height={6} />
      <div className="mb-4 flex shrink-0 items-center justify-between gap-4"><h2 ref={heading} tabIndex={-1} id={titleId} className="min-w-0 font-mono text-sm font-bold tracking-[.2em] text-accent uppercase sm:text-base">{title}</h2><IconButton label={closeLabel} className="shrink-0" onClick={onClose}><X size={22} aria-hidden="true" /></IconButton></div>
      <hr className="shrink-0 border-0 bg-primary/15 h-px" />
      <div className="scrollbar-custom mt-5 min-h-0 max-h-[78dvh] space-y-4 overflow-auto overscroll-contain p-1">{open ? children : null}</div>
    </div>
  </dialog>;
}
