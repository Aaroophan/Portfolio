"use client";
import { useEffect, useRef } from "react";
import { subscribeScrollFrame } from "../motion/scheduler";
export function ScrollProgress({ pathname }: { pathname: string }) {
  const line = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const update = () => {
      const travel = document.documentElement.scrollHeight - window.innerHeight;
      const value = travel <= 1 ? 0 : Math.max(0, Math.min(1, window.scrollY / travel));
      if (line.current) line.current.style.transform = `scaleX(${value})`;
    };
    return subscribeScrollFrame(update);
  }, [pathname]);
  return <span aria-hidden="true" ref={line} className="header-scroll-progress" />;
}
