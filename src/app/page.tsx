import { getPortfolio } from "@/content/load";
import { FoundationPage } from "@/components/shell/FoundationPage";

export default function RootPage() {
  return <FoundationPage portfolio={getPortfolio()} section="home" />;
}
