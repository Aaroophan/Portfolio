"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMotionPolicy } from "../motion/MotionProvider";
import { useVisibility } from "../motion/visibility";

/** Issue 9 consumes the measured slot and eligibility markers; no WebGL is loaded here. */
export function ContactGlobeSlot({ enabled }: { enabled: boolean }) {
  const { ref, visible } = useVisibility<HTMLDivElement>();
  const host = useRef<HTMLDivElement | null>(null);
  const setHost = useCallback((node: HTMLDivElement | null) => { host.current = node; ref(node); }, [ref]);
  const [typing, setTyping] = useState(false);
  const { ambientEnabled, mode } = useMotionPolicy();
  useEffect(() => {
    const section = host.current?.closest("section");
    if (!section) return;
    const update = () => setTyping(!!section.querySelector("[data-contact-form]:focus-within input:focus, [data-contact-form]:focus-within textarea:focus"));
    section.addEventListener("focusin", update);
    const onFocusOut = (event: FocusEvent) => setTyping(event.relatedTarget instanceof HTMLElement && section.contains(event.relatedTarget) && !!event.relatedTarget.closest("[data-contact-form]") && event.relatedTarget.matches("input,textarea"));
    section.addEventListener("focusout", onFocusOut);
    update();
    return () => { section.removeEventListener("focusin", update); section.removeEventListener("focusout", onFocusOut); };
  }, []);
  return <div ref={setHost} aria-hidden="true" data-scene-id="contact-globe" data-scene-visible={visible} data-scene-eligible={enabled && visible && ambientEnabled && mode !== "reduced" && !typing} className="contact-globe-slot pointer-events-none absolute inset-0 z-[1] overflow-hidden">
    {enabled && <div className="contact-globe-fallback absolute inset-0" />}
  </div>;
}
