import type { Portfolio } from "@/content/types";
import { SectionFrame } from "../ui/surfaces";
import { GridBackground } from "../ui/GridBackground";
import { DiscoveryHeading, DiscoveryHighlight } from "./discovery/DiscoverySurfaces";
import { ProjectExplorer } from "./discovery/ProjectExplorer";
import type { SectionContext } from "./SectionScaffold";
export function ProjectsSection({ model, context, presentation }: { model: Portfolio["projects"]; context: SectionContext; presentation: Pick<Portfolio["presentation"], "defaultProjectLane" | "projectJourney"> }) {
  return <SectionFrame id="Projects" layout="archive" standalone={context.standalone} className="overflow-x-clip font-comic" decoration={<><GridBackground sectionId="Projects" ownerName={context.ownerName} labels={context.labels} /><div aria-hidden="true" className="discovery-glows pointer-events-none absolute inset-0 overflow-hidden" /></>}>
    <DiscoveryHeading title={model.title} description={model.description} guidance={model.guidance} standalone={context.standalone} />
    {model.projects.length ? <ProjectExplorer projects={model.projects} lanes={model.lanes} defaultLane={presentation.defaultProjectLane} journeyEnabled={presentation.projectJourney} standalone={context.standalone} emptyMessage={context.labels.archiveEmpty} /> : <p className="text-muted">{context.labels.archiveEmpty}</p>}
    {!!model.highlights.length && <div className="mt-12 grid gap-5 lg:grid-cols-3">{model.highlights.map(highlight => <DiscoveryHighlight key={highlight.id} highlight={highlight} headingLevel={context.standalone ? 2 : 3} />)}</div>}
  </SectionFrame>;
}
