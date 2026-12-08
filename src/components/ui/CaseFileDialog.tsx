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
export interface CaseFileDialogProps { open: boolean; title: string; children: ReactNode; onClose: () => void; closeLabel?: string; restoreFocus?: () => HTMLElement | null; size?: "wide" | "compact"; footer?: ReactNode; contentKey?: string; fallbackFocusSelector?: string; }
/** Native top-layer modal: browser handles background inertness and focus containment. URL/history belongs to Issue 4. */
export function CaseFileDialog({ open, title, children, onClose, closeLabel = "Close case file", restoreFocus, size = "wide", footer, contentKey, fallbackFocusSelector }: CaseFileDialogProps) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null), heading = useRef<HTMLHeadingElement>(null);
  const restore = useRef(restoreFocus);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { if (body.current) body.current.scrollTop = 0; }, [contentKey]);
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
      const target = restore.current?.() ?? (origin && origin !== document.body && origin !== document.documentElement && origin.isConnected && origin.getClientRects().length ? origin : (fallbackFocusSelector ? document.querySelector<HTMLElement>(fallbackFocusSelector) : null) ?? document.getElementById("main-content"));
      // Native close can restore focus itself. Suppress spotlight reselection for both paths.
      origin?.setAttribute("data-case-restoring-focus", "");
      target?.setAttribute("data-case-restoring-focus", "");
      try {
        if (element.open) element.close();
        unlock(); resume();
        if (target?.isConnected && !target.closest("[inert]")) target.focus({ preventScroll: true });
      } finally { origin?.removeAttribute("data-case-restoring-focus"); target?.removeAttribute("data-case-restoring-focus"); }
    };
  // Capture the fallback for the opening case; rotation must not reopen the native dialog.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  // Keep the controlled dialog element mounted. No open attribute on the SSR output.
  return <dialog ref={dialog} aria-labelledby={titleId} aria-modal="true" className={`case-dialog ${size === "compact" ? "case-dialog-compact" : ""}`} onCancel={event => { event.preventDefault(); onClose(); }} onPointerDown={event => { pointerOutside.current = event.target === event.currentTarget; }} onPointerUp={event => { if (event.target !== event.currentTarget) pointerOutside.current = false; }} onClick={event => { if (pointerOutside.current && event.target === event.currentTarget) onClose(); pointerOutside.current = false; }}>
    <div className="technical-surface glass-panel relative flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col rounded-[1.5rem] p-5 shadow-[0_24px_80px_rgba(0,14,35,0.18)] sm:p-8">
      <TechnicalCorners padding={1} width={6} height={6} />
      <div className="mb-4 flex shrink-0 items-center justify-between gap-4"><h2 ref={heading} tabIndex={-1} id={titleId} className="min-w-0 font-mono text-sm font-bold tracking-[.2em] text-accent uppercase sm:text-base">{title}</h2><IconButton label={closeLabel} className="shrink-0" onClick={onClose}><X size={22} aria-hidden="true" /></IconButton></div>
      <hr className="shrink-0 border-0 bg-primary/15 h-px" />
      <div ref={body} className="scrollbar-custom mt-5 min-h-0 max-h-[78dvh] space-y-4 overflow-auto overscroll-contain p-1">{open ? children : null}</div>
      {open && footer && <div className="mt-3 shrink-0">{footer}</div>}
    </div>
  </dialog>;
}
