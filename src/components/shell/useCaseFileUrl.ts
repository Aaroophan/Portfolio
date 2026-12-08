"use client";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { caseFileKey, resolveCaseFile, type CaseFileIdentity } from "@/lib/case-files";
import { directoryPath } from "@/lib/routes";
const CHANGE = "portfolio:case-file-change";
const STATE_KEY = "portfolioCaseFile";
type Marker = { previous: string; path: string };
function currentUrl() { return `${location.pathname}${location.search}${location.hash}`; }
function withoutAction(url: URL) { const copy = new URL(url); copy.searchParams.delete("action"); return `${copy.pathname}${copy.search}${copy.hash}`; }
function relative(url: URL) { return `${url.pathname}${url.search}${url.hash}`; }
function subscribe(fn: () => void) { window.addEventListener("popstate", fn); window.addEventListener("hashchange", fn); window.addEventListener(CHANGE, fn); return () => { window.removeEventListener("popstate", fn); window.removeEventListener("hashchange", fn); window.removeEventListener(CHANGE, fn); }; }
function notify() { window.dispatchEvent(new Event(CHANGE)); }
function readMarker(): Marker | undefined { const value = history.state?.[STATE_KEY] as Partial<Marker> | undefined; return value && typeof value.previous === "string" && typeof value.path === "string" ? { previous: value.previous, path: value.path } : undefined; }
export function useCaseFileUrl<T extends CaseFileIdentity>(files: readonly T[]) {
  const pathname = usePathname();
  const snapshot = useSyncExternalStore(subscribe, currentUrl, () => "");
  const url = snapshot ? new URL(snapshot, "https://portfolio.invalid") : undefined;
  const actions = url?.searchParams.getAll("action") ?? [];
  const selected = url && pathname && directoryPath(url.pathname) === directoryPath(pathname) && actions.length === 1 ? resolveCaseFile(files, actions[0]) : undefined;
  const closing = useRef(false);
  useEffect(() => { const reset = () => { closing.current = false; }; window.addEventListener("popstate", reset); return () => { window.removeEventListener("popstate", reset); reset(); }; }, [pathname]);
  const write = useCallback((key: string, replace: boolean) => {
    if (!files.some(file => caseFileKey(file) === key) || closing.current) return;
    const next = new URL(location.href);
    if (!pathname || directoryPath(next.pathname) !== directoryPath(pathname)) return;
    const current = next.searchParams.getAll("action");
    if (current.length === 1 && current[0] === key) return;
    const active = current.length === 1 ? resolveCaseFile(files, current[0]) : undefined;
    const prior = relative(next), existing = readMarker();
    next.searchParams.set("action", key);
    if (replace || active) {
      // Pass fresh application state: Next's native history integration preserves its own internal tree.
      history.replaceState(existing ? { [STATE_KEY]: existing } : null, "", relative(next));
    } else {
      history.pushState({ [STATE_KEY]: { previous: prior, path: next.pathname } satisfies Marker }, "", relative(next));
    }
    notify();
  }, [files, pathname]);
  const close = useCallback(() => {
    if (closing.current) return;
    const next = new URL(location.href);
    if (!pathname || directoryPath(next.pathname) !== directoryPath(pathname) || !next.searchParams.has("action")) return;
    const marker = readMarker();
    const target = withoutAction(next);
    // Back only to the exact action-free URL from our own push, so later hash/parameter changes are not lost.
    if (marker?.path === next.pathname && marker.previous === target) { closing.current = true; history.back(); }
    else { history.replaceState(null, "", target); notify(); }
  }, [pathname]);
  const open = useCallback((key: string) => write(key, false), [write]);
  const replace = useCallback((key: string) => write(key, true), [write]);
  return { selected, open, replace, close };
}
