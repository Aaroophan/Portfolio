import { SplitReveal } from "../../motion/KineticText";
export function CommunicationHeading({ title, standalone, description, guidance, contact = false }: { title: string; standalone: boolean; description?: string; guidance?: string; contact?: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  return <div className="relative mb-16 text-center">
    <div className={contact ? "mx-auto w-fit max-w-full" : "inline-block max-w-full"}>
      <Heading data-motion="section-heading" className="mb-2 break-words font-oswald text-4xl font-bold tracking-wide sm:text-6xl"><SplitReveal text={title} /></Heading>
      <div aria-hidden="true" data-communication-reveal="scan" className="communication-underline relative mx-auto h-2 w-full max-w-lg overflow-hidden rounded-full bg-gradient-to-r from-transparent via-primary to-transparent"><span className="communication-scan pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-primary/50 blur-[2px]" /></div>
    </div>
    {description && <p className={contact ? "mx-auto my-5 max-w-3xl font-inkfree font-bold tracking-[.1em] text-foreground/80 md:text-lg" : "mx-auto mt-5 max-w-3xl font-mono text-sm leading-relaxed text-muted"}>{description}</p>}
    {guidance && <p className="mx-auto mt-2 max-w-3xl font-mono text-xs leading-relaxed text-muted">{guidance}</p>}
  </div>;
}
