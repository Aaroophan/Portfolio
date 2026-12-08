"use client";
import { ActionButton, type ActionRouteProps } from "@/components/ui/Buttons";
import { requestRouteFocus } from "./route-focus";
/** Keep real native hrefs, but focus the destination heading on deliberate client navigation. */
export function RouteLink({ href, onNavigate, ...props }: Omit<ActionRouteProps, "as">) {
  return <ActionButton as="link" variant="custom" {...props} href={href} prefetch={false} onNavigate={event => { onNavigate?.(event); requestRouteFocus(href); }} />;
}
