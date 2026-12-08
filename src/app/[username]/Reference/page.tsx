import type { Metadata } from "next";
import { getPortfolio } from "@/content/load";
import { FoundationPage } from "@/components/shell/FoundationPage";

// Static compatibility alias; Issue 4 adds canonical metadata to the plural route.
export function generateMetadata(): Metadata {
  return { title: getPortfolio().sectionTitles.references };
}

export default function ReferenceAliasPage() {
  return <FoundationPage portfolio={getPortfolio()} section="references" />;
}
