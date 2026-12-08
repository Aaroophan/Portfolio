import { RouteLink } from "./RouteLink";
import type { Portfolio } from "@/content/types";
import { PortfolioIcon } from "../ui/Buttons";
import { ResponsiveMedia } from "../ui/ResponsiveMedia";
import { outboundAttributes, safeHref } from "@/lib/urls";

/** Server-rendered source footer: only its approved, narrow projection is needed. */
export function Footer({ footer }: { footer: Portfolio["footer"] }) {
  const author = safeHref(footer.authorHref) ? footer.authorHref : footer.homeLink.href;
  const attrs = safeHref(author) ? outboundAttributes(author) : {};
  return <footer className="relative z-10 border-t border-primary/10 bg-background/50 py-8 backdrop-blur-sm">
    <div className="footer-inner container mx-auto flex flex-col items-center justify-between gap-4 px-4 md:flex-row">
      <div className="flex min-w-0 flex-wrap items-center justify-center gap-2 font-mono">
        <a href={author} {...attrs} className="rounded-sm font-oswald text-base text-primary">{footer.brand}</a><span className="font-mono text-xs text-foreground/50">{footer.credit}</span>
        <a href={author} {...attrs} className="flex min-w-0 items-center justify-center gap-2 rounded-sm font-inkfree font-medium text-foreground"><span className="relative block h-5 w-5 shrink-0 overflow-hidden rounded-full"><ResponsiveMedia media={{ ...footer.image, alt: "" }} sizes="20px" fallbackLabel={footer.authorName} /></span><i>{footer.authorName}</i></a>
      </div>
      <div aria-hidden="true" className="h-px w-full bg-primary/30 md:w-auto md:flex-1" />
      <nav aria-label="Footer links" className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
        <RouteLink href={footer.homeLink.href} className="footer-social" aria-label={footer.homeLink.name} title={footer.homeLink.name}><PortfolioIcon name={footer.homeLink.icon} size={18} /></RouteLink>
        {footer.links.filter(link => safeHref(link.href)).map(link => <a key={link.id} href={link.href} {...outboundAttributes(link.href)} className="footer-social" aria-label={link.name} title={link.name}><PortfolioIcon name={link.icon} size={18} /></a>)}
      </nav>
    </div>
  </footer>;
}
export default Footer;
