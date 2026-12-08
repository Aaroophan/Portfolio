import https from 'node:https';
import { lookup } from 'node:dns/promises';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { safeHttps, hasCredentialQuery } from '../src/lib/urls.ts';
import { canonicalArticleUrl } from '../src/lib/article-url.ts';
import { parsePortfolio } from '../src/content/schema.ts';
import { collectMediaRequests } from '../src/content/normalize.ts';
import { ROOT, atomicWrite } from './media-files.mjs';

const HOSTS = new Set(['medium.com', 'www.medium.com']);
const IMAGE_HOSTS = new Set(['cdn-images-1.medium.com', 'cdn-images-2.medium.com', 'miro.medium.com']);
const MAX_BYTES = 4 * 1024 * 1024, TIMEOUT = 20_000, MAX_REDIRECTS = 3;
function feedTarget(href) {
  if (!safeHttps(href) || hasCredentialQuery(href)) throw new Error('Expected a credential-free HTTPS Medium RSS URL');
  const url = new URL(href);
  if (!HOSTS.has(url.hostname) || url.port || url.hash || url.search || !/^\/feed\/@[A-Za-z0-9_.-]+\/?$/.test(url.pathname)) throw new Error('Only approved Medium author feed paths are supported');
  return url;
}
function publicIPv4(ip) {
  const octets = ip.split('.').map(Number);
  if (octets.length !== 4 || octets.some(v => !Number.isInteger(v) || v < 0 || v > 255)) return false;
  const [a,b,c] = octets;
  return !(a===0 || a===10 || a===127 || a>=224 || (a===100&&b>=64&&b<=127) || (a===169&&b===254) || (a===172&&b>=16&&b<=31) || (a===192&&[0,168].includes(b)) || (a===192&&b===88&&c===99) || (a===198&&[18,19].includes(b)) || (a===198&&b===51&&c===100) || (a===203&&b===0&&c===113));
}
function beforeDeadline(promise, deadline) {
  return new Promise((resolve,reject) => {
    const timer = setTimeout(() => reject(new Error('RSS request timed out')), Math.max(1, deadline-Date.now()));
    promise.then(value=>{clearTimeout(timer);resolve(value);}, error=>{clearTimeout(timer);reject(error);});
  });
}
async function downloadFeed(href, account, deadline, redirects=0) {
  const url = feedTarget(href);
  if (url.pathname.replace(/\/$/, '').toLowerCase() !== account) throw new Error('RSS redirect changed the approved author');
  const addresses = await beforeDeadline(lookup(url.hostname, {all:true, family:4}), deadline);
  if (!addresses.length || addresses.some(record => !publicIPv4(record.address))) throw new Error('Medium feed did not resolve exclusively to public addresses');
  const address = addresses[0].address;
  const response = await new Promise((resolve, reject) => {
    const remaining = deadline - Date.now();
    if (remaining <= 0) { reject(new Error('RSS request timed out')); return; }
    const req = https.request(url, { agent:false, family:4, autoSelectFamily:false, lookup:(_host, options, callback)=>{if(options.all)callback(null,[{address,family:4}]);else callback(null,address,4);}, headers:{ Accept:'application/rss+xml,application/xml,text/xml', 'Accept-Encoding':'identity', 'User-Agent':'Portfolio RSS snapshot importer/1' } }, res => {
      const code=res.statusCode??0;
      if ([301,302,303,307,308].includes(code)) {
        const location=res.headers.location;res.destroy();
        if (!location) { reject(new Error('Redirect without destination'));return; }
        try { resolve({ redirect:new URL(location,url).href }); } catch(error) { reject(error); } return;
      }
      const type=(res.headers['content-type']??'').split(';')[0].trim().toLowerCase();
      if (code!==200 || !['application/rss+xml','application/xml','text/xml','application/rdf+xml'].includes(type) || Number(res.headers['content-length']??0)>MAX_BYTES || (res.headers['content-encoding']&&res.headers['content-encoding']!=='identity')) {
        res.destroy();reject(new Error(`RSS response rejected (HTTP ${code}; expected bounded, uncompressed XML)`));return;
      }
      let size=0;const chunks=[];
      res.on('data',chunk=>{size+=chunk.length;if(size>MAX_BYTES){req.destroy(new Error('RSS response exceeds 4 MiB'));res.destroy();return;}chunks.push(chunk);});
      res.on('end',()=>resolve({bytes:Buffer.concat(chunks)}));res.on('aborted',()=>reject(new Error('RSS response interrupted')));res.on('error',reject);
    });
    const timer=setTimeout(()=>req.destroy(new Error('RSS request timed out')),remaining);
    req.on('close',()=>clearTimeout(timer));req.on('error',reject);req.end();
  });
  if(response.redirect){if(redirects>=MAX_REDIRECTS)throw new Error('Too many RSS redirects');return downloadFeed(response.redirect,account,deadline,redirects+1);}
  return response.bytes;
}
function parseRss(bytes) {
  const configured=process.env.PORTFOLIO_PYTHON;
  const command=configured||(process.platform==='win32'?'py':'python3');
  const args=[...(!configured&&process.platform==='win32'?['-3']:[]),path.join(ROOT,'scripts','parse-blog-feed.py')];
  const result=spawnSync(command,args,{input:bytes,encoding:'utf8',timeout:10_000,maxBuffer:4*1024*1024,windowsHide:true,shell:false});
  if(result.error)throw new Error(`RSS parser requires Python 3.10+ (set PORTFOLIO_PYTHON to its executable if needed): ${result.error.message}`);
  if(result.status!==0)throw new Error(result.stderr.trim()||'RSS parser failed');
  return JSON.parse(result.stdout);
}
function approvedImage(href) {
  if (!href || !safeHttps(href) || hasCredentialQuery(href)) return false;
  const url=new URL(href);return IMAGE_HOSTS.has(url.hostname)&&!url.port&&!url.hash;
}
function mergeArticles(existing, incoming) {
  const keys=new Set(existing.map(article=>canonicalArticleUrl(article.Href)));
  const added=[];
  for(const article of incoming){
    const key=canonicalArticleUrl(article.Href);
    if(keys.has(key))continue;
    keys.add(key);
    const record={Id:`article-${createHash('sha256').update(key).digest('hex').slice(0,20)}`,Title:article.Title,Href:key,Description:article.Description,PublishedAt:article.PublishedAt};
    if(approvedImage(article.Image)){record.Image=article.Image;if(article.ImageAlt)record.ImageAlt=article.ImageAlt;}
    if(article.Categories?.length)record.Categories=article.Categories;
    added.push(record);
  }
  return added;
}
try {
  const {values}=parseArgs({options:{apply:{type:'boolean'},help:{type:'boolean'}},strict:true});
  if(values.help){console.log('npm run refresh:blog           # preview only\nnpm run refresh:blog -- --apply  # fetch, validate, merge and write the approved snapshot');}
  else {
    const file=path.join(ROOT,'portfolio.json');
    const original=await readFile(file,'utf8');
    const raw=JSON.parse(original);const input=parsePortfolio(raw);
    const target=feedTarget(input.Blogs.RSS);
    const bytes=await downloadFeed(target.href,target.pathname.replace(/\/$/,'').toLowerCase(),Date.now()+TIMEOUT);
    const incoming=parseRss(bytes);
    const added=mergeArticles(raw.Blogs.Articles??[],incoming);
    const updated={...raw,Blogs:{...raw.Blogs,Articles:[...(raw.Blogs.Articles??[]),...added],RefreshedAt:new Date().toISOString()}};
    // Full schema and identity/lane validation before the original file can change.
    collectMediaRequests(parsePortfolio(updated));
    console.log(`${incoming.length} feed records; ${added.length} new; ${(raw.Blogs.Articles??[]).length} existing retained.`);
    for(const article of added)console.log(`${article.PublishedAt.slice(0,10)}  ${article.Title}\n  ${article.Href}${article.Image?'\n  Candidate thumbnail: '+article.Image:''}`);
    if(values.apply){
      if(await readFile(file,'utf8')!==original)throw new Error('portfolio.json changed during refresh; rerun to avoid overwriting edits');
      const indent=original.match(/\r?\n([ \t]+)"/)?.[1]??'  ';
      const newline=original.includes('\r\n')?'\r\n':'\n';
      const rendered=JSON.stringify(updated,null,indent).replace(/\n/g,newline)+(original.endsWith('\n')?newline:'');
      await atomicWrite(file,rendered);
      console.log('Snapshot saved in portfolio.json. Restart dev or run npm run prepare:portfolio before building. Medium thumbnails can render directly; optional approved imports generate local variants.');
    }else console.log('Preview only; portfolio.json unchanged. Add --apply when ready to accept the feed snapshot.');
  }
}catch(error){console.error(`Blog refresh failed: ${error instanceof Error?error.message:String(error)}. Existing snapshot was not replaced.`);process.exitCode=1;}
