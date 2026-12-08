import type { Metadata } from "next";
import { portfolioMetadata } from "@/content/metadata";
import { SectionPage } from "@/components/shell/SectionPage";
export function generateMetadata(): Metadata { return portfolioMetadata("references"); }
export default function ReferencesPage() { return <SectionPage section="references" />; }
