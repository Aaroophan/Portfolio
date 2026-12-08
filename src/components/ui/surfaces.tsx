import { SplitReveal } from "../motion/KineticText";
import type { HTMLAttributes, ReactNode } from "react";
import { TechnicalCorners, type TechnicalCornersProps } from "./TechnicalCorners";
export function SectionFrame({ id, children, decoration, className = "", layout = "standard", standalone = false }: { id: string; children: ReactNode; decoration?: ReactNode; className?: string; layout?: "standard" | "archive"; standalone?: boolean }) {
  return <section id={id} tabIndex={-1} data-section-anchor className={`relative isolate min-h-svh ${layout === "archive" ? "px-3 py-16 lg:px-5 lg:py-24" : "px-4 py-20"} ${standalone ? "pt-[calc(var(--header-height)+2rem)]" : ""} ${className}`}>
    {decoration}<div className={`relative z-[2] mx-auto min-w-0 ${layout === "archive" ? "max-w-[90rem]" : "container px-4 sm:px-6 lg:px-8"}`}>{children}</div>
  </section>;
}
export function SectionHeading({ title, description, level = 2, headingAlign = "center", children, id, className = "" }: { title: string; description?: string; level?: 1 | 2 | 3; headingAlign?: "center" | "left"; children?: ReactNode; id?: string; className?: string }) {
  const Heading = `h${level}` as const;
  return <div className={`mb-12 sm:mb-16 ${headingAlign === "center" ? "text-center" : "text-left"} ${className}`}>
    <Heading id={id} className="font-oswald text-4xl font-bold tracking-[.04em] sm:text-6xl" data-motion="section-heading"><SplitReveal text={title} /></Heading>
    <div aria-hidden="true" className={`mt-4 h-px w-24 max-w-full bg-gradient-to-r from-transparent via-primary to-transparent ${headingAlign === "center" ? "mx-auto" : ""}`} />
    {description && <p className={`mt-4 max-w-3xl font-mono text-sm leading-relaxed text-muted ${headingAlign === "center" ? "mx-auto" : ""}`}>{description}</p>}{children}
  </div>;
}
type CardProps = HTMLAttributes<HTMLDivElement> & { surface?: "glass" | "solid"; corners?: TechnicalCornersProps | false; };
export function TechnicalCard({ surface = "glass", corners = { padding: 2, width: 6, height: 6 }, className = "", children, ...props }: CardProps) {
  return <div {...props} className={`technical-surface ${surface === "glass" ? "glass-panel" : ""} p-4 sm:p-6 ${className}`}>
    {corners !== false && <TechnicalCorners {...corners} />}{children}
  </div>;
}
export function DossierPanel({ className = "", corners = { padding: 2, width: 8, height: 8 }, ...props }: CardProps) { return <TechnicalCard {...props} corners={corners} className={`rounded-[1.75rem] p-5 sm:p-8 ${className}`} />; }
export function GlassPanel({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) { return <div {...props} className={`technical-surface glass-panel ${className}`} />; }
export function TechnicalLabel({ className = "", children, ...props }: HTMLAttributes<HTMLSpanElement>) { return <span {...props} className={`font-mono text-xs font-semibold tracking-[.12em] text-accent uppercase ${className}`}>{children}</span>; }
export function Badge({ className = "", children, ...props }: HTMLAttributes<HTMLSpanElement>) { return <span {...props} className={`inline-flex max-w-full items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-xs text-foreground ${className}`}>{children}</span>; }
export function MediaFrame({ children, className = "", aspect = "card" }: { children: ReactNode; className?: string; aspect?: "card" | "square" | "wide" | "natural" }) { return <div className={`relative isolate min-w-0 overflow-hidden rounded-xl ${aspect === "card" ? "aspect-[4/3]" : aspect === "square" ? "aspect-square" : aspect === "wide" ? "aspect-video" : ""} ${className}`}>{children}</div>; }
