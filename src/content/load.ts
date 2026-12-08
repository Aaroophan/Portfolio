import "server-only";
import rawPortfolio from "../../portfolio.json";
import { foundationSchema } from "./schema";
import { normalizeFoundation } from "./normalize";
import type { Portfolio } from "./types";

let cached: Portfolio | undefined;

/** Runs in the App Router server graph during export, never in a client island. */
export function getPortfolio(): Portfolio {
  if (cached) return cached;
  const result = foundationSchema.safeParse(rawPortfolio);
  if (!result.success) {
    const issues = result.error.issues.map((issue) =>
      `${issue.path.join(".") || "portfolio.json"}: ${issue.message}`,
    );
    throw new Error(`Invalid portfolio foundation:\n${issues.join("\n")}`);
  }
  cached = normalizeFoundation(result.data);
  return cached;
}
