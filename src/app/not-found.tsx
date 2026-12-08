import { ActionButton } from "@/components/ui/Buttons";

import { getPortfolio } from "@/content/load";
import { sectionHref } from "@/lib/routes";
import { TechnicalCard, TechnicalLabel } from "@/components/ui/surfaces";
import { GridBackground } from "@/components/ui/GridBackground";
export default function NotFound() {
  const { owner, hero, site } = getPortfolio();
  return <main id="main-content" tabIndex={-1} className="relative isolate flex min-h-svh items-center justify-center px-6 pt-[var(--header-height)] pb-16">
    <GridBackground sectionId="404" ownerName={hero.name} labels={site.labels} />
    <TechnicalCard className="relative z-10 mx-auto w-full max-w-2xl space-y-5 text-center" corners={{ padding: 2, width: 8, height: 8 }}>
      <TechnicalLabel>404</TechnicalLabel><h1 className="font-oswald text-4xl font-bold sm:text-6xl">Page not found</h1><p className="font-comic text-muted">This portfolio does not contain the requested page.</p><ActionButton as="link" magnetic={false} href={sectionHref(owner.slug, "home")} prefetch={false} variant="primary">Return to portfolio</ActionButton>
    </TechnicalCard>
  </main>;
}
