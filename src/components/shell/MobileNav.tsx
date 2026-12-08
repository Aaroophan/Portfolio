"use client";


import { useEffect, useRef } from "react";
import type { NavigationItem, SectionKey } from "@/content/types";
import { PortfolioIcon, ActionButton } from "../ui/Buttons";
import { lockDocumentScroll } from "../ui/CaseFileDialog";
import { suspendAmbientMotion } from "../motion/MotionProvider";
import { ThemeToggle } from "../ui/ThemeToggle";
import { requestRouteFocus } from "./route-focus";

export function MobileNav({ id, open, navigation, active, home, onClose }: { id: string; open: boolean; navigation: readonly NavigationItem[]; active?: SectionKey; home: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);
  const outside = useRef(false);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const origin = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!dialog.open) dialog.showModal();
    const release = lockDocumentScroll(), resume = suspendAmbientMotion();
    close.current?.focus({ preventScroll: true });
    const desktop = matchMedia("(min-width: 1280px)");
    const onResize = () => { if (desktop.matches) closeRef.current(); };
    desktop.addEventListener("change", onResize);
    onResize();
    return () => { desktop.removeEventListener("change", onResize); if (dialog.open) dialog.close(); release(); resume(); if (origin?.isConnected && origin.getClientRects().length) origin.focus({ preventScroll: true }); };
  }, [open]);
  return <dialog ref={ref} id={id} className="mobile-nav-dialog" aria-labelledby={`${id}-title`} aria-modal="true" onCancel={event => { event.preventDefault(); onClose(); }} onPointerDown={event => { outside.current = event.target === event.currentTarget; }} onClick={event => { if (outside.current && event.target === event.currentTarget) onClose(); outside.current = false; }}>
    <div className="mobile-nav-panel relative isolate flex h-full flex-col font-inkfree font-bold">
      <div aria-hidden="true" className="mobile-nav-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="mb-8 flex shrink-0 items-center justify-between gap-3 border-b border-primary/10 pb-4">
        <h2 id={`${id}-title`} className="flex items-center gap-2 font-oswald text-2xl font-bold tracking-widest uppercase"><span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-primary" />Navigation</h2>
        <div className="flex items-center gap-2"><ThemeToggle /><ActionButton as="button" variant="custom" type="button" ref={close} className="header-action hover:rotate-90" aria-label="Close menu" onClick={onClose}><PortfolioIcon name="X" size={28} /></ActionButton></div>
      </div>
      <nav aria-label="Mobile portfolio navigation" className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-1">
        {navigation.map(item => { const selected = active === item.key; return <ActionButton as="link" variant="custom" key={item.key} href={item.href} prefetch={false} aria-current={selected ? home ? "location" : "page" : undefined} onNavigate={() => { onClose(); requestRouteFocus(item.href); }} className={`group flex shrink-0 items-center gap-4 rounded-xl border p-4 text-xl transition-colors ${selected ? "border-primary/20 bg-primary/10 text-accent" : "border-transparent text-foreground/80 hover:border-primary/20 hover:bg-primary/10"}`}>
          <span aria-hidden="true" className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg text-accent ${selected ? "scale-110 bg-primary/20" : "bg-primary/5"}`}>{item.icon && <PortfolioIcon name={item.icon} size={20} />}</span><span className={`min-w-0 transition-transform ${selected ? "translate-x-2 font-semibold" : "group-hover:translate-x-2"}`}>{item.label}</span><span aria-hidden="true" className={`ml-auto h-1 w-1 shrink-0 rounded-full bg-primary ${selected ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`} />
        </ActionButton>; })}
      </nav>
    </div>
  </dialog>;
}
