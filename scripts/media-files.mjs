import { createHash } from 'node:crypto';
import { readFile, lstat, readdir, mkdir, rename, rm, writeFile, mkdtemp, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sanitizeSvg } from './svg-safety.mjs';
import { isLocalAssetPath } from '../src/lib/urls.ts';

export const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const PUBLIC = path.join(ROOT,'public');
export const ORIGINALS = path.join(ROOT,'assets','originals');
export const IMPORTS = path.join(ROOT,'assets','imported');
export const TMP = path.join(ROOT,'.tmp');
export const MANIFEST = path.join(ROOT,'src','content','generated','media-manifest.json');
export const digest = data => createHash('sha256').update(data).digest('hex');
export const MAX_SOURCE_BYTES = 64 * 1024 * 1024;

/** Verify actual on-disk spelling even on Windows; refuse symlinks at each step. */
export async function exactFile(root, relative) {
  if (!relative || relative.split('/').some(part=>!part||part==='.'||part==='..'||/[\\\x00-\x1f]/.test(part))) throw new Error('Unsafe asset path');
  let current=root;
  const rootInfo=await lstat(root).catch(e=>{if(e.code==='ENOENT')return null;throw e;});
  if(!rootInfo)return null;
  if(rootInfo.isSymbolicLink()||!rootInfo.isDirectory())throw new Error('Unsafe asset root');
  const repo=await realpath(ROOT), resolvedRoot=await realpath(root);
  const rootRel=path.relative(repo,resolvedRoot);
  if(rootRel==='..'||rootRel.startsWith(`..${path.sep}`)||path.isAbsolute(rootRel))throw new Error('Asset root escaped the repository');
  const segments=relative.split('/');
  for(const [index,segment] of segments.entries()){
    const names=await readdir(current);
    if(!names.includes(segment)){
      if(names.some(name=>name.toLowerCase()===segment.toLowerCase()))throw new Error(`Case mismatch: ${relative} (segment ${segment})`);
      return null;
    }
    current=path.join(current,segment);
    const info=await lstat(current); if(info.isSymbolicLink())throw new Error(`Symbolic links are not permitted: ${relative}`);
    if(index!==segments.length-1&&!info.isDirectory())throw new Error(`Invalid asset directory: ${relative}`);
  }
  const info=await lstat(current); if(!info.isFile())throw new Error(`Not a regular file: ${relative}`);
  const actual=await realpath(current), fileRel=path.relative(resolvedRoot,actual);
  if(fileRel==='..'||fileRel.startsWith(`..${path.sep}`)||path.isAbsolute(fileRel))throw new Error('Asset escaped its root');
  if(info.size>MAX_SOURCE_BYTES)throw new Error(`Asset exceeds ${MAX_SOURCE_BYTES} bytes: ${relative}`);
  return current;
}
export async function localFile(source){
  if(!isLocalAssetPath(source))throw new Error('Unsafe local media path');
  const relative=source.slice(1);
  const privatePath=await exactFile(ORIGINALS,relative);
  const publicPath=await exactFile(PUBLIC,relative);
  if(privatePath&&publicPath)throw new Error(`Ambiguous private/public source: ${source}`);
  if(!privatePath&&!publicPath)throw new Error(`Missing asset: ${source}`);
  return {file:privatePath??publicPath,publicUrl:publicPath?source:undefined};
}
export function mediaFormat(bytes, extension){
  const ext=extension.toLowerCase();
  if(['.jpg','.jpeg'].includes(ext)&&bytes.subarray(0,3).equals(Buffer.from([0xff,0xd8,0xff])))return 'jpeg';
  if(ext==='.png'&&bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'png';
  if(ext==='.webp'&&bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')return 'webp';
  if(ext==='.avif'&&bytes.toString('ascii',4,8)==='ftyp'&&/avif|avis/.test(bytes.toString('ascii',8,48)))return 'avif';
  if(ext==='.mp4'&&bytes.toString('ascii',4,8)==='ftyp'&&!/avif|avis|heic|heix/.test(bytes.toString('ascii',8,12)))return 'mp4';
  if(ext==='.ico'&&bytes.length>=22&&bytes.readUInt16LE(0)===0&&bytes.readUInt16LE(2)===1&&bytes.readUInt16LE(4)>0)return 'ico';
  if(ext==='.svg'){sanitizeSvg(bytes);return 'svg';}
  throw new Error(`Unsupported or misleading file signature for ${ext}`);
}
export function icoDimensions(bytes){
  const count=bytes.readUInt16LE(4);if(count>256||6+16*count>bytes.length)throw new Error('Malformed ICO directory');
  let best={width:0,height:0};for(let i=0;i<count;i++){
    const pos=6+16*i, width=bytes[pos]||256,height=bytes[pos+1]||256,len=bytes.readUInt32LE(pos+8),offset=bytes.readUInt32LE(pos+12);
    if(!len||offset<6+16*count||offset+len>bytes.length)throw new Error('Malformed ICO image');
    if(width*height>best.width*best.height)best={width,height};
  }return best;
}
export async function readJson(file){return JSON.parse(await readFile(file,'utf8'));}
export async function optionalJson(file){try{return await readJson(file);}catch(e){if(e.code==='ENOENT')return null;throw e;}}
export async function atomicWrite(file,bytes){
  await mkdir(path.dirname(file),{recursive:true});await mkdir(TMP,{recursive:true});
  const temp=await mkdtemp(path.join(TMP,'write-'));
  try{const staged=path.join(temp,'file');await writeFile(staged,bytes);await rename(staged,file);}finally{await rm(temp,{recursive:true,force:true});}
}
export async function replaceDirectory(staged,destination){
  await mkdir(path.dirname(destination),{recursive:true});await mkdir(TMP,{recursive:true});
  const backup=await mkdtemp(path.join(TMP,'backup-')); const old=path.join(backup,'old');let moved=false;
  try{try{await rename(destination,old);moved=true;}catch(e){if(e.code!=='ENOENT')throw e;}await rename(staged,destination);}
  catch(e){if(moved)await rename(old,destination);throw e;}
  finally{await rm(backup,{recursive:true,force:true});}
}
export async function importedFile(source){
  const key=digest(source);const recordFile=await exactFile(IMPORTS,`${key}.json`);if(!recordFile)return null;
  const record=await readJson(recordFile);
  if(record.source!==source||record.approved!==true||typeof record.license!=='string'||!record.license.trim()||typeof record.attribution!=='string'||!record.attribution.trim()||!/^\.[a-z0-9]+$/.test(record.extension)||!/^([a-f0-9]{64})$/.test(record.sha256))throw new Error('Invalid approved media import record');
  const expected=`${key}-${record.sha256}${record.extension}`;
  if(record.filename!==expected)throw new Error('Invalid approved media import filename');
  const file=await exactFile(IMPORTS,expected);if(!file)throw new Error('Approved media import missing its source file');
  const bytes=await readFile(file);if(digest(bytes)!==record.sha256)throw new Error('Approved media import hash mismatch');
  return {file,bytes,record};
}
