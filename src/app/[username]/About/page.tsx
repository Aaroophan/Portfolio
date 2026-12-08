import type { Metadata } from "next";
import { getPortfolio } from "@/content/load";
import { FoundationPage } from "@/components/shell/FoundationPage";

export function generateMetadata(): Metadata {
  return { title: getPortfolio().sectionTitles.about };
}

export default function AboutPage() {
  return <FoundationPage portfolio={getPortfolio()} section="about" />;
}
