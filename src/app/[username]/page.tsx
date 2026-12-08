import { getPortfolio } from "@/content/load";
import { FoundationPage } from "@/components/shell/FoundationPage";

export default function PortfolioHomePage() {
  return <FoundationPage portfolio={getPortfolio()} section="home" />;
}
