"use client";
import { directoryPath } from "@/lib/routes";
let pending: { path: string; expires: number } | undefined;
export function focusRouteHeading() {
  const main = document.getElementById("main-content");
  const heading = main?.querySelector<HTMLElement>("h1");
  const target = heading ?? main;
  if (target) { if (!target.hasAttribute("tabindex")) target.tabIndex = -1; target.focus({ preventScroll: true }); }
}
export function requestRouteFocus(href: string) {
  const path = directoryPath(new URL(href, window.location.href).pathname);
  if (path === directoryPath(window.location.pathname)) {
    requestAnimationFrame(focusRouteHeading);
    return;
  }
  pending = { path, expires: performance.now() + 10000 };
}
export function consumeRouteFocus(pathname: string) {
  if (!pending) return false;
  if (pending.expires < performance.now()) { pending = undefined; return false; }
  if (pending.path !== directoryPath(pathname)) return false;
  pending = undefined;
  return true;
}
export function cancelRouteFocus() { pending = undefined; }
