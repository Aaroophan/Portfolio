"use client";
import { useEffect, useState } from "react";
import type { BlogArticle, Portfolio } from "@/content/types";
import { BookOpen, Rss, ArrowUpRight } from "lucide-react";
import { ExternalLink, ActionButton } from "../../ui/Buttons";
import { Disclosure } from "../../ui/Disclosure";
import { ResponsiveMedia } from "../../ui/ResponsiveMedia";
import { TechnicalCard } from "../../ui/surfaces";
import { TechnicalCorners } from "../../ui/TechnicalCorners";
import { loadLiveArticles, lastLiveArticles, mergeBlogArticles } from "@/lib/live-blog";
import { CommunicationReveal } from "./CommunicationReveal";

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
type ArchiveModel = Pick<Portfolio["blog"], "rss" | "liveRefresh" | "profileHref" | "articles" | "emptyMessage">;
type RefreshResult = { rss: string; attempt: number; articles: readonly BlogArticle[]; failed: boolean };

/** The committed snapshot is the server-rendered baseline. Network refresh is an enhancement. */
export function BlogArchive({ model, standalone }: { model: ArchiveModel; standalone: boolean }) {
  const { rss, liveRefresh } = model;
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<RefreshResult>();
  useEffect(() => {
    if (!liveRefresh) return;
    let active = true;
    void loadLiveArticles(rss, attempt > 0).then(articles => {
      if (active) setResult({ rss, attempt, articles, failed: false });
    }).catch(() => {
      if (active) setResult({ rss, attempt, articles: lastLiveArticles(rss), failed: true });
    });
    return () => { active = false; };
  }, [rss, liveRefresh, attempt]);
  const current = liveRefresh && result?.rss === rss ? result : undefined;
  const articles = current ? mergeBlogArticles(model.articles, current.articles) : model.articles;
  const checking = liveRefresh && current?.attempt !== attempt;
  const failed = !checking && current?.failed;
  return <CommunicationReveal className="mx-auto max-w-[90rem] min-w-0">
    {articles.length ? <>
      <ArticleGrid articles={articles.slice(0, 6)} standalone={standalone} />
      {articles.length > 6 && <Disclosure className="blog-overflow mt-16" summary="EXPAND_ARCHIVE" collapseSummary="COLLAPSE_ARCHIVE"><ArticleGrid articles={articles.slice(6)} standalone={standalone} /></Disclosure>}
    </> : <TechnicalCard className="mx-auto max-w-2xl text-center"><BookOpen className="mx-auto mb-4 text-accent" size={36} aria-hidden="true" /><p className="leading-relaxed text-muted">{model.emptyMessage}</p></TechnicalCard>}
    {liveRefresh && <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-center text-xs text-muted">
      <p role="status">{checking ? (articles.length ? "Checking for new articles…" : "Latest articles load automatically when online.") : failed ? (articles.length ? "Live refresh unavailable. Showing saved articles." : "Live refresh unavailable. Visit Medium for the latest articles.") : ""}</p>
      {failed && <ActionButton className="text-xs" onClick={() => setAttempt(value => value + 1)}>Retry refresh</ActionButton>}
    </div>}
    <div className="mt-10 flex flex-wrap justify-center gap-3">
      {model.profileHref && <ExternalLink href={model.profileHref} variant="outline"><BookOpen size={16} aria-hidden="true" />Medium<ArrowUpRight size={14} aria-hidden="true" /></ExternalLink>}
      <ExternalLink href={rss} variant="outline"><Rss size={16} aria-hidden="true" />RSS</ExternalLink>
    </div>
  </CommunicationReveal>;
}
