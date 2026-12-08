import { Magnetic } from "../motion/KineticText";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import type { PortfolioLink } from "@/content/types";
import { resolveIcon } from "@/lib/icons";
import { outboundAttributes, safeHref } from "@/lib/urls";
export type ButtonVariant = "primary" | "outline" | "ghost";
export interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: ButtonVariant; }
export function ActionButton({ type = "button", variant = "outline", className = "", children, ...props }: ActionButtonProps) { return <button {...props} type={type} data-variant={variant} className={`ui-action ${className}`}><Magnetic>{children}</Magnetic></button>; }
export function IconButton({ label, className = "", children, ...props }: Omit<ActionButtonProps, "aria-label"> & { label: string }) { return <ActionButton {...props} aria-label={label} title={props.title ?? label} className={`ui-icon-button ${className}`}>{children}</ActionButton>; }
export function PortfolioIcon({ name, size = 18, className }: { name?: string; size?: number; className?: string }) { const Icon = resolveIcon(name); return <Icon size={size} className={className} aria-hidden="true" focusable="false" />; }
export interface ExternalLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "target" | "rel"> { href?: string; variant?: ButtonVariant; children: ReactNode; }
export function ExternalLink({ href, variant, className = "", children, ...props }: ExternalLinkProps) {
  if (!href || !safeHref(href)) return null;
  return <a {...props} href={href} {...outboundAttributes(href)} data-variant={variant} className={`${variant ? "ui-action" : "underline-offset-4 hover:underline"} ${className}`}>{children}</a>;
}
export function SocialLink({ link, iconOnly = false, variant = "outline", className = "" }: { link: PortfolioLink; iconOnly?: boolean; variant?: ButtonVariant; className?: string }) { return <ExternalLink href={link.href} variant={variant} className={`${iconOnly ? "ui-icon-button" : ""} ${className}`} aria-label={link.name} title={link.name}><PortfolioIcon name={link.icon} />{!iconOnly && <span>{link.name}</span>}</ExternalLink>; }
