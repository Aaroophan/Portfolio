import type { About } from "@/content/types";
import { DossierPanel } from "../ui/surfaces";
import { SectionScaffold, SectionParagraphs, type SectionContext } from "./SectionScaffold";
export function AboutSection({ model, context }: { model: About; context: SectionContext }) {
  return <SectionScaffold section="about" title={model.title} description={model.tagline} context={context}>
    <DossierPanel><SectionParagraphs text={model.biography.description} /></DossierPanel>
    <details className="technical-surface p-5"><summary className="cursor-pointer font-oswald text-xl">{model.tabLabels.values}</summary><ul className="mt-4 space-y-3">{model.values.map(value => <li key={value.id}><strong>{value.title}</strong> — {value.description}</li>)}</ul></details>
    <details className="technical-surface p-5"><summary className="cursor-pointer font-oswald text-xl">{model.tabLabels.interests}</summary><ul className="mt-4 space-y-2">{model.interests.map(item => <li key={item.id}>{item.name}: {item.level}%</li>)}</ul></details>
    <details className="technical-surface p-5"><summary className="cursor-pointer font-oswald text-xl">{model.tabLabels.trivia}</summary><ul className="mt-4 space-y-2">{model.funFacts.map(item => <li key={item.id}>{item.fact}</li>)}</ul><ul className="mt-4 space-y-2">{model.day.map(item => <li key={item.id}>{item.time} — {item.activity}</li>)}</ul></details>
  </SectionScaffold>;
}
