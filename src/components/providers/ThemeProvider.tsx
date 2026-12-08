"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { isThemeMode, THEME_STORAGE_KEY, type ThemeMode, type ResolvedTheme } from "./theme-policy";

type ThemeSnapshot = `${ThemeMode}:${ResolvedTheme}`;
const listeners = new Set<() => void>();
let systemMedia: MediaQueryList | undefined;
let systemWatching = false;
function systemChange() { if (readMode() === "system") apply("system"); }
function syncSystemListener() {
  if (!systemMedia) return;
  const watch = readMode() === "system";
  if (watch === systemWatching) return;
  if (watch) systemMedia.addEventListener("change", systemChange);
  else systemMedia.removeEventListener("change", systemChange);
  systemWatching = watch;
}
function readMode(): ThemeMode {
  const value = document.documentElement.dataset.themeMode ?? document.documentElement.dataset.themeDefault;
  return isThemeMode(value) ? value : "system";
}
function resolve(mode: ThemeMode): ResolvedTheme {
  return mode === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : mode;
}
function snapshot(): ThemeSnapshot { const mode = readMode(); return `${mode}:${resolve(mode)}`; }
function apply(mode: ThemeMode) {
  const root = document.documentElement;
  root.dataset.themeMode = mode;
  root.dataset.theme = resolve(mode);
  syncSystemListener();
  listeners.forEach(listener => listener());
}
let detach: (() => void) | undefined;
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!detach) {
    systemMedia = window.matchMedia("(prefers-color-scheme: dark)");
    const storageChange = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY || event.key === null) {
        const fallback = document.documentElement.dataset.themeDefault;
        apply(isThemeMode(event.newValue) ? event.newValue : isThemeMode(fallback) ? fallback : "system");
      }
    };
    syncSystemListener();
    window.addEventListener("storage", storageChange);
    detach = () => { systemMedia?.removeEventListener("change", systemChange); systemMedia = undefined; systemWatching = false; window.removeEventListener("storage", storageChange); };
  }
  return () => { listeners.delete(listener); if (!listeners.size) { detach?.(); detach = undefined; } };
}
function setMode(mode: ThemeMode) {
  if (!isThemeMode(mode)) return;
  try { localStorage.setItem(THEME_STORAGE_KEY, mode); } catch { /* preference remains active in this document */ }
  apply(mode);
}
interface ThemeContextValue { mode: ThemeMode; resolved: ResolvedTheme; setMode: (mode: ThemeMode) => void; toggle: () => void; }
const ThemeContext = createContext<ThemeContextValue | null>(null);
export function ThemeProvider({ defaultMode, children }: { defaultMode: ThemeMode; children: ReactNode }) {
  const value = useSyncExternalStore(subscribe, snapshot, () => `${defaultMode}:${defaultMode === "dark" ? "dark" : "light"}` as ThemeSnapshot);
  const [mode, resolved] = value.split(":") as [ThemeMode, ResolvedTheme];
  useEffect(() => {
    const initialized = document.documentElement.dataset.themeMode;
    if (isThemeMode(initialized)) { apply(initialized); return; }
    let mode = defaultMode;
    try { const saved = localStorage.getItem(THEME_STORAGE_KEY); if (isThemeMode(saved)) mode = saved; } catch { /* CSS and site default remain available */ }
    apply(mode);
  }, [defaultMode]);
  const context = useMemo(() => ({ mode, resolved, setMode, toggle: () => setMode(resolve(readMode()) === "light" ? "dark" : "light") }), [mode, resolved]);
  return <ThemeContext.Provider value={context}>{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme requires ThemeProvider");
  return context;
}
