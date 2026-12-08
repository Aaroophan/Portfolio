import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getPortfolio } from "@/content/load";

export const dynamicParams = false;
export const dynamic = "error";

/** No user lookup or runtime profile creation. Export exactly one owner. */
export function generateStaticParams() {
  return [{ username: getPortfolio().owner.slug }];
}

export default async function OwnerLayout({ children, params }: Readonly<{
  children: ReactNode;
  params: Promise<{ username: string }>;
}>) {
  const { username } = await params;
  if (username !== getPortfolio().owner.slug) notFound();
  return children;
}
