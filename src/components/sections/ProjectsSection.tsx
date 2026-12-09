import { ActionButton, PortfolioIcon } from "../ui/Buttons";
import type { Portfolio } from "@/content/types";
import { SectionFrame } from "../ui/surfaces";
import { GridBackground } from "../ui/GridBackground";
import { DiscoveryHeading, DiscoveryHighlight } from "./discovery/DiscoverySurfaces";
import { ProjectExplorer } from "./discovery/ProjectExplorer";
import type { SectionContext } from "./SectionScaffold";
export function ProjectsSection({ model, context, presentation, additionalWorks = [] }: { model: Portfolio["projects"]; context: SectionContext; presentation: Pick<Portfolio["presentation"], "defaultProjectLane" | "projectJourney">; additionalWorks?: Portfolio["site"]["identity"]["additionalWorks"] }) {
  return <SectionFrame id="Projects" layout="archive" standalone={context.standalone} className="overflow-x-clip font-comic" decoration={<><GridBackground sectionId="Projects" ownerName={context.ownerName} labels={context.labels} /><div aria-hidden="true" className="discovery-glows pointer-events-none absolute inset-0 overflow-hidden" /></>}>
    <DiscoveryHeading title={model.title} description={model.description} guidance={model.guidance} standalone={context.standalone} />
    {model.projects.length ? <ProjectExplorer projects={model.projects} lanes={model.lanes} defaultLane={presentation.defaultProjectLane} journeyEnabled={presentation.projectJourney} standalone={context.standalone} emptyMessage={context.labels.archiveEmpty} /> : <p className="text-muted">{context.labels.archiveEmpty}</p>}
    {!!additionalWorks.length && <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-xs text-muted" aria-label="Additional project links">
      <span>Additional project links:</span>
      {additionalWorks.map(work => <div key={work.name} className="flex flex-wrap items-center gap-2">
        <span>{work.name}</span>
        {work.url && <ActionButton as="a" href={work.url} variant="ghost" aria-label={`Visit ${work.name}`}><PortfolioIcon name="Link" /> Website</ActionButton>}
        {work.repository && <ActionButton as="a" href={work.repository} variant="ghost" aria-label={`${work.name} source repository`}><PortfolioIcon name="Github" /> Source</ActionButton>}
      </div>)}
    </div>}
    {!!model.highlights.length && <div className="mt-12 grid gap-5 lg:grid-cols-3">{model.highlights.map(highlight => <DiscoveryHighlight key={highlight.id} highlight={highlight} headingLevel={context.standalone ? 2 : 3} />)}</div>}
  </SectionFrame>;
}
