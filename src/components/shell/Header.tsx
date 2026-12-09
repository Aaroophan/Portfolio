"use client";
import { AnalyticsPreferences } from "@/components/providers/GoogleAnalytics";
import { SplitReveal, Magnetic, ScrambleText } from "../motion/KineticText";

import { usePathname } from "next/navigation";

import { useEffect, useId, useRef, useState } from "react";
import type { NavigationItem } from "@/content/types";
import { sectionFromPath, sectionHref } from "@/lib/routes";
import { PortfolioIcon, ActionButton } from "../ui/Buttons";
import { CaseFileDialog } from "../ui/CaseFileDialog";
import { ThemePreferences } from "../ui/ThemeToggle";
import { useTheme } from "../providers/ThemeProvider";
import { MotionPreferences } from "../motion/MotionProvider";
import { subscribeScrollFrame } from "../motion/scheduler";
import { useActiveSection } from "./NavigationState";
import { MobileNav } from "./MobileNav";
import { ScrollProgress } from "./ScrollProgress";
import { cancelRouteFocus, consumeRouteFocus, focusRouteHeading, requestRouteFocus } from "./route-focus";

export interface HeaderProps { slug: string; ownerName: string; navigation: readonly NavigationItem[]; info: string; }
export function Header({ slug, ownerName, navigation, info }: HeaderProps) {
  const pathname = usePathname() ?? sectionHref(slug, "home");
  const route = sectionFromPath(slug, pathname), home = route === "home";
  const active = useActiveSection(pathname, route, navigation);
  const [scrolled, setScrolled] = useState(false);
  const [overlay, setOverlay] = useState<{ path: string; kind: "menu" | "info" } | null>(null);
  const open = overlay?.path === pathname ? overlay.kind : undefined;
  const drawerId = useId();
  const header = useRef<HTMLElement>(null);
  const { resolved, toggle } = useTheme();
  const homeHref = sectionHref(slug, "home");
  useEffect(() => subscribeScrollFrame(() => { const y = window.scrollY; setScrolled(old => old ? y > 45 : y > 55); }), [pathname]);
  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const root = document.documentElement;
    const inner = element.querySelector<HTMLElement>(".header-inner");
    // Measure the invariant inner row, not the animating compact/expanded outer padding.
    const update = () => { const height = Math.ceil(inner?.getBoundingClientRect().height ?? element.getBoundingClientRect().height); root.style.setProperty("--header-height", `calc(${height}px + 1.5625rem + max(1rem, env(safe-area-inset-top)))`); };
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : undefined;
    observer?.observe(inner ?? element); update();
    window.addEventListener("resize", update);
    return () => { observer?.disconnect(); window.removeEventListener("resize", update); root.style.removeProperty("--header-height"); };
  }, []);
  useEffect(() => {
    const clear = () => { setOverlay(null); cancelRouteFocus(); };
    window.addEventListener("popstate", clear);
    return () => window.removeEventListener("popstate", clear);
  }, []);
  useEffect(() => {
    if (!consumeRouteFocus(pathname)) return;
    const frame = requestAnimationFrame(focusRouteHeading);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  const closeOverlay = () => setOverlay(null);
  const ThemeIcon = resolved === "dark" ? "Moon" : "Sun";
  return <>
    <header ref={header} data-portfolio-header data-scrolled={scrolled} className="portfolio-header fixed inset-x-0 top-0 z-50 border-b font-inkfree font-bold">
      <div className="header-inner container mx-auto flex min-w-0 items-center justify-between px-4 sm:px-6">
        <ActionButton as="link" variant="custom" href={homeHref} prefetch={false} onNavigate={() => requestRouteFocus(homeHref)} aria-label={`${ownerName} — Home`} className="header-brand min-w-0 rounded-sm px-2 font-oswald text-2xl font-bold tracking-tight" data-motion="brand">
          <SplitReveal text={slug} />
        </ActionButton>
        <nav aria-label="Portfolio navigation" className="header-desktop-nav hidden min-w-0 items-center xl:flex">
          {navigation.map(item => { const selected = item.key === active; return <ActionButton as="link" variant="custom" key={item.key} href={item.href} prefetch={false} onNavigate={() => requestRouteFocus(item.href)} aria-current={selected ? home ? "location" : "page" : undefined} className={`header-nav-link group relative flex items-center whitespace-nowrap rounded-sm text-base ${selected ? "font-semibold text-accent" : "text-foreground/80 hover:text-accent"}`} data-motion="navigation">
            {item.icon && <PortfolioIcon name={item.icon} size={16} className={selected ? "text-accent" : "text-foreground/70 group-hover:text-accent"} />}<span className="header-nav-label"><Magnetic><ScrambleText text={item.label} /></Magnetic></span><span aria-hidden="true" className="header-nav-underline" />
          </ActionButton>; })}
        </nav>
        <div className="header-actions flex shrink-0 items-center">
          <ActionButton as="button" variant="custom" type="button" className="header-action header-theme" aria-label={`Switch to ${resolved === "dark" ? "light" : "dark"} theme`} onClick={toggle}><PortfolioIcon name={ThemeIcon} size={20} /></ActionButton>
          <ActionButton as="button" variant="custom" type="button" className="header-action header-info" aria-label="Information and preferences" aria-haspopup="dialog" onClick={() => setOverlay({ path: pathname, kind: "info" })}><PortfolioIcon name="Info" size={23} /></ActionButton>
          <ActionButton as="button" variant="custom" type="button" className="header-action header-menu xl:hidden" aria-label="Open menu" aria-haspopup="dialog" aria-controls={drawerId} aria-expanded={open === "menu"} onClick={() => setOverlay({ path: pathname, kind: "menu" })}><PortfolioIcon name="Menu" size={28} /></ActionButton>
        </div>
      </div>
      <ScrollProgress pathname={pathname} />
    </header>
    <MobileNav id={drawerId} open={open === "menu"} navigation={navigation} active={active} home={home} onClose={closeOverlay} />
    <CaseFileDialog open={open === "info"} title="Information" size="compact" closeLabel="Close information" onClose={closeOverlay}>
      <ThemePreferences /><MotionPreferences /><AnalyticsPreferences />
    </CaseFileDialog>
  </>;
}
export default Header;
