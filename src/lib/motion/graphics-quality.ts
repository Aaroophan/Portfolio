/** One session-local graphics budget for particles and WebGL. No device fingerprinting or telemetry. */
export type GraphicsTier = 0 | 1 | 2 | 3 | 4;
export const GRAPHICS_BUDGET = Object.freeze({ ambientIntervalMs: 34, dragIntervalMs: 16, maxDrawCalls: 80, maxTriangles: 100_000, maxScenePixels: 1_800_000, cooldownMs: 12_000, recoveryMs: 60_000 });
export function constrainedDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const hints = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return hints.connection?.saveData === true || (typeof hints.deviceMemory === "number" && hints.deviceMemory <= 2);
}
export function particleLimit(tier: GraphicsTier, full: boolean, density: "off" | "low" | "balanced"): number {
  if (!tier || density === "off") return 0;
  if (!full) return Math.min(tier === 1 ? 8 : 20, density === "low" ? 12 : 20);
  if (tier < 4) return tier === 3 ? (density === "low" ? 12 : 20) : 0;
  return density === "low" ? 28 : 48;
}
