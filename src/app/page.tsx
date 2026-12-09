import { SectionStructuredData } from "@/components/seo/SectionStructuredData";
import { getPortfolio } from "@/content/load";
import { PortfolioHome } from "@/components/shell/PortfolioHome";
import { PortfolioShell } from "@/components/shell/PortfolioShell";
export default function RootPage() {
  const portfolio = getPortfolio();
  return <><SectionStructuredData section="home" /><PortfolioShell owner={portfolio.owner} navigation={portfolio.navigation} footer={portfolio.footer} info={portfolio.site.labels.info}><PortfolioHome portfolio={portfolio} /></PortfolioShell></>;
}
