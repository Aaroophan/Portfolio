import { ActionButton } from "@/components/ui/Buttons";
import type { ReactNode } from "react";
import type { Portfolio } from "@/content/types";
import { Header } from "./Header";
import { Footer } from "./Footer";
export function PortfolioShell({ owner, navigation, footer, info, children }: Pick<Portfolio, "owner" | "navigation" | "footer"> & { info: string; children: ReactNode }) {
  return <div className="portfolio-shell flex min-h-svh min-w-0 flex-col">
    <Header slug={owner.slug} ownerName={footer.authorName} navigation={navigation} info={info} />
    <noscript><nav aria-label="Portfolio navigation (no JavaScript)" className="mx-auto flex flex-wrap justify-center gap-x-4 gap-y-2 px-4 pb-4 pt-[var(--header-height)] xl:hidden">{navigation.map(item => <ActionButton as="a" variant="custom" key={item.key} href={item.href} className="underline">{item.label}</ActionButton>)}</nav></noscript>
    <div className="min-w-0 flex-1">{children}</div>
    <Footer footer={footer} />
  </div>;
}
