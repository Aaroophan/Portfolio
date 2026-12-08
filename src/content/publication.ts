/** Publication is deliberately opt-in. Preview builds stay noindex even when a domain is approved. */
export function mayIndex(originApproved: boolean): boolean {
  return originApproved && process.env.PORTFOLIO_RELEASE === "production";
}
