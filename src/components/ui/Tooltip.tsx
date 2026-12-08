"use client";
import { cloneElement, useEffect, useId, useLayoutEffect, useRef, useState, type ReactElement } from "react";
import { createPortal } from "react-dom";
export interface TooltipProps { content: string; children: ReactElement<{ "aria-describedby"?: string }>; position?: "top" | "bottom" | "left" | "right"; }
export function Tooltip({ content, children, position = "top" }: TooltipProps) {
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null), bubble = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [portal, setPortal] = useState<Element | null>(null);
  const open = portal !== null;
  const cancel = () => clearTimeout(closeTimer.current);
  const show = () => { cancel(); setPortal(anchor.current?.closest("dialog[open]") ?? document.body); };
  const hide = () => { cancel(); setPortal(null); };
  const delayedHide = () => { cancel(); closeTimer.current = setTimeout(() => setPortal(null), 180); };
  useEffect(() => () => clearTimeout(closeTimer.current), []);
  useEffect(() => {
    if (!open) return;
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") { clearTimeout(closeTimer.current); setPortal(null); } };
    document.addEventListener("keydown", escape); return () => document.removeEventListener("keydown", escape);
  }, [open]);
  useLayoutEffect(() => {
    if (!open) return;
    function place() {
      const target = anchor.current, tooltip = bubble.current;
      if (!target || !tooltip) return;
      const a = target.getBoundingClientRect(), b = tooltip.getBoundingClientRect(), gap = 8;
      let placement = position;
      if (placement === "top" && a.top - b.height - gap < gap) placement = "bottom";
      else if (placement === "bottom" && a.bottom + b.height + gap > innerHeight - gap) placement = "top";
      else if (placement === "left" && a.left - b.width - gap < gap) placement = "right";
      else if (placement === "right" && a.right + b.width + gap > innerWidth - gap) placement = "left";
      let x = a.left + (a.width - b.width) / 2, y = a.top - b.height - gap;
      if (placement === "bottom") y = a.bottom + gap;
      if (placement === "left" || placement === "right") { x = placement === "left" ? a.left - b.width - gap : a.right + gap; y = a.top + (a.height - b.height) / 2; }
      x = Math.max(gap, Math.min(x, innerWidth - b.width - gap));
      y = Math.max(gap, Math.min(y, innerHeight - b.height - gap));
      const vertical = placement === "top" || placement === "bottom";
      const arrow = vertical ? a.left + a.width / 2 - x : a.top + a.height / 2 - y;
      tooltip.dataset.placement = placement;
      tooltip.style.setProperty("--arrow-offset", `${Math.max(10, Math.min(arrow, (vertical ? b.width : b.height) - 10))}px`);
      tooltip.style.left = `${x}px`; tooltip.style.top = `${y}px`;
    }
    place(); window.addEventListener("resize", place); window.addEventListener("scroll", place, true);
    return () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place, true); };
  }, [open, content, position]);
  const describedBy = [children.props["aria-describedby"], id].filter(Boolean).join(" ");
  return <span ref={anchor} className="relative inline-flex max-w-full" onPointerEnter={e => { if (e.pointerType === "mouse" || e.pointerType === "pen") show(); }} onPointerLeave={delayedHide} onFocus={show} onBlur={hide}>
    {cloneElement(children, { "aria-describedby": describedBy })}<span id={id} role="tooltip" className="sr-only">{content}</span>
    {portal && createPortal(<span ref={bubble} className="ui-tooltip font-comic" aria-hidden="true" onPointerEnter={show} onPointerLeave={delayedHide}>{content}</span>, portal)}
  </span>;
}
