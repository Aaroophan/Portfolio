import type { Portfolio } from "@/content/types";
import { Badge, DossierPanel, MediaFrame, SectionHeading, TechnicalCard, TechnicalLabel } from "../ui/surfaces";
import { ResponsiveMedia } from "../ui/ResponsiveMedia";
import { PortfolioIcon, SocialLink } from "../ui/Buttons";
import { CopyAction } from "../ui/CopyAction";
import { Disclosure } from "../ui/Disclosure";
import { TabList } from "../ui/TabList";
import { Timeline } from "../ui/Timeline";
import { ThemePreferences } from "../ui/ThemeToggle";
import { MotionPreferences } from "../motion/MotionProvider";
import { FoundationDialogPreview } from "./FoundationControls";

/** Temporary development showcase, not the finished Hero/About/Projects sections. Issue 4 removes this scaffold. */
export function DesignSystemPreview({ portfolio }: { portfolio: Portfolio }) {
  const { hero, about, site, contact } = portfolio;
  const project = portfolio.projects.projects[0];
  const value = about.values[0];
  return <div className="mt-16 space-y-12">
    <SectionHeading title="Design system" level={2} description="Development preview of shared Issue 3 components. Final portfolio sections arrive in Issues 4–8." />
    <DossierPanel corners={{ padding: 2, width: 25, height: 25 }}>
      <div className="grid min-w-0 items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <MediaFrame aspect="square"><ResponsiveMedia media={hero.image} sizes="(min-width: 768px) 300px, 80vw" fallbackLabel={hero.name} /></MediaFrame>
        <div className="min-w-0 space-y-4"><TechnicalLabel>{site.labels.caseFileNumber}: {hero.caseFileNumber}</TechnicalLabel><h3 className="font-oswald text-4xl font-bold sm:text-6xl">{hero.name}</h3><p className="font-inkfree text-lg">{hero.tagline}</p><div className="flex flex-wrap gap-2">{hero.tags.slice(0, 3).map(tag => <Badge key={tag}>{tag}</Badge>)}</div><div className="flex flex-wrap gap-2">{hero.links.slice(0, 3).map(link => <SocialLink key={link.id} link={link} />)}</div></div>
      </div>
    </DossierPanel>
    <div className="grid min-w-0 gap-6 md:grid-cols-2">
      <TechnicalCard><h3 className="mb-4 font-oswald text-2xl font-bold">Theme and motion</h3><div className="space-y-5"><ThemePreferences /><MotionPreferences /></div></TechnicalCard>
      <TechnicalCard><h3 className="mb-4 font-oswald text-2xl font-bold">Actions and disclosure</h3><div className="space-y-5">{contact.email && <div className="flex flex-wrap items-center gap-2"><span className="select-text text-sm">{contact.email.display}</span><CopyAction value={contact.email.display} label="Copy email address" /></div>}<Disclosure summary="Expand details" collapseSummary="Collapse details"><p className="font-comic leading-relaxed">{hero.tagline}</p></Disclosure>{project && <FoundationDialogPreview title={`${site.labels.caseFile}: ${project.name}`}><MediaFrame><ResponsiveMedia media={project.image} sizes="(min-width: 1024px) 960px, 90vw" fallbackLabel={project.name} /></MediaFrame><h3 className="font-oswald text-3xl">{project.name}</h3><p className="font-comic leading-relaxed">{project.description}</p><div className="flex flex-wrap gap-2">{project.skills.map(skill => <Badge key={skill}>{skill}</Badge>)}</div></FoundationDialogPreview>}</div></TechnicalCard>
    </div>
    <DossierPanel><h3 className="mb-5 font-oswald text-2xl font-bold">Tabs and timeline</h3><TabList label="Design system panels" items={[{ id: "values", label: about.tabLabels.values, content: value ? <div className="flex min-w-0 items-start gap-3"><span className={`shrink-0 rounded-lg bg-gradient-to-br ${value.color} p-3 text-slate-950`}><PortfolioIcon name={value.icon} size={24} /></span><div><h4 className="font-comic text-lg font-bold">{value.title}</h4><p className="text-muted">{value.description}</p></div></div> : <p>{site.labels.archiveEmpty}</p> }, { id: "trivia", label: about.tabLabels.trivia, content: <Timeline idPrefix="preview-rhythm" items={about.day} /> }]} /></DossierPanel>
  </div>;
}
