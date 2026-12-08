import { ActionButton } from "@/components/ui/Buttons";
import type { Portfolio, SectionKey } from "@/content/types";
import { sectionHref } from "@/lib/routes";
import { SectionHeading, TechnicalCard, TechnicalLabel } from "../ui/surfaces";
import { GridBackground } from "../ui/GridBackground";
import { ThemeToggle } from "../ui/ThemeToggle";
import { MotionPauseToggle } from "../motion/MotionPauseToggle";
import { DesignSystemPreview } from "./DesignSystemPreview";

/** Development-only skeleton. Issue 4 replaces it with the GildedIn shell. */
export function FoundationPage({ portfolio, section }: Readonly<{ portfolio: Portfolio; section: SectionKey }>) {
  const { owner, hero, sectionTitles, navigation, footer, site } = portfolio;
  const home = section === "home";
  return (
    <div className="relative isolate min-h-svh">
      <GridBackground sectionId={section} ownerName={owner.name} labels={{ renderMode: site.labels.renderMode, sectionId: site.labels.sectionId, targetId: site.labels.targetId }} />
      <div className="relative z-[2] mx-auto flex min-h-svh w-full max-w-5xl flex-col px-5 py-10 sm:px-8 sm:py-16">
        <header className="mb-12 border-b border-primary/20 pb-5">
          <div className="flex items-center justify-between gap-3"><ActionButton as="a" variant="custom" href={sectionHref(owner.slug, "home")} className="font-oswald text-xl font-bold tracking-tight text-accent">{owner.name}</ActionButton><div className="flex shrink-0 items-center gap-2"><MotionPauseToggle /><ThemeToggle /></div></div>
          <nav aria-label="Portfolio sections" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">{navigation.map(route => <ActionButton as="a" variant="custom" key={route.key} href={route.href} aria-current={route.key === section ? "page" : undefined} className="rounded-sm py-1 underline-offset-4 hover:underline aria-[current=page]:font-semibold aria-[current=page]:underline">{route.label}</ActionButton>)}</nav>
        </header>
        <main id="main-content" className="flex-1 min-w-0">
          <TechnicalLabel>Issue 3 / Design system foundation</TechnicalLabel>
          <SectionHeading title={sectionTitles[section]} level={1} headingAlign="left" description={home ? hero.tagline : undefined} className="mt-5 mb-8" />
          <TechnicalCard surface="solid" corners={{ padding: 1, width: 5, height: 5 }}><p className="max-w-2xl text-sm leading-relaxed text-muted">Static route scaffold. The final GildedIn shell and section content are implemented in subsequent issues. This development snapshot is not intended for public indexing or production publication.</p></TechnicalCard>
          {home && <DesignSystemPreview portfolio={portfolio} />}
        </main>
        <footer className="mt-12 border-t border-primary/20 pt-5 text-sm">{footer.authorName}</footer>
      </div>
    </div>
  );
}
