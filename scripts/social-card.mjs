import path from 'node:path';
import { readFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import sharp from 'sharp';
import { ROOT, PUBLIC, TMP, digest, atomicWrite, replaceDirectory } from './media-files.mjs';
const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function lines(text, limit, max) {
  const words = String(text).trim().replace(/\s+/gu,' ').split(' ').flatMap(w => w.length > limit ? Array.from(w.matchAll(new RegExp(`.{1,${limit}}`,'gu')),m=>m[0]) : [w]);
  const result=[]; let line='';
  for(const word of words){if(line && (line+' '+word).length>limit){result.push(line);line=word;}else line+=(line?' ':'')+word;}
  if(line)result.push(line);return result.length>max?[...result.slice(0,max-1),result[max-1].slice(0,limit-1)+'\u2026']:result;
}
/** Derived local card, never a second authoring document. Use the approved prepared portrait. */
export async function prepareSocialCard(portfolio) {
  const {hero,site}=portfolio;
  const source=site.shareImage?.kind==='image' ? site.shareImage : site.profileImage;
  const variant=source.variants.filter(v=>['jpeg','png','webp','avif'].includes(v.format)).sort((a,b)=>Math.abs(a.width-640)-Math.abs(b.width-640))[0];
  let image;
  if(variant && /^\/media\/[a-f0-9]{64}\/[a-zA-Z0-9._-]+$/.test(variant.src)) {
    const bytes=await readFile(path.join(PUBLIC,variant.src.slice(1)));
    image=await sharp(bytes).resize(370,474,{fit:'contain',background:'#071b38'}).flatten({background:'#071b38'}).png().toBuffer();
  }
  const name=lines(hero.name,22,2), detail=lines(site.seo.description??hero.tagline,42,4);
  const text=(items,x,y,size,spacing,fill,weight='400')=>items.map((line,i)=>`<text x="${x}" y="${y+i*spacing}" font-family="sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${escape(line)}</text>`).join('');
  const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><pattern id="g" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#0f73ff" opacity=".15"/></pattern></defs><rect width="1200" height="630" fill="#000e23"/><rect width="1200" height="630" fill="url(#g)"/><rect x="49" y="48" width="1102" height="534" rx="24" fill="#071b38" stroke="#18467d"/><path d="M33 120V33H120M1080 33H1167V120M33 510V597H120M1080 597H1167V510" fill="none" stroke="#0f73ff" stroke-width="4"/><rect x="722" y="78" width="400" height="474" rx="14" fill="#000e23" stroke="#0f73ff" opacity=".8"/>${text(lines(site.brand,26,1),80,110,24,30,'#80b5ff','700')}${text(name,80,211,49,60,'#cfe3ff','700')}<path d="M80 294H678" stroke="#0f73ff" stroke-width="3"/>${text(detail,80,350,25,39,'#cfe3ff')}${text(['PORTFOLIO / CASE_FILE'],80,536,19,20,'#80b5ff')}${image?'':text(['PORTFOLIO'],806,325,34,40,'#80b5ff','700')}</svg>`);
  const bytes=await sharp(svg).composite(image?[{input:image,top:78,left:737}]:[]).jpeg({quality:84,mozjpeg:true}).toBuffer();
  const hash=digest(bytes), filename=`${hash}.jpg`, descriptor={src:`/share/${filename}`,width:1200,height:630,alt:`${hero.name} - ${site.brand}`,bytes:bytes.length,sha256:hash};
  await mkdir(TMP,{recursive:true}); const staged=await mkdtemp(path.join(TMP,'social-'));
  try{await atomicWrite(path.join(staged,filename),bytes);await replaceDirectory(staged,path.join(PUBLIC,'share'));await atomicWrite(path.join(ROOT,'src/content/generated/social-card.json'),JSON.stringify(descriptor,null,2)+'\n');}finally{await rm(staged,{recursive:true,force:true});}
  return descriptor;
}
