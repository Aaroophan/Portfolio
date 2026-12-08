import Link from "next/link";
import { Magnetic } from "../motion/KineticText";
import type { ComponentPropsWithRef, ReactNode } from "react";
import type { PortfolioLink } from "@/content/types";
import { resolveIcon } from "@/lib/icons";
import { outboundAttributes, safeHref } from "@/lib/urls";

export type ButtonVariant = "primary" | "outline" | "ghost" | "custom";
type ActionElement = "button" | "a" | "link" | "summary";
interface ActionPresentation {
  variant?: ButtonVariant;
  /** Custom layouts can opt in without imposing a wrapper on every control. */
  magnetic?: boolean;
  className?: string;
  children?: ReactNode;
}
export type ActionButtonProps = ActionPresentation & ComponentPropsWithRef<"button"> & { as?: "button" };
export type ActionAnchorProps = ActionPresentation & Omit<ComponentPropsWithRef<"a">, "href"> & { as: "a"; href: string };
export type ActionRouteProps = ActionPresentation & Omit<ComponentPropsWithRef<typeof Link>, "href"> & { as: "link"; href: string };
export type ActionSummaryProps = ActionPresentation & ComponentPropsWithRef<"summary"> & { as: "summary" };
export type ActionProps = ActionButtonProps | ActionAnchorProps | ActionRouteProps | ActionSummaryProps;

function prepareAction<T extends ActionPresentation & { as?: ActionElement }>(props: T) {
  const { as = "button", variant = as === "button" ? "outline" : "custom", magnetic = as === "button" && variant !== "custom", className = "", children, ...native } = props;
  return {
    native,
    presentation: {
      "data-action-button": as,
      "data-variant": variant,
      "data-action-magnetic": magnetic ? "true" : undefined,
      className: [variant !== "custom" && "ui-action", className].filter(Boolean).join(" "),
    },
    content: magnetic ? <Magnetic>{children}</Magnetic> : children,
  };
}
function isInternalHref(href: string): boolean {
  return (href.startsWith("#") || (href.startsWith("/") && !href.startsWith("//"))) && !/[\u0000-\u0020\u007f\\]/u.test(href);
}

/** The only interactive button/link/summary renderer. Preserve each element's native props and ref. */
export function ActionButton(props: ActionProps) {
  if (props.as === "a") {
    if (!isInternalHref(props.href) && !safeHref(props.href)) return null;
    const { native, presentation, content } = prepareAction(props);
    // External destinations use the same approved URL and new-tab policy everywhere.
    const outbound = isInternalHref(props.href) ? {} : outboundAttributes(props.href);
    return <a {...native} {...outbound} {...presentation}>{content}</a>;
  }
  if (props.as === "link") {
    if (!isInternalHref(props.href)) return null;
    const { native, presentation, content } = prepareAction(props);
    return <Link {...native} prefetch={native.prefetch ?? false} {...presentation}>{content}</Link>;
  }
  if (props.as === "summary") {
    const { native, presentation, content } = prepareAction(props);
    return <summary {...native} {...presentation}>{content}</summary>;
  }
  const { native, presentation, content } = prepareAction(props);
  return <button {...native} type={native.type ?? "button"} {...presentation}>{content}</button>;
}

export function IconButton({ label, className = "", children, ...props }: Omit<ActionButtonProps, "aria-label"> & { label: string }) {
  return <ActionButton {...props} aria-label={label} title={props.title ?? label} className={`ui-icon-button ${className}`}>{children}</ActionButton>;
}

export function PortfolioIcon({ name, size = 18, className }: { name?: string; size?: number; className?: string }) {
  const Icon = resolveIcon(name);
  return <Icon size={`${size / 16}rem`} className={`${className} hover:scale-125`} aria-hidden="true" focusable="false" />;
}

export interface ExternalLinkProps extends Omit<ComponentPropsWithRef<"a">, "href" | "target" | "rel" | "children"> { href?: string; variant?: ButtonVariant; children: ReactNode; magnetic?: boolean; }
export function ExternalLink({ href, variant, className = "", children, ...props }: ExternalLinkProps) {
  if (!href || !safeHref(href)) return null;
  return <ActionButton as="a" {...props} href={href} variant={variant ?? "custom"} className={`${variant ? "" : "underline-offset-4 hover:underline"} ${className}`}>{children}</ActionButton>;
}
export function SocialLink({ link, iconOnly = false, variant = "outline", className = "" }: { link: PortfolioLink; iconOnly?: boolean; variant?: ButtonVariant; className?: string }) {
  return <ExternalLink href={link.href} variant={variant} className={`${iconOnly ? "ui-icon-button" : ""} ${className}`} aria-label={link.name} title={link.name}><PortfolioIcon name={link.icon} />{!iconOnly && <span>{link.name}</span>}</ExternalLink>;
}
