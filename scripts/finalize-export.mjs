import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir, lstat, mkdir, rm } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { SECTION_ROUTES, sectionHref } from '../src/lib/routes.ts';
import { documentPolicy, pagesHeaders } from './static-policy.mjs';
const ROOT=fileURLToPath(new URL('../',import.meta.url)), OUT=path.join(ROOT,'out');
const readJson=async file=>JSON.parse(await readFile(path.join(ROOT,file),'utf8'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const cspHash=body=>`'sha256-${createHash('sha256').update(body.replace(/\r\n?/g,'\n')).digest('base64')}'`;
async function walk(dir){const list=[];for(const entry of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isSymbolicLink())throw new Error('Symbolic link in export: '+file);if(entry.isDirectory())list.push(...await walk(file));else if(entry.isFile())list.push(file);else throw new Error('Unexpected export file: '+file);}return list;}
function exportPath(file){return path.relative(OUT,file).split(path.sep).join('/');}
const escapedAttr=value=>value.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
// Next writes plain script tags and escapes literal '<' in serialized RSC strings.
// Hash exact HTML parser script text (including whitespace), not a re-serialized DOM.
function secureHtml(html,liveBlog,is404,analytics){
  if(/<meta\b[^>]*http-equiv\s*=\s*["']?content-security-policy/i.test(html))throw new Error('Unexpected existing CSP meta in fresh export');
  if(is404){html=html.replace(/<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>/gi,'').replace(/<meta\b[^>]*name\s*=\s*["'](?:robots|googlebot)["'][^>]*>/gi,'').replace(/<meta\b[^>]*property\s*=\s*["']og:url["'][^>]*>/gi,'').replace(/<title>[^<]*<\/title>/i,'<title>Page not found</title>');}
  const hashes=[];
  for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){
    const [,attrs,body]=match;
    if(/(?:^|\s)src\s*=/i.test(attrs))continue;
    if(body)hashes.push(cspHash(body));
  }
  if(!/<head(?:\s[^>]*)?>/i.test(html))throw new Error('Missing HTML head');
  const csp=`<meta http-equiv="Content-Security-Policy" content="${escapedAttr(documentPolicy(hashes,liveBlog,analytics))}">${is404?'<meta name="robots" content="noindex,nofollow"><meta name="googlebot" content="noindex,nofollow">':''}`;
  // Keep the charset declaration early (HTML requires it within the first 1024 bytes).
  const headStart=/<head(?:\s[^>]*)?>\s*(?:<meta\s+charset=["'][^"']+["'][^>]*>\s*)?/i;
  return html.replace(headStart,head=>head+csp);
}
function gitCommit(){try{return execFileSync('git',['rev-parse','HEAD'],{cwd:ROOT,stdio:['ignore','pipe','ignore'],encoding:'utf8'}).trim();}catch{return process.env.GITHUB_SHA??null;}}
export async function finalizeExport(){
  const raw=await readJson('portfolio.json'), manifest=await readJson('src/content/generated/media-manifest.json'), social=await readJson('src/content/generated/social-card.json');
  const indexable=raw.Site.OriginApproved===true&&process.env.PORTFOLIO_RELEASE==='production';
  const slug=raw.User.PortfolioURL, origin=indexable?new URL(raw.Site.Origin).origin:undefined;
  const routes=['/',...SECTION_ROUTES.map(route=>sectionHref(slug,route.key)),`/${slug}/Reference/`];
  const required=[...routes.map(route=>route.slice(1)+'index.html'),'404.html','robots.txt','sitemap.xml','manifest.webmanifest',social.src.slice(1)];
  for(const file of required){const info=await lstat(path.join(OUT,file)).catch(()=>null);if(!info?.isFile())throw new Error('Static export missing '+file);}
  const analytics=indexable&&/<html\b[^>]*data-analytics-enabled="true"/i.test(await readFile(path.join(OUT,'index.html'),'utf8'));
  const robots=await readFile(path.join(OUT,'robots.txt'),'utf8');
  const sitemap=await readFile(path.join(OUT,'sitemap.xml'),'utf8');
  const canonicalUrls=SECTION_ROUTES.map(route=>new URL(sectionHref(slug,route.key),raw.Site.Origin).href);
  const sitemapUrls=[...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(match=>match[1].trim());
  if(indexable){
    if(!/^Allow:\s*\/\s*$/mi.test(robots)||/^Disallow:\s*\/\s*$/mi.test(robots)||!robots.includes(new URL('/sitemap.xml',origin).href))throw new Error('Indexable export has incorrect robots.txt');
    if(sitemapUrls.length!==canonicalUrls.length||canonicalUrls.some(url=>!sitemapUrls.includes(url)))throw new Error('Indexable sitemap must contain exactly the canonical routes');
  }else if(!/^Disallow:\s*\/\s*$/mi.test(robots)||sitemapUrls.length)throw new Error('Preview export must retain blocked crawling and empty sitemap');
  const canonicalByFile=new Map(routes.map(route=>[route.slice(1)+'index.html',new URL(route==='/'?sectionHref(slug,'home'):route===`/${slug}/Reference/`?sectionHref(slug,'references'):route,raw.Site.Origin).href]));
  const files=await walk(OUT);const pages=[];const warnings=[];
  const allowedPublic=new Set(['theme-init.js','icons/media-fallback.svg','icons/logo-fallback.svg','scenes/blueprint-core.svg','scenes/contact-globe.svg',social.src.slice(1)]);
  for(const entry of Object.values(manifest.entries)){
    const asset=entry.asset;
    for(const src of [asset.src,asset.poster,asset.fallback,...(asset.variants??[]).map(v=>v.src),...(asset.posterVariants??[]).map(v=>v.src)])if(typeof src==='string'&&src.startsWith('/'))allowedPublic.add(src.slice(1));
  }
  for(const file of await walk(path.join(ROOT,'public'))){
    const rel=path.relative(path.join(ROOT,'public'),file).split(path.sep).join('/');
    if(rel.endsWith('/.gitkeep')||rel==='.gitkeep')continue;
    if(!allowedPublic.has(rel))throw new Error('Unapproved public file: '+rel);
  }
  // No source files, raw content, secret artifacts, sourcemaps or original asset trees in publication.
  for(const file of files){const rel=exportPath(file);if(/(?:^|\/)(?:\.env(?:\.|$)|portfolio\.json$|package(?:-lock)?\.json$|\.git(?:\/|$)|\.github(?:\/|$)|assets(?:\/|$)|node_modules(?:\/|$))/i.test(rel))throw new Error('Forbidden source/private file in export: '+rel);
    if(rel.endsWith('.map')||rel.endsWith('/.gitkeep')||rel==='.gitkeep'){await rm(file);continue;}
    if(rel.startsWith('images/')&&!allowedPublic.has(rel))throw new Error('Unapproved original media in export: '+rel);
    if(!rel.endsWith('.html'))continue;
    const original=await readFile(file,'utf8');
    const is404=rel==='404.html'||rel.includes('_not-found');
    if(canonicalByFile.has(rel)){
      const robotsMeta=original.match(/<meta\b[^>]*name="robots"[^>]*content="([^"]*)"[^>]*>/i)?.[1];
      const hasNoindex=/(?:^|[\s,])noindex(?:$|[\s,])/i.test(robotsMeta??'');
      if(!robotsMeta||hasNoindex===indexable)throw new Error('Unexpected robots metadata in '+rel);
      if(!/<title>[^<]+<\/title>/i.test(original)||!/<meta\b[^>]*name="description"[^>]*content="[^"]+"/i.test(original))throw new Error('Missing SEO title/description in '+rel);
      const canonical=original.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]*)"[^>]*>/i)?.[1];
      if(raw.Site.OriginApproved&&canonical!==canonicalByFile.get(rel))throw new Error('Incorrect canonical URL in '+rel);
      if(/<html\b[^>]*data-analytics-enabled="true"/i.test(original)!==analytics)throw new Error('Unexpected analytics configuration in '+rel);
    }
    const html=secureHtml(original,raw.Blogs.LiveRefresh!==false,is404,analytics);
    await writeFile(file,html);
    const refs=new Set([...original.matchAll(/<script\b[^>]*\bsrc=["'](\/_next\/static\/[^"']+\.js(?:\?[^"']*)?)["']/gi)].map(m=>m[1].split('?')[0]));
    let jsGzip=0;for(const ref of refs){const bytes=await readFile(path.join(OUT,ref.slice(1)));jsGzip+=gzipSync(bytes).length;}
    const htmlGzip=gzipSync(html).length;
    pages.push({file:rel,htmlGzip,initialScriptGzip:jsGzip,scriptFiles:refs.size});
    if(jsGzip>350*1024)warnings.push(`${rel}: initial script tags total ${Math.round(jsGzip/1024)} KiB gzip (target 350 KiB; dynamic imports excluded)`);
  }
  // Reject stale, unmanifested binary files from an overlay extraction and verify publication bytes.
  const expectedMedia=new Map();
  for(const entry of Object.values(manifest.entries))for(const [src,checksum] of Object.entries(entry.files??{}))expectedMedia.set(src.slice(1),checksum);
  for(const [rel,checksum] of expectedMedia){if(hash(await readFile(path.join(OUT,rel)))!==checksum)throw new Error('Exported media hash mismatch: '+rel);}
  for(const file of await walk(OUT)){const rel=exportPath(file);if(rel.startsWith('media/')&&!expectedMedia.has(rel))throw new Error('Unmanifested media in export: '+rel);if(rel.startsWith('share/')&&rel!==social.src.slice(1))throw new Error('Unexpected social media file: '+rel);}
  // Manifest and card dimensions/bytes are checked during preparation; verify exact card bytes here.
  const card=await readFile(path.join(OUT,social.src.slice(1)));if(hash(card)!==social.sha256)throw new Error('Social preview hash mismatch');
  await writeFile(path.join(OUT,'_headers'),pagesHeaders({indexable,origin}));
  const published=await walk(OUT);
  let bytes=0;for(const file of published)bytes+=(await lstat(file)).size;
  const firstBackground=manifest.entries[JSON.stringify(['background',raw.Hero.Backgrounds[0]])]?.asset;
  const firstVariants=firstBackground?.kind==='video'?firstBackground.posterVariants:firstBackground?.variants;
  const firstHeroImages=(firstVariants??[]).map(v=>({format:v.format,width:v.width,bytes:v.bytes}));
  const videos=Object.values(manifest.entries).filter(e=>e.asset.kind==='video').map(e=>e.asset.src);
  const videoSizes=await Promise.all([...new Set(videos)].map(async src=>({src,bytes:(await lstat(path.join(OUT,src.slice(1)))).size})));
  for(const video of videoSizes)if(video.bytes>2*1024*1024)warnings.push(`${video.src}: exceeds 2 MiB video budget`);
  const report={schemaVersion:1,commit:gitCommit(),contentSha256:hash(await readFile(path.join(ROOT,'portfolio.json'))),lockSha256:hash(await readFile(path.join(ROOT,'package-lock.json'))),indexable,analytics,origin:origin??null,routes,files:published.length,bytes,firstHeroImages,videoSizes,pages,warnings};
  await mkdir(path.join(ROOT,'.release'),{recursive:true});
  await writeFile(path.join(ROOT,'.release','build-report.json'),JSON.stringify(report,null,2)+'\n');
  console.log(`Static export: ${routes.length} route documents + 404; ${published.length} files; ${(bytes/1048576).toFixed(1)} MiB. Indexing ${indexable?'enabled':'disabled'}.`);
  for(const warning of warnings)console.warn(warning);
  console.log('Build report: .release/build-report.json (not published).');
  return report;
}
