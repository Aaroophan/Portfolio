import type { Metadata } from "next";
import { getPortfolio } from "@/content/load";
import { FoundationPage } from "@/components/shell/FoundationPage";

export function generateMetadata(): Metadata {
  return { title: getPortfolio().sectionTitles.education };
}

export default function EducationPage() {
  return <FoundationPage portfolio={getPortfolio()} section="education" />;
}
