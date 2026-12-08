import type { Portfolio } from "@/content/types";
import { ExternalLink, PortfolioIcon } from "../ui/Buttons";
import { TechnicalCard } from "../ui/surfaces";
import { SectionScaffold, type SectionContext } from "./SectionScaffold";
export function ContactSection({ model, context }: { model: Portfolio["contact"]; context: SectionContext }) {
  const EntryHeading = context.standalone ? "h2" : "h3";
  return <SectionScaffold section="contact" title={model.title} description={model.message} context={context}>
    <div className="grid gap-4 md:grid-cols-3"><TechnicalCard><EntryHeading className="flex items-center gap-2 font-oswald text-xl"><PortfolioIcon name="Mail" /> Email</EntryHeading><ExternalLink href={model.email.href}>{model.email.display}</ExternalLink></TechnicalCard><TechnicalCard><EntryHeading className="flex items-center gap-2 font-oswald text-xl"><PortfolioIcon name="Phone" /> {model.phone.href.startsWith("tel:") ? "Phone" : "WhatsApp"}</EntryHeading><ExternalLink href={model.phone.href}>{model.phone.display}</ExternalLink></TechnicalCard><TechnicalCard><EntryHeading className="flex items-center gap-2 font-oswald text-xl"><PortfolioIcon name="MapPin" /> Location</EntryHeading>{model.mapHref ? <ExternalLink href={model.mapHref}>{model.location}</ExternalLink> : <p>{model.location}</p>}</TechnicalCard></div>
  </SectionScaffold>;
}
