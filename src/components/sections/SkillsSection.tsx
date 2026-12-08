import type { Portfolio } from "@/content/types";
import { SectionFrame } from "../ui/surfaces";
import { GridBackground } from "../ui/GridBackground";
import { DiscoveryHeading } from "./discovery/DiscoverySurfaces";
import { SkillsExplorer } from "./discovery/SkillsExplorer";
import type { SectionContext } from "./SectionScaffold";
export function SkillsSection({ model, context, presentation }: { model: Portfolio["skills"]; context: SectionContext; presentation: Pick<Portfolio["presentation"], "skillsMode"> }) {
  return <SectionFrame id="Skills" layout="archive" standalone={context.standalone} className="overflow-x-clip font-comic" decoration={<><GridBackground sectionId="Skills" ownerName={context.ownerName} labels={context.labels} /><div aria-hidden="true" className="discovery-glows pointer-events-none absolute inset-0 overflow-hidden" /></>}>
    <div className="mx-auto max-w-7xl"><DiscoveryHeading title={model.title} description={model.description} guidance={model.guidance} standalone={context.standalone} /><SkillsExplorer lanes={model.lanes} highlights={model.highlights} standalone={context.standalone} defaultView={presentation.skillsMode} emptyMessage={context.labels.archiveEmpty} /></div>
  </SectionFrame>;
}
