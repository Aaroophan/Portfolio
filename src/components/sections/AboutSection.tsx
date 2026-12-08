import type { About, Media } from "@/content/types";
import { sectionFragment } from "@/lib/routes";
import { AboutPortrait } from "./AboutProfile";
import { InterestMeter } from "./InterestMeter";
import { type SectionContext } from "./SectionScaffold";
import { GridBackground } from "../ui/GridBackground";
import { PortfolioIcon } from "../ui/Buttons";
import { Badge, GlassPanel, SectionFrame, SectionHeading } from "../ui/surfaces";
import { TabList } from "../ui/TabList";
import { TechnicalCorners } from "../ui/TechnicalCorners";
import { Timeline } from "../ui/Timeline";

type BiographyBlock = { kind: "text" | "bullets"; lines: string[] };
/** Convert only the source's plain-text bullet prefixes. Keep wording, line breaks and order. */
function biographyBlocks(part: string): BiographyBlock[] {
  const blocks: BiographyBlock[] = [];
  for (const line of part.split("\n")) {
    const bullet = /^\s*•\s*/.test(line);
    const kind = bullet ? "bullets" : "text";
    const value = bullet ? line.replace(/^\s*•\s*/, "") : line;
    const last = blocks.at(-1);
    if (last?.kind === kind) last.lines.push(value);
    else blocks.push({ kind, lines: [value] });
  }
  return blocks;
}
function BiographyText({ text }: { text: string }) {
  return <div className="space-y-6 text-left sm:text-justify" data-motion="about-biography">
    {text.split(/\n\s*\n/).filter(part => part.trim()).map((part, index) => <div key={index} className="about-paragraph relative space-y-3 border-l border-primary/30 pl-4 font-comic text-base leading-relaxed text-foreground/90 transition-colors hover:border-primary sm:pl-6 sm:text-lg">
      <span aria-hidden="true" className="absolute -left-1 top-0 h-2 w-2 rounded-full bg-primary/60" />
      {biographyBlocks(part).map((block, i) => block.kind === "bullets" ? <ul key={i} className="list-disc space-y-2 pl-5 marker:text-accent">{block.lines.map((line, n) => <li key={n}>{line}</li>)}</ul> : <p key={i} className="whitespace-pre-line">{block.lines.join("\n")}</p>)}
    </div>)}
  </div>;
}
function AboutBiography({ model, context, profileName, profileVideo }: { model: About; context: SectionContext; profileName: string; profileVideo?: Media }) {
  const ProfileHeading = context.standalone ? "h2" : "h3";
  return <div className="mx-auto max-w-6xl">
    <div className="mb-12 flex flex-col items-center gap-8 lg:flex-row" data-motion="about-profile">
      <AboutPortrait still={model.biography.image} video={profileVideo} name={context.ownerName} priority={context.standalone} />
      <div className="min-w-0 flex-1 text-center lg:text-left">
        <ProfileHeading className="mb-2 font-oswald text-3xl font-bold">{profileName}</ProfileHeading>
        <p className="mb-4 font-comic text-lg leading-relaxed text-foreground/80">{model.tagline}</p>
        {model.profileSkills.length > 0 && <ul className="flex flex-wrap justify-center gap-2 lg:justify-start" aria-label="Selected technologies">{model.profileSkills.map(skill => <li key={skill}><Badge className="px-3 py-1 text-sm text-accent hover:bg-primary/20">{skill}</Badge></li>)}</ul>}
      </div>
    </div>
    <BiographyText text={model.biography.description} />
  </div>;
}
function CoreValues({ model, context }: { model: About; context: SectionContext }) {
  const Heading = context.standalone ? "h2" : "h3";
  return model.values.length ? <ul className="mx-auto grid max-w-5xl auto-rows-fr grid-cols-1 gap-8 md:grid-cols-2" data-motion="about-values">
    {model.values.map(value => <li key={value.id} className="about-value about-interactive-card group relative isolate flex h-full min-w-0 flex-col rounded-lg border border-foreground/10 p-6">
      <TechnicalCorners padding={2} width={4} height={2} />
      <div aria-hidden="true" className={`about-gradient pointer-events-none absolute inset-0 -z-10 rounded-lg bg-gradient-to-br ${value.color}`} />
      <div className="relative mb-4 flex items-start gap-4">
        <div className="about-icon relative isolate grid shrink-0 place-items-center overflow-hidden rounded-lg bg-primary/10 p-3 text-accent"><span aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br opacity-[.12] ${value.color}`} /><PortfolioIcon name={value.icon} size={24} /></div>
        <Heading className="mt-2 min-w-0 font-comic text-2xl font-bold">{value.title}</Heading>
      </div>
      <div className="mb-4 h-px w-full bg-gradient-to-r from-primary/50 to-transparent" aria-hidden="true" />
      <p className="font-comic leading-relaxed text-foreground/80">{value.description}</p>
    </li>)}
  </ul> : <p className="text-center text-muted">{context.labels.archiveEmpty}</p>;
}
function Interests({ model, context }: { model: About; context: SectionContext }) {
  return model.interests.length ? <ul className="mx-auto grid max-w-5xl auto-rows-fr grid-cols-1 gap-6 lg:grid-cols-2" data-motion="about-interests">
    {model.interests.map(interest => <li key={interest.id} className="about-interest about-interactive-card group relative flex h-full min-w-0 items-center gap-3 rounded border border-foreground/10 p-4 sm:gap-4">
      <TechnicalCorners padding={0} width={4} height={2} />
      <span className="about-icon shrink-0 rounded bg-primary/10 p-2 text-accent"><PortfolioIcon name={interest.icon} size={32} /></span>
      <InterestMeter name={interest.name} level={interest.level} color={interest.color} />
    </li>)}
  </ul> : <p className="text-center text-muted">{context.labels.archiveEmpty}</p>;
}
function Trivia({ model, context }: { model: About; context: SectionContext }) {
  const Heading = context.standalone ? "h2" : "h3";
  return <div className="mx-auto max-w-6xl space-y-12" data-motion="about-trivia">
    {!!model.funFacts.length && <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
      {model.funFacts.map(fact => <li key={fact.id} className="about-fact about-interactive-card group relative isolate h-full min-w-0 rounded-lg border border-foreground/10 p-6">
        <TechnicalCorners padding={0} width={4} height={2} />
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-lg" aria-hidden="true">
          <div className={`about-gradient absolute inset-0 bg-gradient-to-br ${fact.color}`} />
          <PortfolioIcon name={fact.icon} size={128} className="absolute right-0 top-0 opacity-5 transition-opacity group-hover:opacity-10" />
        </div>
        <div className="relative flex flex-col gap-3"><span className="about-icon self-start text-accent"><PortfolioIcon name={fact.icon} size={32} /></span><p className="font-comic leading-relaxed text-foreground/80">{fact.fact}</p></div>
      </li>)}
    </ul>}
    {!!model.day.length && <div className="about-rhythm relative rounded-xl border border-primary/20 p-4 pt-8 sm:p-8 sm:pt-9">
      <Heading className="absolute -top-4 left-4 max-w-[calc(100%-2rem)] rounded border border-primary/20 bg-background px-3 py-1 font-mono text-sm font-bold tracking-widest text-accent">{model.dayLabel}</Heading>
      <Timeline items={model.day} idPrefix="about-day" variant="rhythm" />
    </div>}
    {!model.funFacts.length && !model.day.length && <p className="text-center text-muted">{context.labels.archiveEmpty}</p>}
  </div>;
}
export function AboutSection({ model, context, profileName, profileMedia }: { model: About; context: SectionContext; profileName: string; profileMedia: readonly Media[] }) {
  const id = sectionFragment("about");
  const video = profileMedia.find(media => media.kind === "video");
  const tabs = [
    { id: "about", label: model.tabLabels.about, content: <AboutBiography model={model} context={context} profileName={profileName} profileVideo={video} /> },
    { id: "values", label: model.tabLabels.values, content: <CoreValues model={model} context={context} /> },
    { id: "interests", label: model.tabLabels.interests, content: <Interests model={model} context={context} /> },
    { id: "trivia", label: model.tabLabels.trivia, content: <Trivia model={model} context={context} /> },
  ];
  return <SectionFrame id={id} standalone={context.standalone} className="about-section font-mono" decoration={<GridBackground sectionId={id} ownerName={context.ownerName} labels={context.labels} />}>
    <GlassPanel className="about-dossier rounded-xl border-foreground/10 p-5 shadow-2xl sm:p-10" data-motion="about-dossier">
      <TechnicalCorners padding={2} width={10} height={10} />
      <SectionHeading title={model.title} level={context.standalone ? 1 : 2} className="about-heading" />
      <TabList items={tabs} label={model.title} initialId="about" fallbackHeadingLevel={context.standalone ? 2 : 3} className="about-tabs" />
    </GlassPanel>
  </SectionFrame>;
}
