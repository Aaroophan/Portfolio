import { getPortfolio, getSection } from "@/content/load";
import type { SectionKey } from "@/content/types";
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
export function SectionPage({ section }: { section: Exclude<SectionKey, "home"> }) {
  const portfolio = getPortfolio();
  const context: SectionContext = { standalone: true, ownerName: portfolio.hero.name, labels: portfolio.site.labels };
  const content = (() => {
    switch (section) {
      case "about": return <AboutSection model={getSection("about")} context={context} profileName={portfolio.owner.slug} profileMedia={portfolio.hero.images} />;
      case "experience": return <ExperienceSection model={getSection("experience")} context={context} />;
      case "projects": return <ProjectsSection model={getSection("projects")} context={context} presentation={portfolio.presentation} additionalWorks={portfolio.site.identity.additionalWorks} />;
      case "skills": return <SkillsSection model={getSection("skills")} context={context} presentation={portfolio.presentation} />;
      case "blog": return <BlogSection model={getSection("blog")} context={context} />;
      case "education": return <EducationSection model={getSection("education")} context={context} />;
      case "references": return <ReferencesSection model={getSection("references")} context={context} />;
      case "contact": return <ContactSection model={getSection("contact")} context={context} decorativeScenes={portfolio.presentation.decorativeScenes} />;
    }
  })();
  const main = <main id="main-content" tabIndex={-1} className="portfolio-main">{content}</main>;
  const files = caseFileEntries(portfolio, section);
  return files.length ? <CaseFileHost files={files}>{main}</CaseFileHost> : main;
}
