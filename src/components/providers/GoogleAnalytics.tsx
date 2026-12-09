"use client";

import { createContext, useContext, useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ActionButton } from "@/components/ui/Buttons";
import { sectionFromPath, directoryPath } from "@/lib/routes";

type Choice = "unknown" | "granted" | "denied";
const KEY = "portfolio:analytics-consent-v1";
let memoryChoice: Choice | undefined;
const listeners = new Set<() => void>();
function readChoice(): Choice {
  if (memoryChoice) return memoryChoice;
  try { const value = localStorage.getItem(KEY); return value === "granted" || value === "denied" ? value : "unknown"; } catch { return "unknown"; }
}
function subscribeChoice(listener: () => void) {
  listeners.add(listener);
  const storage = (event: StorageEvent) => { if (event.key === KEY || event.key === null) { memoryChoice = undefined; listener(); } };
  window.addEventListener("storage", storage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", storage); };
}
function saveChoice(choice: "granted" | "denied") {
  memoryChoice = choice;
  try { localStorage.setItem(KEY, choice); } catch { /* session-only choice when storage is blocked */ }
  for (const listener of listeners) listener();
}
const noopSubscribe = () => () => {};
const AnalyticsContext = createContext<{ enabled: boolean; choice: Choice }>({ enabled: false, choice: "unknown" });
type TagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void; [key: `ga-disable-${string}`]: boolean | undefined };
const advertisingDenied = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
function safeReferrer(origin: string, slug: string) {
  try { const u = new URL(document.referrer); return u.protocol === "https:" || u.protocol === "http:" ? u.origin === origin && sectionFromPath(slug, u.pathname) ? u.origin + directoryPath(u.pathname) : u.origin + "/" : ""; } catch { return ""; }
}
function sendConsent(id: string, choice: "granted" | "denied") {
  const w = window as TagWindow;
  w[`ga-disable-${id}`] = choice === "denied";
  w.gtag?.("consent", "update", { ...advertisingDenied, analytics_storage: choice });
}
function initializeTag(id: string, origin: string, slug: string, pathname: string) {
  const w = window as TagWindow;
  if (document.getElementById("portfolio-google-tag")) { if (w[`ga-disable-${id}`]) sendConsent(id, "granted"); return; }
  w[`ga-disable-${id}`] = false;
  w.dataLayer ??= [];
  // Use Google's command queue; never interpolate an executable inline script.
  // eslint-disable-next-line prefer-rest-params
  w.gtag ??= function () { w.dataLayer!.push(arguments); };
  w.gtag("consent", "default", { ...advertisingDenied, analytics_storage: "granted" });
  w.gtag("js", new Date());
  w.gtag("config", id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: origin + pathname, page_referrer: safeReferrer(origin, slug) });
  const script = document.createElement("script");
  script.id = "portfolio-google-tag";
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

/** One optional, consent-gated tag for the entire static application. */
export function GoogleAnalytics({ gaId, origin, slug, children }: { gaId?: string; origin: string; slug: string; children: ReactNode }) {
  const pathname = usePathname();
  const isCanonicalHost = useSyncExternalStore(noopSubscribe, () => window.location.origin === origin, () => false);
  const enabled = !!gaId && isCanonicalHost;
  const choice = useSyncExternalStore(subscribeChoice, readChoice, (): Choice => "unknown");
  const previous = useRef<string | null>(null);
  useEffect(() => {
    if (!enabled || !gaId) return;
    if (choice !== "granted") {
      // Do not load the tag or send cookieless measurement pings before opt-in.
      if (document.getElementById("portfolio-google-tag")) sendConsent(gaId, "denied");
      previous.current = null;
      return;
    }
    if (!pathname || !sectionFromPath(slug, pathname)) return;
    const path = directoryPath(pathname);
    if (previous.current === path) return;
    const referrer = previous.current ? origin + previous.current : safeReferrer(origin, slug);
    initializeTag(gaId, origin, slug, path);
    (window as TagWindow).gtag?.("event", "page_view", { send_to: gaId, page_location: origin + path, page_referrer: referrer, page_title: document.title });
    previous.current = path;
  }, [enabled, gaId, choice, origin, slug, pathname]);
  return <AnalyticsContext.Provider value={{ enabled, choice }}>
    {children}
    {enabled && choice === "unknown" && <aside aria-label="Analytics privacy preference" className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-lg rounded-xl border border-accent/30 bg-background p-4 text-foreground shadow-xl sm:inset-x-auto sm:right-4" role="region">
      <p className="font-oswald text-lg font-semibold">Analytics preference</p>
      <p className="mt-1 text-sm text-muted">Optional Google Analytics helps understand how visitors use this portfolio. No analytics tag is loaded until you allow it. You can change your choice in Information.</p>
      <div className="mt-3 flex flex-wrap gap-2"><ActionButton variant="outline" onClick={() => saveChoice("denied")}>Decline analytics</ActionButton><ActionButton variant="outline" onClick={() => saveChoice("granted")}>Allow analytics</ActionButton></div>
    </aside>}
  </AnalyticsContext.Provider>;
}

export function AnalyticsPreferences() {
  const { enabled, choice } = useContext(AnalyticsContext);
  if (!enabled) return null;
  return <div className="space-y-2 border-t border-accent/20 pt-3">
    <h3 className="font-oswald text-lg font-semibold">Privacy / Analytics</h3>
    <p className="text-sm text-muted" role="status">{choice === "granted" ? "Analytics allowed" : "Analytics disabled"}. Google Analytics is optional.</p>
    <div className="flex flex-wrap gap-2"><ActionButton variant="outline" aria-pressed={choice === "denied"} onClick={() => saveChoice("denied")}>Decline analytics</ActionButton><ActionButton variant="outline" aria-pressed={choice === "granted"} onClick={() => saveChoice("granted")}>Allow analytics</ActionButton></div>
  </div>;
}
