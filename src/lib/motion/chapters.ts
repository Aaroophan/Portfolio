import { SECTION_ROUTES } from "../routes";
import type { SectionKey } from "../../content/types";
export const chapters = SECTION_ROUTES.map(route => ({ ...route, scene: route.key === "home" ? "hero-blueprint-core" : route.key === "skills" ? "skills-orbit" : route.key === "contact" ? "contact-globe" : null }));
export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export type Chapter = SectionKey | null;
