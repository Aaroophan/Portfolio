import type { Portfolio } from "@/content/types";
import { GridBackground } from "../ui/GridBackground";
import { SectionFrame } from "../ui/surfaces";
import type { SectionContext } from "./SectionScaffold";
import { CommunicationReveal } from "./communication/CommunicationReveal";
import { CommunicationHeading } from "./communication/CommunicationHeading";
import { BlogArchive } from "./communication/BlogArchive";

export function BlogSection({ model, context }: { model: Portfolio["blog"]; context: SectionContext }) {
  return <SectionFrame id="Blog" standalone={context.standalone} className="font-comic" decoration={<GridBackground sectionId="Blog" ownerName={context.ownerName} labels={context.labels} />}>
    <CommunicationReveal><CommunicationHeading title={model.title} standalone={context.standalone} description={model.description} guidance={model.guidance} /></CommunicationReveal>
    <BlogArchive model={{ rss: model.rss, liveRefresh: model.liveRefresh, profileHref: model.profileHref, articles: model.articles, emptyMessage: model.emptyMessage }} standalone={context.standalone} />
  </SectionFrame>;
}
