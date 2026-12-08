"use client";
import { useEffect, useState } from "react";
import type { NavigationItem, SectionKey } from "@/content/types";
import { subscribeScrollFrame } from "../motion/scheduler";

/** One reading line, a deterministic DOM-order tie-break and no URL writes. */
export function useActiveSection(pathname: string, route: SectionKey | undefined, navigation: readonly NavigationItem[]): SectionKey | undefined {
  const [snapshot, setSnapshot] = useState<{ path: string; key: SectionKey }>({ path: "", key: "home" });
  useEffect(() => {
    if (route !== "home") return;
    let targets: { key: SectionKey; element: HTMLElement }[] = [];
    let observer: IntersectionObserver | undefined;
    const update = () => {
      const header = document.querySelector<HTMLElement>("[data-portfolio-header]");
      const clearance = header?.getBoundingClientRect().bottom ?? 0;
      const line = Math.min(window.innerHeight - 1, Math.max(clearance + 8, window.innerHeight * .3));
      let key: SectionKey = "home";
      if (window.scrollY > 5) {
        const measured = targets.map(target => ({ key: target.key, rect: target.element.getBoundingClientRect() }));
        const crossing = measured.filter(item => item.rect.top <= line && item.rect.bottom > line);
        const passed = measured.filter(item => item.rect.top <= line);
        const nearest = (crossing.length ? crossing : passed).sort((a,b) => b.rect.top - a.rect.top)[0];
        key = nearest?.key ?? measured[0]?.key ?? "home";
      }
      setSnapshot(previous => previous.path === pathname && previous.key === key ? previous : { path: pathname, key });
    };
    const observe = () => {
      observer?.disconnect();
      targets = navigation.flatMap(item => { const element = document.getElementById(item.fragment); return element ? [{ key: item.key, element }] : []; });
      if (typeof IntersectionObserver !== "undefined") {
        const headerHeight = document.querySelector<HTMLElement>("[data-portfolio-header]")?.offsetHeight ?? 0;
        const top = Math.min(Math.max(0, headerHeight), Math.max(0, innerHeight - 2));
        observer = new IntersectionObserver(update, { rootMargin: `-${top}px 0px 0px 0px`, threshold: [0, .1, .5, 1] });
        targets.forEach(({ element }) => observer?.observe(element));
      }
      update();
    };
    const initialFrame = requestAnimationFrame(observe);
    const unsubscribe = subscribeScrollFrame(update);
    window.addEventListener("resize", observe);
    window.addEventListener("hashchange", update);
    window.addEventListener("popstate", update);
    return () => { cancelAnimationFrame(initialFrame); unsubscribe(); observer?.disconnect(); window.removeEventListener("resize", observe); window.removeEventListener("hashchange", update); window.removeEventListener("popstate", update); };
  }, [pathname, route, navigation]);
  return route === "home" ? (snapshot.path === pathname ? snapshot.key : "home") : route;
}
