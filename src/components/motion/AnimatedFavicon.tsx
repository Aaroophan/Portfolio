"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMotionPolicy } from "./MotionProvider";
/** Generate 16 PNG frames once per icon source, then only swap an icon link at 5 fps. */
const frameCache = new Map<string, Promise<readonly string[]>>();
function createFrames(src: string) {
  return new Promise<readonly string[]>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      try {
        const c = document.createElement("canvas"); c.width = c.height = 32;
        const ctx = c.getContext("2d"); if (!ctx) { resolve([]); return; }
        const frames = Array.from({ length: 16 }, (_, i) => {
          ctx.clearRect(0, 0, 32, 32); ctx.save(); ctx.translate(16, 16);
          ctx.rotate(i * 2 * Math.PI / 16); ctx.drawImage(image, -11, -11, 22, 22); ctx.restore();
          return c.toDataURL("image/png");
        });
        resolve(frames);
      } catch (error) { reject(error); }
    };
    image.onerror = reject; image.src = src;
  });
}
export function AnimatedFavicon({ src, enabled }: { src: string; enabled: boolean }) {
  const pathname = usePathname();
  const { ambientEnabled, mode } = useMotionPolicy();
  useEffect(() => {
    if (!enabled || !ambientEnabled || mode !== "full") return;
    let cancelled = false, timer = 0, link: HTMLLinkElement | undefined, owned = false, original = "";
    const start = window.setTimeout(async () => {
      try {
        if (!frameCache.has(src)) frameCache.set(src, createFrames(src).catch(() => []));
        const frames = await frameCache.get(src)!;
        if (cancelled || !frames.length) return;
        const absolute = new URL(src, location.href).href;
        link = [...document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]')].find(el => el.href === absolute && el.type === "image/png");
        if (link) original = link.getAttribute("href") ?? src;
        else { link = document.createElement("link"); link.rel = "icon"; link.type = "image/png"; link.sizes.add("32x32"); owned = true; document.head.append(link); }
        link.dataset.animatedFavicon = "true";
        let i = 0; link.href = frames[0];
        timer = window.setInterval(() => { if (link?.isConnected && !document.hidden) { i = (i + 1) % frames.length; link.href = frames[i]; } }, 200);
      } catch { /* Static metadata icon remains available. */ }
    }, 1400);
    return () => {
      cancelled = true; clearTimeout(start); clearInterval(timer);
      if (link) { delete link.dataset.animatedFavicon; if (owned) link.remove(); else if (link.isConnected) link.setAttribute("href", original); }
    };
  }, [src, enabled, ambientEnabled, mode, pathname]);
  return null;
}
