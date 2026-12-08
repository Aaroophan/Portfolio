"use client";
import Link from "next/link";
import type { ComponentProps } from "react";
import { requestRouteFocus } from "./route-focus";
/** Keep real native hrefs, but focus the destination heading on deliberate client navigation. */
export function RouteLink({ href, onNavigate, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return <Link {...props} href={href} prefetch={false} onNavigate={event => { onNavigate?.(event); requestRouteFocus(href); }} />;
}
