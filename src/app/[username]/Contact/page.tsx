import type { Metadata } from "next";
import { portfolioMetadata } from "@/content/metadata";
import { SectionPage } from "@/components/shell/SectionPage";
export function generateMetadata(): Metadata { return portfolioMetadata("contact"); }
export default function ContactPage() { return <SectionPage section="contact" />; }
