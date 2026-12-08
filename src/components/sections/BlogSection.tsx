import type { Portfolio } from "@/content/types";
import { ExternalLink } from "../ui/Buttons";
import { TechnicalCard } from "../ui/surfaces";
import { SectionScaffold, type SectionContext } from "./SectionScaffold";
export function BlogSection({ model, context }: { model: Portfolio["blog"]; context: SectionContext }) {
  const EntryHeading = context.standalone ? "h2" : "h3";
  return <SectionScaffold section="blog" title={model.title} description={model.description} context={context}>
    {model.articles.length ? <ul className="grid gap-5 md:grid-cols-2">{model.articles.map(article => <li key={article.id}><TechnicalCard><EntryHeading className="font-oswald text-2xl"><ExternalLink href={article.href}>{article.title}</ExternalLink></EntryHeading><time dateTime={article.publishedAt} className="font-mono text-sm text-muted">{article.publishedAt.slice(0,10)}</time><p>{article.description}</p></TechnicalCard></li>)}</ul> : <TechnicalCard>{model.emptyMessage}</TechnicalCard>}
    <div className="flex flex-wrap gap-2">{model.profileHref && <ExternalLink href={model.profileHref} variant="outline">Medium</ExternalLink>}<ExternalLink href={model.rss} variant="outline">RSS</ExternalLink></div>
  </SectionScaffold>;
}
