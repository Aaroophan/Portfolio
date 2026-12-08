"use client";
import { ActionButton } from "@/components/ui/Buttons";
import { useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
export interface TabItem { id: string; label: string; content: ReactNode; }
export interface TabListProps { items: readonly TabItem[]; initialId?: string; selectedId?: string; onSelect?: (id: string) => void; label: string; orientation?: "horizontal" | "vertical"; className?: string; fallbackHeadingLevel?: 2 | 3; }
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;
/** Before hydration, all panels appear in source order as ordinary labeled sections. */
export function TabList({ items, initialId, selectedId, onSelect, label, orientation = "horizontal", className = "", fallbackHeadingLevel = 3 }: TabListProps) {
  const base = useId();
  const FallbackHeading = `h${fallbackHeadingLevel}` as const;
  const enhanced = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const [local, setLocal] = useState(initialId ?? items[0]?.id ?? "");
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const active = items.some(item => item.id === (selectedId ?? local)) ? (selectedId ?? local) : items[0]?.id;
  function activate(id: string) { if (selectedId === undefined) setLocal(id); onSelect?.(id); }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!items.length) return;
    let target: number | undefined;
    const next = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
    const previous = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
    if (event.key === next) target = (index + 1) % items.length;
    else if (event.key === previous) target = (index + items.length - 1) % items.length;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = items.length - 1;
    if (target === undefined) return;
    event.preventDefault(); const id = items[target].id; activate(id); refs.current.get(id)?.focus();
  }
  if (!items.length) return null;
  return <div className={`min-w-0 ${className}`}>
    {enhanced && <div role="tablist" aria-label={label} aria-orientation={orientation} className={`mb-6 flex gap-2 ${orientation === "vertical" ? "flex-col" : "flex-wrap"}`}>
      {items.map((item, index) => <ActionButton as="button" variant="custom" key={item.id} ref={node => { if (node) refs.current.set(item.id, node); else refs.current.delete(item.id); }} type="button" role="tab" id={`${base}-${item.id}-tab`} aria-controls={`${base}-${item.id}-panel`} aria-selected={item.id === active} tabIndex={item.id === active ? 0 : -1} onClick={() => activate(item.id)} onKeyDown={event => navigate(event, index)} className="ui-tab min-h-11 rounded-lg border border-transparent border-l-2 px-4 py-2 text-left font-inkfree font-bold hover:bg-primary/10">{item.label}</ActionButton>)}
    </div>}
    {items.map(item => <div key={item.id} id={`${base}-${item.id}-panel`} role={enhanced ? "tabpanel" : undefined} aria-labelledby={enhanced ? `${base}-${item.id}-tab` : `${base}-${item.id}-label`} tabIndex={enhanced && item.id === active ? 0 : undefined} hidden={enhanced && item.id !== active} className="min-w-0">
      {!enhanced && <FallbackHeading id={`${base}-${item.id}-label`} className="my-4 font-oswald text-xl font-bold">{item.label}</FallbackHeading>}{item.content}
    </div>)}
  </div>;
}
