import type { Metadata } from "next";
import type { ReactNode } from "react";
import { portfolioMetadata } from "@/content/metadata";
import { SectionStructuredData } from "@/components/seo/SectionStructuredData";

export function generateMetadata(): Metadata { return portfolioMetadata("experience"); }
export default function ExperienceLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <><SectionStructuredData section="experience" />{children}</>;
}
