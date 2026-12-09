/** A production deployment is public only on the owner-approved origin. */
export function mayIndex(originApproved: boolean): boolean {
  return originApproved && process.env.PORTFOLIO_RELEASE === "production";
}

/** Vercel's environment wins: never turn a preview into a production build. */
export function buildPublicationMode(environment: string | undefined, explicitProduction: boolean): "production" | "preview" {
  return environment === undefined || environment === "" ? (explicitProduction ? "production" : "preview") : environment === "production" ? "production" : "preview";
}
