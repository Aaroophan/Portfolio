"use client";
import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { IconButton } from "./Buttons";
export function CopyAction({ value, label = "Copy", className = "" }: { value: string; label?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sequence = useRef(0);
  useEffect(() => () => { sequence.current += 1; clearTimeout(timer.current); }, []);
  async function copy() {
    const attempt = ++sequence.current;
    clearTimeout(timer.current);
    try { await navigator.clipboard.writeText(value); if (attempt !== sequence.current) return; setState("copied"); timer.current = setTimeout(() => setState("idle"), 2200); }
    catch { if (attempt === sequence.current) setState("failed"); }
  }
  return <span className={`inline-flex max-w-full flex-wrap items-center gap-2 ${className}`}><IconButton label={label} onClick={copy}>{state === "copied" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}</IconButton><span role="status" className={state === "idle" ? "sr-only" : "text-xs text-muted"}>{state === "copied" ? "Copied" : state === "failed" ? "Clipboard unavailable. Select and copy the text:" : ""}</span>{state === "failed" && <span className="select-all whitespace-pre-wrap break-words text-xs [overflow-wrap:anywhere]">{value}</span>}</span>;
}
