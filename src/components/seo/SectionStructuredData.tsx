import { getPortfolio } from "@/content/load";
import { sectionJsonLd } from "@/content/structured-data";
import type { SectionKey } from "@/content/types";

export function SectionStructuredData({ section }: { section: SectionKey }) {
  const json = sectionJsonLd(getPortfolio(), section);
  return json ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} /> : null;
}
