/** Shared by the final export and local preview. Only explicitly approved runtime origins. */
import { skillLogoCspSources } from "../src/lib/skill-media.ts";
export const securityHeaders = Object.freeze({
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'strict-origin-when-cross-origin',
  'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  'X-Frame-Options':'DENY',
  // frame-ancestors is only enforced in a response header. Other directives are per-document CSP meta.
  'Content-Security-Policy':"frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
});
export const immutablePath = pathname => /^\/(?:_next\/static\/|media\/[a-f0-9]{64}\/|share\/[a-f0-9]{64}\.jpg$)/.test(pathname);
export const cacheControl = pathname => immutablePath(pathname)?'public, max-age=31536000, immutable':'public, max-age=0, must-revalidate';
export function documentPolicy(hashes, liveBlog, analytics = false) {
  const inline = [...new Set(hashes)].sort().join(' ');
  return ["default-src 'self'",`script-src 'self'${inline?' '+inline:''}${analytics?' https://www.googletagmanager.com':''}`,"script-src-attr 'none'", "style-src 'self' 'unsafe-inline'", "font-src 'self'", `img-src 'self' data: blob: https://cdn-images-1.medium.com https://cdn-images-2.medium.com https://miro.medium.com ${skillLogoCspSources.join(" ")}${analytics?" https://www.googletagmanager.com https://*.google-analytics.com https://google-analytics.com":""}`, "media-src 'self'", `connect-src 'self'${liveBlog?' https://api.rss2json.com':''}${analytics?' https://www.googletagmanager.com https://*.google-analytics.com https://google-analytics.com https://*.google.com':''}`, "worker-src 'self' blob:", "object-src 'none'", "frame-src 'none'", "base-uri 'none'", "form-action 'self' mailto:"].join('; ');
}
/** Cloudflare Pages _headers: use a short global header and per-document hash CSP in HTML
 * to avoid the provider's 2000-character header-line limit. No wildcard SPA fallback. */
export function pagesHeaders({indexable,origin}) {
  const lines=['/*',...Object.entries(securityHeaders).map(([k,v])=>`  ${k}: ${v}`)];
  if(!indexable)lines.push('  X-Robots-Tag: noindex, nofollow');
  // Do not emit a global cache header that would conflict with more specific rules.
  lines.push('','/_next/static/*','  Cache-Control: public, max-age=31536000, immutable','','/media/*','  Cache-Control: public, max-age=31536000, immutable','','/share/*','  Cache-Control: public, max-age=31536000, immutable');
  // All non-fingerprinted assets use the host's default revalidation behavior.
  lines.push('','https://:project.pages.dev/*','  X-Robots-Tag: noindex, nofollow','','https://:version.:project.pages.dev/*','  X-Robots-Tag: noindex, nofollow');
  if(indexable && origin)lines.push('',`${origin}/*`,'  Strict-Transport-Security: max-age=31536000');
  lines.push('','/404.html','  X-Robots-Tag: noindex, nofollow');
  return lines.join('\n')+'\n';
}
