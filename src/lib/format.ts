import { mailtoAddress, safeEmail, telephoneDigits, whatsappNumber } from "./urls.ts";
export const dateLabel = (value: string): string => value.trim();
export const caseCounter = (number: number): string => String(number).padStart(2, "0");
export const skillChips = (value: string): string[] => value.split(",").map(s => s.trim()).filter(Boolean);
export const nonblankLines = (values: readonly string[]): string[] => values.filter(s => s.trim().length > 0);
export function referenceContact(publish: boolean, email?: string, phone?: string) {
  if (!publish) return undefined;
  const digits = phone ? telephoneDigits(phone) : undefined;
  return {
    ...(email && safeEmail(email) ? { email: { href: `mailto:${email}`, display: email } } : {}),
    ...(phone && digits ? { phone: { href: `tel:${digits}`, display: phone } } : {}),
  };
}
export function contactDisplay(href: string): string { return mailtoAddress(href) ?? whatsappNumber(href) ?? (href.startsWith("tel:") ? href.slice(4) : href); }
export function stableId(value: string): string {
  const slug = value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!slug) throw new Error("Cannot derive a stable ID; provide an explicit Id");
  return slug;
}
export function caseFileNumber(name: string): string { return Array.from(name.trim().split(/\s+/)[0] ?? "").map(char => char.codePointAt(0)!.toString(16).toUpperCase()).join(""); }
