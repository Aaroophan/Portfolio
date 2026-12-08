import type { BlogArticle, Portfolio } from "@/content/types";
import { BookOpen, Rss, ArrowUpRight } from "lucide-react";
import { ExternalLink } from "../ui/Buttons";
import { Disclosure } from "../ui/Disclosure";
import { GridBackground } from "../ui/GridBackground";
import { ResponsiveMedia } from "../ui/ResponsiveMedia";
import { SectionFrame, TechnicalCard } from "../ui/surfaces";
import { TechnicalCorners } from "../ui/TechnicalCorners";
import type { SectionContext } from "./SectionScaffold";
import { CommunicationReveal } from "./communication/CommunicationReveal";
import { CommunicationHeading } from "./communication/CommunicationHeading";

const articleDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
function ArticleCard({ article, standalone }: { article: BlogArticle; standalone: boolean }) {
  const Heading = standalone ? "h2" : "h3";
  return <li className="min-w-0 h-full" data-article-id={article.id} data-communication-reveal="card">
    <ExternalLink href={article.href} aria-label={`Read ${article.title} (opens in a new tab)`} data-motion="blog-card" className="blog-card group relative flex h-full min-w-0 flex-col rounded-xl border border-foreground/5 bg-primary/5 shadow-lg no-underline hover:no-underline">
      <TechnicalCorners padding={2} width={8} height={8} />
      <div className="relative h-60 overflow-hidden rounded-t-xl border-b border-foreground/10" data-motion="blog-image">
        <div className="blog-card-image h-full w-full overflow-hidden rounded-xl"><ResponsiveMedia media={article.image} sizes="(min-width: 1024px) 30vw, (min-width: 768px) 44vw, 90vw" fallbackLabel={article.title} /></div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-primary/10 opacity-0 transition-opacity group-hover:opacity-100" />
        <div aria-hidden="true" className="discovery-scanlines pointer-events-none absolute inset-0" />
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col p-6">
        <Heading className="mb-3 min-h-[5.25rem] break-words font-comic text-xl font-bold leading-7 group-hover:text-accent">{article.title}</Heading>
        {article.description && <p className="mb-4 line-clamp-3 flex-1 text-justify text-sm leading-relaxed text-muted">{article.description}</p>}
        {!!article.categories.length && <ul aria-label="Article categories" className="mb-4 flex flex-wrap gap-1.5">{article.categories.map((category, index) => <li key={`${category}-${index}`} className="rounded border border-primary/20 px-2 py-1 font-mono text-[10px] text-muted">{category}</li>)}</ul>}
        <div className="mt-auto flex flex-wrap items-center gap-2 font-mono text-[10px]">
          <span className="text-accent uppercase">ACCESS_Blog</span><span aria-hidden="true" className="h-px min-w-3 flex-1 bg-primary/30" />
          <time className="rounded border border-primary/20 bg-primary/10 px-2 py-1" dateTime={article.publishedAt}>{articleDate.format(new Date(article.publishedAt))}</time><ArrowUpRight size={12} aria-hidden="true" className="text-accent" />
        </div>
      </div>
    </ExternalLink>
  </li>;
}
function ArticleGrid({ articles, standalone }: { articles: readonly BlogArticle[]; standalone: boolean }) {
  return <ul className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">{articles.map(article => <ArticleCard key={article.id} article={article} standalone={standalone} />)}</ul>;
}
export function BlogSection({ model, context }: { model: Portfolio["blog"]; context: SectionContext }) {
  return <SectionFrame id="Blog" standalone={context.standalone} className="font-comic" decoration={<GridBackground sectionId="Blog" ownerName={context.ownerName} labels={context.labels} />}>
    <CommunicationReveal>
    <CommunicationHeading title={model.title} standalone={context.standalone} description={model.description} guidance={model.guidance} />
    <div className="mx-auto max-w-[90rem] min-w-0">
      {model.articles.length ? <>
        <ArticleGrid articles={model.articles.slice(0, 6)} standalone={context.standalone} />
        {model.articles.length > 6 && <Disclosure className="blog-overflow mt-16" summary="EXPAND_ARCHIVE" collapseSummary="COLLAPSE_ARCHIVE"><ArticleGrid articles={model.articles.slice(6)} standalone={context.standalone} /></Disclosure>}
      </> : <TechnicalCard className="mx-auto max-w-2xl text-center"><BookOpen className="mx-auto mb-4 text-accent" size={36} aria-hidden="true" /><p className="leading-relaxed text-muted">{model.emptyMessage}</p></TechnicalCard>}
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {model.profileHref && <ExternalLink href={model.profileHref} variant="outline"><BookOpen size={16} aria-hidden="true" />Medium<ArrowUpRight size={14} aria-hidden="true" /></ExternalLink>}
        <ExternalLink href={model.rss} variant="outline"><Rss size={16} aria-hidden="true" />RSS</ExternalLink>
      </div>
    </div>
    </CommunicationReveal>
  </SectionFrame>;
}
