import { getPortfolio } from "@/content/load";
import { PortfolioHome } from "@/components/shell/PortfolioHome";
export default function PortfolioHomePage() { return <PortfolioHome portfolio={getPortfolio()} />; }
