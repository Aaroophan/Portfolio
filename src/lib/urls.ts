/** Pure shared URL policy. The network importer has a narrower host policy. */
const controls = /[\u0000-\u0020\u007f\\]/u;
const forbiddenSegment = /^(?:\.{1,2})$/;
const assetRoots = new Set(["images", "media", "icons", "scenes"]);
const allowedLegacyHttp = new Set<string>(); // Add exact owner-approved URLs here, never a blanket http exception.

export function isLocalAssetPath(value: string): boolean {
  if (!value.startsWith("/") || value.startsWith("//") || controls.test(value) || /[?#%]/.test(value)) return false;
  const segments = value.slice(1).split("/");
  return segments.length >= 2 && assetRoots.has(segments[0]) && segments.every(s => s.length > 0 && !forbiddenSegment.test(s) && /^[A-Za-z0-9_.-]+$/.test(s));
}

export function safeHttps(value: string): boolean {
  if (!value.startsWith("https://") || controls.test(value) || /%(?:0[0-9a-f]|1[0-9a-f]|7f)/i.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !!url.hostname && !url.username && !url.password;
  } catch { return false; }
}

export function hasCredentialQuery(value: string): boolean {
  try {
    const url = new URL(value);
    return [...url.searchParams.keys()].some(key => /token|secret|password|(?:^|[-_])key(?:$|[-_])|signature|credential|^auth$|^sig$|^x-amz-/i.test(key));
  } catch { return false; }
}

export function safeEmail(value: string): boolean {
  return value.length <= 254 && /^[A-Za-z0-9._+-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}$/.test(value) && !/[\r\n]/.test(value);
}

export function telephoneDigits(value: string): string | undefined {
  const stripped = value.trim();
  if (!/^\+?[\d ()-]+$/.test(stripped)) return undefined;
  const digits = stripped.replace(/[ ()-]/g, "");
  return /^\+?\d{7,15}$/.test(digits) ? digits : undefined;
}

export function safeHref(value: string): boolean {
  if (controls.test(value)) return false;
  if (safeHttps(value)) return !hasCredentialQuery(value);
  if (allowedLegacyHttp.has(value)) return true;
  if (value.startsWith("mailto:")) return safeEmail(value.slice(7)) && !/%(?:0a|0d)/i.test(value);
  if (value.startsWith("tel:")) return !!telephoneDigits(value.slice(4));
  return false;
}

export function isMediaSource(value: string): boolean {
  return isLocalAssetPath(value) || (safeHttps(value) && !hasCredentialQuery(value));
}

export function mailtoAddress(href: string): string | undefined {
  return href.startsWith("mailto:") && safeHref(href) ? href.slice(7) : undefined;
}

export function whatsappNumber(href: string): string | undefined {
  if (!safeHttps(href)) return undefined;
  const url = new URL(href);
  if (url.hostname !== "wa.me" || url.port || url.search || url.hash) return undefined;
  const number = url.pathname.slice(1);
  return /^\+?\d{7,15}$/.test(number) ? `+${number.replace(/^\+/, "")}` : undefined;
}

/** Preserve the approved number; wa.me requires digits without the plus. */
export function normalizeHref(href: string): string {
  if (!safeHref(href)) throw new Error("Unsafe link destination");
  const number = whatsappNumber(href);
  return number ? `https://wa.me/${number.slice(1)}` : href;
}

export function outboundAttributes(href: string): { target?: "_blank"; rel?: "noopener noreferrer" } {
  if (!safeHref(href)) throw new Error("Unsafe link destination");
  return href.startsWith("https:") || href.startsWith("http:") ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
