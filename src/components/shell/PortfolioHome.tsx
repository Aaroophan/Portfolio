import type { Portfolio } from "@/content/types";
import { HeroSection } from "../sections/HeroSection";
import { AboutSection } from "../sections/AboutSection";
import { ExperienceSection } from "../sections/ExperienceSection";
import { ProjectsSection } from "../sections/ProjectsSection";
import { SkillsSection } from "../sections/SkillsSection";
import { BlogSection } from "../sections/BlogSection";
import { EducationSection } from "../sections/EducationSection";
import { ReferencesSection } from "../sections/ReferencesSection";
import { ContactSection } from "../sections/ContactSection";
import type { SectionContext } from "../sections/SectionScaffold";
import { CaseFileHost } from "./CaseFileHost";
import { caseFileEntries } from "./case-file-entries";
export function PortfolioHome({ portfolio }: { portfolio: Portfolio }) {
  const context: SectionContext = { standalone: false, ownerName: portfolio.hero.name, labels: portfolio.site.labels };
  return <CaseFileHost files={caseFileEntries(portfolio, "home")}>
    <main id="main-content" tabIndex={-1} className="portfolio-main portfolio-home">
      <div className="hero-stage" data-motion="hero-stage"><HeroSection model={portfolio.hero} presentation={portfolio.presentation} caseLabel={portfolio.site.labels.caseFileNumber} aboutLabel={portfolio.navigation.find(item => item.key === "about")?.label ?? portfolio.about.title} /></div>
      <AboutSection model={portfolio.about} context={context} profileName={portfolio.owner.slug} profileMedia={portfolio.hero.images} />
      <ExperienceSection model={portfolio.experience} context={context} />
      <ProjectsSection model={portfolio.projects} context={context} presentation={portfolio.presentation} additionalWorks={portfolio.site.identity.additionalWorks} />
      <SkillsSection model={portfolio.skills} context={context} presentation={portfolio.presentation} />
      <BlogSection model={portfolio.blog} context={context} />
      <EducationSection model={portfolio.education} context={context} />
      <ReferencesSection model={portfolio.references} context={context} />
      <ContactSection model={portfolio.contact} context={context} decorativeScenes={portfolio.presentation.decorativeScenes} />
    </main>
  </CaseFileHost>;
}
