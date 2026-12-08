import https from 'node:https';
import { lookup } from 'node:dns/promises';
import path from 'node:path';
import { parseArgs } from 'node:util';
import sharp from 'sharp';
import { parsePortfolio } from '../src/content/schema.ts';
import { collectMediaRequests } from '../src/content/normalize.ts';
import { safeHttps, hasCredentialQuery } from '../src/lib/urls.ts';
import { ROOT, IMPORTS, digest, mediaFormat, readJson, atomicWrite } from './media-files.mjs';
import { sanitizeSvg } from './svg-safety.mjs';

// Explicit hosts only. New providers require review of both URL and license.
const hosts=new Set(['lh3.googleusercontent.com','eldulabs.com','www.eldulabs.com','firebasestorage.googleapis.com','cdn.jsdelivr.net','cdn.simpleicons.org','cdn-images-1.medium.com','cdn-images-2.medium.com','miro.medium.com']);
const allowedTypes=new Map([['image/jpeg','.jpg'],['image/png','.png'],['image/webp','.webp'],['image/avif','.avif'],['image/svg+xml','.svg']]);
const maxBytes=5*1024*1024, totalTimeout=15_000, maxRedirects=3;
function publicIPv4(ip){
  const parts=ip.split('.').map(Number);if(parts.length!==4||parts.some(n=>!Number.isInteger(n)||n<0||n>255))return false;
  const [a,b,c]=parts;
  return !(a===0||a===10||a===127||a>=224||(a===100&&b>=64&&b<=127)||(a===169&&b===254)||(a===172&&b>=16&&b<=31)||(a===192&&[0,168].includes(b))||(a===192&&b===88&&c===99)||(a===198&&[18,19].includes(b))||(a===198&&b===51&&c===100)||(a===203&&b===0&&c===113));
}
function validateTarget(href){
  if(!safeHttps(href)||hasCredentialQuery(href))throw new Error('Only credential-free HTTPS image sources are allowed');
  const url=new URL(href);if(!hosts.has(url.hostname)||url.port||url.hash)throw new Error('Unapproved media host, port or fragment');
  if(url.hostname==='cdn.jsdelivr.net'&&!url.pathname.startsWith('/gh/devicons/devicon/'))throw new Error('Unapproved jsDelivr repository');
  return url;
}
function deadlinePromise(promise,deadline){return new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('Media request timed out')),Math.max(1,deadline-Date.now()));promise.then(v=>{clearTimeout(timeout);resolve(v);},e=>{clearTimeout(timeout);reject(e);});});}
async function download(href,deadline,redirects=0){
  const url=validateTarget(href);const records=await deadlinePromise(lookup(url.hostname,{all:true,family:4}),deadline);
  if(!records.length||records.some(r=>!publicIPv4(r.address)))throw new Error('Media host did not resolve exclusively to public IPv4 addresses');
  const address=records[0].address;
  // Connect to the checked address, preserving TLS SNI/hostname validation.
  // Do not re-resolve at connect time or follow redirects automatically.
  const response=await new Promise((resolve,reject)=>{
    const remaining=deadline-Date.now();if(remaining<=0){reject(new Error('Media request timed out'));return;}
    const request=https.request(url,{method:'GET',agent:false,family:4,autoSelectFamily:false,lookup:(_hostname,options,callback)=>{if(options.all)callback(null,[{address,family:4}]);else callback(null,address,4);},headers:{Accept:'image/png,image/jpeg,image/webp,image/avif,image/svg+xml', 'User-Agent':'Portfolio media importer/1', 'Accept-Encoding':'identity'}},res=>{
      const status=res.statusCode??0;
      if([301,302,303,307,308].includes(status)){const location=res.headers.location;res.destroy();if(!location){reject(new Error('Redirect without destination'));return;}resolve({redirect:new URL(location,url).href});return;}
      if(status!==200){res.destroy();reject(new Error(`Media server returned HTTP ${status}`));return;}
      const type=(res.headers['content-type']??'').split(';')[0].trim().toLowerCase();
      if(!allowedTypes.has(type)||Number(res.headers['content-length']??0)>maxBytes||(res.headers['content-encoding']&&res.headers['content-encoding']!=='identity')){res.destroy();reject(new Error('Unsupported response content type, encoding or size'));return;}
      const chunks=[];let size=0;
      res.on('data',chunk=>{size+=chunk.length;if(size>maxBytes){request.destroy(new Error('Media response exceeds 5 MiB'));res.destroy();return;}chunks.push(chunk);});
      res.on('end',()=>resolve({bytes:Buffer.concat(chunks),type,finalUrl:url.href}));res.on('aborted',()=>reject(new Error('Media response interrupted')));res.on('error',reject);
    });
    const timer=setTimeout(()=>request.destroy(new Error('Media request timed out')),remaining);
    request.on('close',()=>clearTimeout(timer));request.on('error',reject);request.end();
  });
  if(response.redirect){if(redirects>=maxRedirects)throw new Error('Too many redirects');return download(response.redirect,deadline,redirects+1);}
  return response;
}

try{
  const {values}=parseArgs({options:{source:{type:'string'},license:{type:'string'},attribution:{type:'string'},approved:{type:'boolean'},help:{type:'boolean'}},strict:true});
  if(values.help){console.log('npm run import:media -- --source "https://..." --license "SPDX or permission record" --attribution "Creator / provenance" --approved');}
  else {
    if(!values.approved||!values.source||!values.license?.trim()||!values.attribution?.trim())throw new Error('Explicit --approved, --source, --license and --attribution are required');
    const input=parsePortfolio(await readJson(path.join(ROOT,'portfolio.json')));
    if(!collectMediaRequests(input).some(r=>r.source===values.source))throw new Error('Source must be an actual referenced portfolio media URL');
    const response=await download(values.source,Date.now()+totalTimeout);const extension=allowedTypes.get(response.type);
    const format=mediaFormat(response.bytes,extension);
    const bytes=format==='svg'?sanitizeSvg(response.bytes):response.bytes;
    // Fully decode the image after validation, before recording approval.
    const meta=await sharp(bytes,{limitInputPixels:64_000_000,failOn:'error',animated:false}).metadata();
    if(!meta.width||!meta.height||meta.width*meta.height>64_000_000)throw new Error('Invalid image dimensions');
    await sharp(bytes,{limitInputPixels:64_000_000,failOn:'error',animated:false}).resize({width:128,height:128,fit:'inside',withoutEnlargement:true}).toBuffer();
    const key=digest(values.source);const sha256=digest(bytes);
    // A hash-specific blob plus atomic provenance record means the prior approved
    // import remains valid if a new download is interrupted.
    const filename=`${key}-${sha256}${extension}`;
    const record={source:values.source,finalUrl:response.finalUrl,approved:true,license:values.license,attribution:values.attribution,retrievedAt:new Date().toISOString(),extension,filename,sha256};
    await atomicWrite(path.join(IMPORTS,filename),bytes);
    await atomicWrite(path.join(IMPORTS,`${key}.json`),JSON.stringify(record,null,2)+'\n');
    console.log(`Approved image stored in assets/imported/${filename}. Run npm run prepare:portfolio.`);
  }
}catch(error){console.error(`Import failed: ${error instanceof Error?error.message:String(error)}`);process.exitCode=1;}
