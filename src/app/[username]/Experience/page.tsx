import type { Metadata } from "next";
import { portfolioMetadata } from "@/content/metadata";
import { SectionPage } from "@/components/shell/SectionPage";
export function generateMetadata(): Metadata { return portfolioMetadata("experience"); }
export default function ExperiencePage() { return <SectionPage section="experience" />; }
