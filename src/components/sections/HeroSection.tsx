import type { Hero } from "@/content/types";
import { sectionFragment } from "@/lib/routes";
import { SocialLink } from "../ui/Buttons";
import { Badge, DossierPanel } from "../ui/surfaces";
import { SectionJump } from "../shell/SectionJump";
import { SectionScaffold, type SectionContext } from "./SectionScaffold";
/** Issue 5 replaces this base identity composition with the original photo/dossier layout. */
export function HeroSection({ model, context, aboutLabel }: { model: Hero; context: SectionContext; aboutLabel: string }) {
  return <SectionScaffold section="home" title={model.name} description={model.tagline} context={context}>
    <DossierPanel className="mx-auto text-center" corners={{ padding: 2, width: 25, height: 25 }}>
      <p className="font-inkfree text-xl">{model.greeting}</p>
      <div className="my-6 flex flex-wrap justify-center gap-2">{model.tags.map(tag => <Badge key={tag}>{tag}</Badge>)}</div>
      <div className="flex flex-wrap justify-center gap-2">{model.links.map(link => <SocialLink key={link.id} link={link} />)}</div>
      <SectionJump fragment={sectionFragment("about")} className="ui-action mt-6" >{aboutLabel} ↓</SectionJump>
    </DossierPanel>
  </SectionScaffold>;
}
