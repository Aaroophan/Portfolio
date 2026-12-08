import sharp from 'sharp';
import { readFile, writeFile, mkdir, rm, mkdtemp } from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, PUBLIC, TMP, MANIFEST, digest, exactFile, localFile, mediaFormat, icoDimensions, importedFile, atomicWrite, replaceDirectory, optionalJson } from './media-files.mjs';
import { sanitizeSvg } from './svg-safety.mjs';
import { decodeIco } from './favicon.mjs';
import { MEDIA_POLICY_VERSION, mediaKey, fallbackAsset } from '../src/content/media.ts';
import { mediumThumbnailUrl } from '../src/lib/blog-media.ts';
import { skillLogoUrl } from '../src/lib/skill-media.ts';

// Increment the policy version when encoders, caps or variant rules change.
const widths = { portrait:[320,640,960], background:[640,1280,1920], logo:[64,128], icon:[64,128], card:[320,640,960], share:[640,1200], favicon:[32,64,128,180,192,256] };
const settings = { quality: { webp:82, avif:53, jpeg:82 }, video: { maxDimension:960, fps:24, crf:24, maxrate:'1500k', bufsize:'3000k' }, maxPixels:64_000_000, version:MEDIA_POLICY_VERSION };
const formatExt = {jpeg:'jpg',png:'png',webp:'webp',avif:'avif',ico:'ico',svg:'svg'};
const safeHash = /^[a-f0-9]{64}$/;
function fail(path,error){return new Error(`${path}: ${error instanceof Error?error.message:String(error)}`);}
function ff(command,args){return execFileSync(command,args,{cwd:ROOT,encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:180_000,maxBuffer:1024*1024,windowsHide:true});}
function toolsAvailable(){try{ff('ffmpeg',['-version']);ff('ffprobe',['-version']);return true;}catch{return false;}}
function probe(file){const info=JSON.parse(ff('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height,codec_name:format=duration','-of','json',file]));const video=info.streams?.[0];const duration=Number(info.format?.duration);if(!video?.width||!video?.height||!Number.isFinite(duration)||duration<=0||duration>180||video.width*video.height>settings.maxPixels)throw new Error('Invalid or oversized video (max 180 seconds)');return {width:video.width,height:video.height,duration};}
async function shaFile(url){const file=await exactFile(PUBLIC,url.slice(1));return file?digest(await readFile(file)):undefined;}
function assetUrls(asset){return [asset.src,asset.poster,asset.fallback,...(asset.variants??[]).map(v=>v.src),...(asset.posterVariants??[]).map(v=>v.src)].filter(Boolean);}
async function validCache(entry,fingerprint){
  if(!entry||entry.fingerprint!==fingerprint||!entry.asset||!entry.files||!Number.isFinite(entry.asset.width)||!Number.isFinite(entry.asset.height))return false;
  try{for(const url of assetUrls(entry.asset)){if(!Object.hasOwn(entry.files,url))return false;}
    for(const [url,hash] of Object.entries(entry.files)){
      if(!(/^\/media\/[a-f0-9]{64}\/[A-Za-z0-9_.-]+$/.test(url)||/^\/(images|icons)\/[A-Za-z0-9_.-]+$/.test(url))||!safeHash.test(hash)||await shaFile(url)!==hash)return false;
    }return true;
  }catch{return false;}
}
function localFallback(role){return role==='logo'||role==='icon'?{kind:'fallback',src:'/icons/logo-fallback.svg',width:128,height:128,variants:[]}:{...fallbackAsset};}
async function fallbackEntry(request,reason){
  const asset=localFallback(request.role);const file=await exactFile(PUBLIC,asset.src.slice(1));if(!file)throw new Error('Missing local media fallback');
  const hash=digest(await readFile(file));return {asset,fingerprint:digest(JSON.stringify([MEDIA_POLICY_VERSION,request.role,reason,hash])),files:{[asset.src]:hash},encoder:'local fallback'};
}
async function sourceFor(request){
  if(request.source===null)return null;
  if(request.source.startsWith('/')){const local=await localFile(request.source);return {...local,bytes:await readFile(local.file)};}
  const imported=await importedFile(request.source);return imported?{file:imported.file,bytes:imported.bytes}:null;
}
function newSharp(bytes){return sharp(bytes,{limitInputPixels:settings.maxPixels,failOn:'error',animated:false});}
async function raster(bytes,role,directory,baseUrl,prefix='w',forcePng=false){
  const metadata=await newSharp(bytes).metadata();
  if(!metadata.width||!metadata.height||metadata.width*metadata.height>settings.maxPixels)throw new Error('Invalid image dimensions');
  const rotated=[5,6,7,8].includes(metadata.orientation);
  const intrinsicWidth=rotated?metadata.height:metadata.width;
  const usePng=forcePng||metadata.hasAlpha||metadata.format==='svg'||role==='favicon';
  const requested=[...new Set(widths[role].map(w=>Math.min(w,intrinsicWidth)))];
  const variants=[];const files={};
  for(const width of requested){
    const formats=['webp',...(sharp.format.heif?.output?.buffer?['avif']:[]),usePng?'png':'jpeg'];
    for(const format of formats){
      let image=newSharp(bytes).rotate().resize({width,withoutEnlargement:true,fit:'inside'});
      if(format==='webp')image=image.webp({quality:settings.quality.webp,effort:4});
      else if(format==='avif')image=image.avif({quality:settings.quality.avif,effort:4});
      else if(format==='jpeg')image=image.jpeg({quality:settings.quality.jpeg,mozjpeg:true});
      else image=image.png({compressionLevel:9,adaptiveFiltering:true});
      const filename=`${prefix}${width}.${formatExt[format]}`;
      const {data,info}=await image.toBuffer({resolveWithObject:true});await writeFile(path.join(directory,filename),data);
      const src=`${baseUrl}/${filename}`;files[src]=digest(data);variants.push({src,format,width:info.width,height:info.height,bytes:data.length});
    }
  }
  const fallback=variants.filter(v=>v.format===(usePng?'png':'jpeg')).at(-1);
  if(!fallback)throw new Error('Missing image fallback');
  return {asset:{kind:'image',src:fallback.src,width:fallback.width,height:fallback.height,variants},files};
}
async function video(source,directory,baseUrl,role){
  const original=probe(source.file);const output=path.join(directory,'video.mp4');
  const max=settings.video.maxDimension;
  ff('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',source.file,'-map','0:v:0','-an','-sn','-dn','-vf',`scale=w='min(${max},iw)':h='min(${max},ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,fps=${settings.video.fps}`,'-c:v','libx264','-threads','2','-preset','medium','-crf',String(settings.video.crf),'-maxrate',settings.video.maxrate,'-bufsize',settings.video.bufsize,'-pix_fmt','yuv420p','-movflags','+faststart','-map_metadata','-1','-map_chapters','-1',output]);
  const encoded=probe(output);
  const posterPath=path.join(directory,'poster-input.png');
  ff('ffmpeg',['-hide_banner','-loglevel','error','-y','-ss',String(Math.min(0.5,original.duration/4)),'-i',output,'-frames:v','1','-threads','1',posterPath]);
  const poster=await raster(await readFile(posterPath),role,directory,baseUrl,'poster-w');await rm(posterPath);
  const src=`${baseUrl}/video.mp4`;const files={...poster.files,[src]:digest(await readFile(output))};
  return {asset:{kind:'video',src,width:encoded.width,height:encoded.height,duration:encoded.duration,variants:[],poster:poster.asset.src,posterVariants:poster.asset.variants,fallback:poster.asset.src},files};
}

/** Normal builds never download; only the explicit import command writes approved imports. */
export async function prepareMedia(requests){
  const previous=await optionalJson(MANIFEST);const old=previous?.version===MEDIA_POLICY_VERSION?previous.entries:{};
  const entries={};const generated=new Map();const warnings=[];let converted=0,reused=0;let ffAvailable;
  await mkdir(TMP,{recursive:true});
  async function prepareOne(request){
    const key=mediaKey(request.source,request.role);
    if(Object.hasOwn(entries,key))return entries[key];
    const source=await sourceFor(request);
    if(!source){
      const result=await fallbackEntry(request,'missing-optional-or-unapproved-remote');
      entries[key]=result;
      if(request.source!==null){
        // The manifest stays local-only. Normalization resolves approved remote
        // skill and blog images without making preparation depend on the network.
        if(request.role==='icon'&&skillLogoUrl(request.source))warnings.push(`${request.path}: no local copy; using skill logo CDN with error fallback`);
        else if(/^Blogs\.Articles\[\d+\]\.Image$/.test(request.path)&&mediumThumbnailUrl(request.source))warnings.push(`${request.path}: no local copy; using Medium thumbnail URL with error fallback`);
        else warnings.push(`${request.path}: external asset not imported; using local fallback`);
      }
      return result;
    }
    const ext=path.extname(source.file);const format=mediaFormat(source.bytes,ext);
    if(format==='ico'&&request.role!=='favicon')throw new Error('ICO is permitted only for the favicon');
    if(format==='mp4'&&!['background','portrait'].includes(request.role))throw new Error('Video is not supported for this media role');
    if(format==='mp4'&&!/^Hero\.(?:Backgrounds|Images)\[\d+\]$/.test(request.path))throw new Error('Video is allowed only in Hero.Backgrounds and Hero.Images');
    const sourceHash=digest(source.bytes);const fingerprint=digest(JSON.stringify([sourceHash,request.role,settings,widths[request.role],...(request.role==='favicon'?['issue4-icons-v1']:[])]));
    if(generated.has(fingerprint)){const result=generated.get(fingerprint);entries[key]=result;reused++;return result;}
    // Keep pre-generated video outputs portable; the encoder/tool version is recorded
    // as provenance, while the versioned conversion policy controls invalidation.
    const candidate=old?.[key]??Object.values(old??{}).find(e=>e.fingerprint===fingerprint);
    if(await validCache(candidate,fingerprint)){entries[key]=candidate;generated.set(fingerprint,candidate);reused++;return candidate;}
    if(format==='mp4'){
      ffAvailable??=toolsAvailable();
      if(!ffAvailable){
        // Do not publish the original MP4 or a broken video URL. Prefer the approved
        // still already referenced by this hero; a neutral local fallback is last resort.
        const still=request.posterSource;
        let result;
        if(still&&still!==request.source&&still.startsWith('/')&&!/\.mp4$/i.test(still)){
          const poster=await prepareOne({source:still,role:request.role,alt:'',path:`${request.path} (approved still fallback)`});
          result={...poster,fingerprint:digest(JSON.stringify([fingerprint,'poster-only',poster.fingerprint])),encoder:'FFmpeg unavailable; approved still'};
        }else result=await fallbackEntry(request,'FFmpeg unavailable');
        warnings.push(`${request.path}: FFmpeg/ffprobe unavailable; using still image (install both to generate video)`);entries[key]=result;return result;
      }
    }
    let result;
    const staging=await mkdtemp(path.join(TMP,'media-'));const baseUrl=`/media/${fingerprint}`;
    try{
      if(format==='mp4')result={...await video(source,staging,baseUrl,request.role),encoder:`${ff('ffmpeg',['-version']).split('\n')[0]}; sharp ${sharp.versions.sharp}`};
      else if(format==='ico'){
        const size=icoDimensions(source.bytes);
        const src=source.publicUrl??`${baseUrl}/icon.ico`;
        if(!source.publicUrl)await writeFile(path.join(staging,'icon.ico'),source.bytes);
        const icon={src,format:'ico',...size,bytes:source.bytes.length};
        const variants=[icon],files={[src]:sourceHash};
        const png=await decodeIco(source.bytes);
        if(png){
          const input=await newSharp(png).metadata();
          for(const width of [32,64,128,180,192,256].filter(w=>w<=Math.min(input.width,input.height))){
            const filename=`icon-${width}.png`;
            const data=await newSharp(png).resize(width,width,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).png({compressionLevel:9}).toBuffer();
            await writeFile(path.join(staging,filename),data);
            const url=`${baseUrl}/${filename}`;variants.push({src:url,format:'png',width,height:width,bytes:data.length});files[url]=digest(data);
          }
        }else warnings.push(`${request.path}: unsupported ICO encoding; retaining original favicon without PNG equivalents`);
        result={asset:{kind:'image',src,...size,variants},files,encoder:`original ICO; sharp ${sharp.versions.sharp} PNG derivatives`};
      }
      else result={...await raster(format==='svg'?sanitizeSvg(source.bytes):source.bytes,request.role,staging,baseUrl),encoder:`sharp ${sharp.versions.sharp}; libvips ${sharp.versions.vips}`};
      if(Object.keys(result.files).some(url=>url.startsWith(`${baseUrl}/`)))await replaceDirectory(staging,path.join(PUBLIC,'media',fingerprint));
    }finally{await rm(staging,{recursive:true,force:true});}
    const entry={...result,fingerprint,sourceHash};entries[key]=entry;generated.set(fingerprint,entry);converted++;return entry;
  }
  for(const request of requests){try{await prepareOne(request);}catch(error){throw fail(request.path,error);}}
  const manifest={version:MEDIA_POLICY_VERSION,entries};
  await atomicWrite(MANIFEST,JSON.stringify(manifest,null,2)+'\n');
  // Remove only previously manifest-owned directories that are no longer used.
  // Never delete arbitrary user-supplied files in public/media.
  const ownedDirs=records=>new Set(Object.values(records??{}).flatMap(entry=>Object.keys(entry.files??{})).map(url=>/^\/media\/([a-f0-9]{64})\//.exec(url)?.[1]).filter(Boolean));
  const retained=ownedDirs(entries);
  for(const directory of ownedDirs(previous?.entries))if(!retained.has(directory))await rm(path.join(PUBLIC,'media',directory),{recursive:true,force:true});
  return {manifest,converted,reused,warnings};
}
