"use client";
import { ActionButton } from "@/components/ui/Buttons";
import type { ReactNode } from "react";
import { resolveSolid } from "@/lib/display-tokens";
import { caseCounter } from "@/lib/format";
export interface TimelineItem { id: string; time: string; activity?: string; color?: string; content?: ReactNode; }
export interface TimelineProps { items: readonly TimelineItem[]; idPrefix: string; variant?: "rhythm" | "professional"; activeId?: string; onSelect?: (id: string) => void; }
export function Timeline({ items, idPrefix, variant = "rhythm", activeId, onSelect }: TimelineProps) {
  if (!items.length) return null;
  return <ol className="relative mx-auto max-w-4xl space-y-8 before:pointer-events-none before:absolute before:bottom-4 before:left-[1.3125rem] before:top-4 before:w-0.5 before:bg-gradient-to-b before:from-primary/20 before:via-primary/50 before:to-primary/20 before:content-['']">
    {items.map((item, index) => {
      const color = item.color ? resolveSolid(item.color) : "bg-primary";
      const active = activeId === item.id;
      const marker = <span aria-hidden="true" className={`block h-4 w-4 rounded-full border-2 border-primary ${color} shadow-sm transition-transform group-hover:scale-110 ${active ? "ring-4 ring-primary/25" : ""}`} />;
      return <li id={`${idPrefix}-${item.id}`} key={item.id} className="group relative grid min-w-0 grid-cols-[2.75rem_minmax(0,1fr)] items-start gap-3 sm:gap-6" data-section-anchor>
        {onSelect ? <ActionButton as="button" variant="custom" type="button" aria-label={`Select ${item.activity ?? item.time}`} aria-current={active ? "step" : undefined} onClick={() => onSelect(item.id)} className="grid h-11 w-11 place-items-center rounded-full">{marker}</ActionButton> : <span className="grid h-11 w-11 place-items-center">{marker}</span>}
        <div className="technical-surface glass-panel min-w-0 rounded-lg p-4 transition-colors hover:border-primary/40">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2"><span className="font-mono text-sm font-bold text-accent">{item.time}</span>{item.activity && <><span aria-hidden="true" className="h-px w-8 bg-primary/30" /><span className="font-comic font-medium">{item.activity}</span></>}{variant === "professional" && <span aria-hidden="true" className="ml-auto font-mono text-xs text-muted">{caseCounter(index + 1)}</span>}</div>
          {item.content && <div className="mt-3">{item.content}</div>}
          {variant === "rhythm" && <div aria-hidden="true" className={`mt-3 h-1 rounded-full ${color}`} />}
        </div>
      </li>;
    })}
  </ol>;
}
export function NumberedList({ items }: { items: readonly string[] }) { return <ol className="space-y-3">{items.map((item, index) => <li key={`${index}-${item}`} className="flex gap-3"><span aria-hidden="true" className="shrink-0 font-mono text-sm font-bold text-accent">{caseCounter(index + 1)}</span><span className="min-w-0">{item}</span></li>)}</ol>; }
