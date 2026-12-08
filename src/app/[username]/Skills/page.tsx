import type { Metadata } from "next";
import { getPortfolio } from "@/content/load";
import { FoundationPage } from "@/components/shell/FoundationPage";

export function generateMetadata(): Metadata {
  return { title: getPortfolio().sectionTitles.skills };
}

export default function SkillsPage() {
  return <FoundationPage portfolio={getPortfolio()} section="skills" />;
}
