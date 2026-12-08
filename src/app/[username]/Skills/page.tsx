import type { Metadata } from "next";
import { portfolioMetadata } from "@/content/metadata";
import { SectionPage } from "@/components/shell/SectionPage";
export function generateMetadata(): Metadata { return portfolioMetadata("skills"); }
export default function SkillsPage() { return <SectionPage section="skills" />; }
