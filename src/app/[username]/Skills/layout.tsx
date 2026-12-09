import type { Metadata } from "next";
import type { ReactNode } from "react";
import { portfolioMetadata } from "@/content/metadata";
import { SectionStructuredData } from "@/components/seo/SectionStructuredData";

export function generateMetadata(): Metadata { return portfolioMetadata("skills"); }
export default function SkillsLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <><SectionStructuredData section="skills" />{children}</>;
}
