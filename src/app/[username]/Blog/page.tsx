import type { Metadata } from "next";
import { portfolioMetadata } from "@/content/metadata";
import { SectionPage } from "@/components/shell/SectionPage";
export function generateMetadata(): Metadata { return portfolioMetadata("blog"); }
export default function BlogPage() { return <SectionPage section="blog" />; }
