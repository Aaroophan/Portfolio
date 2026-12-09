"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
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
const AnalyticsContext = createContext<{ enabled: boolean; hasChoice: boolean; preferencesVisible: boolean; togglePreferences: () => void }>({ enabled: false, hasChoice: false, preferencesVisible: false, togglePreferences: () => {} });
type TagWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
const advertisingDenied = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
function safeReferrer(origin: string, slug: string) {
  try { const u = new URL(document.referrer); return u.protocol === "https:" || u.protocol === "http:" ? u.origin === origin && sectionFromPath(slug, u.pathname) ? u.origin + directoryPath(u.pathname) : u.origin + "/" : ""; } catch { return ""; }
}
function sendConsent(id: string, choice: "granted" | "denied") {
  const w: TagWindow = window;
  Reflect.set(w, `ga-disable-${id}`, choice === "denied");
  w.gtag?.("consent", "update", { ...advertisingDenied, analytics_storage: choice });
}
function initializeTag(id: string, origin: string, slug: string, pathname: string) {
  const w: TagWindow = window;
  if (document.getElementById("portfolio-google-tag")) { if (Reflect.get(w, `ga-disable-${id}`) === true) sendConsent(id, "granted"); return; }
  Reflect.set(w, `ga-disable-${id}`, false);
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
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const preferencesVisible = enabled && (choice === "unknown" || preferencesOpen);
  const previous = useRef<string | null>(null);
  function closePreferences() {
    setPreferencesOpen(false);
    if (preferencesOpen) document.getElementById("analytics-settings-trigger")?.focus();
  }
  function choose(value: "granted" | "denied") { saveChoice(value); closePreferences(); }
  useEffect(() => {
    if (preferencesOpen && preferencesVisible) document.getElementById("analytics-preferences")?.focus();
  }, [preferencesOpen, preferencesVisible]);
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
    const w: TagWindow = window;
    w.gtag?.("event", "page_view", { send_to: gaId, page_location: origin + path, page_referrer: referrer, page_title: document.title });
    previous.current = path;
  }, [enabled, gaId, choice, origin, slug, pathname]);
  return <AnalyticsContext.Provider value={{ enabled, hasChoice: choice !== "unknown", preferencesVisible, togglePreferences: () => setPreferencesOpen(open => !open) }}>
    {children}
    {preferencesVisible && <aside id="analytics-preferences" tabIndex={-1} aria-label="Analytics privacy preference" className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-lg rounded-xl border border-accent/30 bg-background p-4 text-foreground shadow-xl sm:inset-x-auto sm:right-4" role="region">
      <p className="font-oswald text-lg font-semibold">Analytics preference</p>
      <p className="mt-1 text-sm text-muted">Optional Google Analytics helps understand how visitors use this portfolio. No analytics tag is loaded until you allow it. You can change your choice using Analytics settings in the footer.</p>
      {choice !== "unknown" && <p className="mt-1 text-xs text-muted" role="status">{choice === "granted" ? "Currently allowed" : "Currently disabled"}.</p>}
      <div className="mt-3 flex flex-wrap gap-2"><ActionButton variant="outline" aria-pressed={choice === "denied"} onClick={() => choose("denied")}>Decline analytics</ActionButton><ActionButton variant="outline" aria-pressed={choice === "granted"} onClick={() => choose("granted")}>Allow analytics</ActionButton>{choice !== "unknown" && <ActionButton variant="ghost" onClick={closePreferences}>Close</ActionButton>}</div>
    </aside>}
  </AnalyticsContext.Provider>;
}

/** A small footer action replaces the unwanted Info dialog preferences section. */
export function AnalyticsSettingsLink() {
  const { enabled, hasChoice, preferencesVisible, togglePreferences } = useContext(AnalyticsContext);
  if (!enabled || !hasChoice) return null;
  return <ActionButton id="analytics-settings-trigger" variant="custom" aria-controls={preferencesVisible ? "analytics-preferences" : undefined} aria-expanded={preferencesVisible} onClick={togglePreferences} className="rounded-sm px-2 py-1 text-xs text-muted underline-offset-4 hover:text-accent hover:underline">Analytics settings</ActionButton>;
}
