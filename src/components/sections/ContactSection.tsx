import type { IconName } from "@/lib/display-tokens";
import type { ContactLink, Portfolio } from "@/content/types";

import { ExternalLink, PortfolioIcon } from "../ui/Buttons";
import { CopyAction } from "../ui/CopyAction";
import { GridBackground } from "../ui/GridBackground";
import { SectionFrame } from "../ui/surfaces";
import { ContactGlobeSlot } from "../scenes/ContactGlobeSlot";
import { ContactForm } from "./communication/ContactForm";
import { CommunicationReveal } from "./communication/CommunicationReveal";
import { CommunicationHeading } from "./communication/CommunicationHeading";
import type { SectionContext } from "./SectionScaffold";

function Channel({ icon: Icon, label, value, link, copy }: { icon: IconName; label: string; value: string; link?: ContactLink; copy?: string }) {
  const info = <><span className="contact-channel-icon flex size-12 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-background text-accent"><PortfolioIcon name={Icon} size={24} /></span><span className="min-w-0 flex-1"><span className="mb-1 block font-mono text-xs uppercase tracking-wider text-accent">{label}</span><span className="block break-words font-comic text-lg font-bold tracking-wide [overflow-wrap:anywhere]">{value}</span></span></>;
  return <li data-communication-reveal="channel" data-motion="contact-channel" className="contact-channel group relative flex min-w-0 flex-wrap items-center gap-3 rounded-xl border border-primary/10 bg-primary/5 p-4 sm:p-6">
    {link ? <ExternalLink href={link.href} className="flex min-w-0 flex-1 items-center gap-4 no-underline hover:no-underline" aria-label={`${label}: ${link.display}`}>{info}</ExternalLink> : <div className="flex min-w-0 flex-1 items-center gap-4">{info}</div>}
    {copy && <CopyAction value={copy} label={`Copy ${label.toLowerCase()}`} />}
  </li>;
}
export function ContactSection({ model, context, decorativeScenes }: { model: Portfolio["contact"]; context: SectionContext; decorativeScenes: boolean }) {
  const Heading = context.standalone ? "h2" : "h3";
  const whatsapp = !!model.phone?.href.startsWith("https://wa.me/");
  return <SectionFrame id="Contact" standalone={context.standalone} className="font-comic" decoration={<><GridBackground sectionId="Contact" ownerName={context.ownerName} labels={context.labels} /><ContactGlobeSlot enabled={decorativeScenes} /></>}>
    <CommunicationReveal>
    <CommunicationHeading title={model.title} standalone={context.standalone} description={model.message} contact />
    <div className={`mx-auto grid max-w-7xl min-w-0 items-start gap-12 ${model.email ? "lg:grid-cols-2" : "max-w-3xl"}`}>
      <div className="min-w-0 space-y-8">
        <Heading className="flex items-center gap-2 font-comic text-2xl font-bold tracking-wide"><span aria-hidden="true" className="h-6 w-1 rounded-full bg-primary" />Contact Information</Heading>
        <ul className="flex flex-col gap-6">
          {model.email && <Channel icon="Mail" label="Email" value={model.email.display} link={model.email} copy={model.email.display} />}
          {model.phone && <Channel icon="Phone" label={whatsapp ? "WhatsApp" : "Phone"} value={whatsapp ? `Start a Chat at ${model.phone.display}` : model.phone.display} link={model.phone} copy={model.phone.display} />}
          {model.location && <Channel icon="MapPin" label="Location" value={model.location} link={model.mapHref ? { href: model.mapHref, display: model.location } : undefined} />}
        </ul>
        {!model.email && !model.phone && !model.location && <p className="text-muted">{context.labels.archiveEmpty}</p>}
      </div>
      {model.email && <ContactForm destination={model.email.href} composeLabel={model.composeLabel} standalone={context.standalone} />}
    </div>
    </CommunicationReveal>
  </SectionFrame>;
}
