import type { Metadata } from "next";
import { portfolioMetadata } from "@/content/metadata";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getPortfolio } from "@/content/load";
import { PortfolioShell } from "@/components/shell/PortfolioShell";

export const dynamicParams = false;
export const dynamic = "error";
export function generateMetadata(): Metadata { return portfolioMetadata("home"); }

/** No user lookup or runtime profile creation. Export exactly one owner. */
export function generateStaticParams() {
  return [{ username: getPortfolio().owner.slug }];
}

export default async function OwnerLayout({ children, params }: Readonly<{
  children: ReactNode;
  params: Promise<{ username: string }>;
}>) {
  const { username } = await params;
  const { owner, navigation, footer, site } = getPortfolio();
  if (username !== owner.slug) notFound();
  return <PortfolioShell owner={owner} navigation={navigation} footer={footer} info={site.labels.info}>{children}</PortfolioShell>;
}
