import { SectionStructuredData } from "@/components/seo/SectionStructuredData";
import { getPortfolio } from "@/content/load";
import { PortfolioHome } from "@/components/shell/PortfolioHome";
export default function PortfolioHomePage() { return <><SectionStructuredData section="home" /><PortfolioHome portfolio={getPortfolio()} /></>; }
