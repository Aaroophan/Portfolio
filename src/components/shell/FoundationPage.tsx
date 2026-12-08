import type { Portfolio, SectionKey } from "@/content/types";
import { SECTION_ROUTES, sectionHref } from "@/lib/routes";

/** Development-only skeleton. Issue 4 replaces it with the GildedIn shell. */
export function FoundationPage({ portfolio, section }: Readonly<{
  portfolio: Portfolio;
  section: SectionKey;
}>) {
  const { owner, hero, sectionTitles } = portfolio;
  const home = section === "home";
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-5 py-10 sm:px-8 sm:py-16">
      <header className="mb-12 border-b border-primary/20 pb-5">
        <a href={sectionHref(owner.slug, "home")} className="font-bold tracking-tight text-primary">
          {owner.name}
        </a>
        <nav aria-label="Portfolio sections" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {SECTION_ROUTES.map((route) => (
            <a key={route.key} href={sectionHref(owner.slug, route.key)}
              aria-current={route.key === section ? "page" : undefined}
              className="rounded-sm py-1 underline-offset-4 hover:underline aria-[current=page]:font-semibold aria-[current=page]:underline">
              {route.label}
            </a>
          ))}
        </nav>
      </header>
      <main id="main-content" className="flex-1">
        <p className="font-mono text-xs tracking-widest text-primary uppercase">Issue 1 / Development foundation</p>
        <h1 className="mt-4 text-4xl font-bold sm:text-6xl">{sectionTitles[section]}</h1>
        {home && <p className="mt-5 max-w-3xl text-lg leading-relaxed">{hero.tagline}</p>}
        <p className="mt-8 max-w-2xl border-l-2 border-primary pl-4 text-sm leading-relaxed">
          Static route scaffold. The original GildedIn interface and complete section content are implemented in subsequent issues. This development snapshot is not intended for public indexing or production publication.
        </p>
      </main>
      <footer className="mt-12 border-t border-primary/20 pt-5 text-sm">{hero.name}</footer>
    </div>
  );
}
