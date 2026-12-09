import type { Metadata } from "next";
import type { ReactNode } from "react";
import { portfolioMetadata } from "@/content/metadata";
import { SectionStructuredData } from "@/components/seo/SectionStructuredData";

export function generateMetadata(): Metadata { return portfolioMetadata("contact"); }
export default function ContactLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <><SectionStructuredData section="contact" />{children}</>;
}
