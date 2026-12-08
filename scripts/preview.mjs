import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createReadStream } from 'node:fs';
import { stat, realpath } from 'node:fs/promises';
import { securityHeaders, cacheControl } from './static-policy.mjs';
const OUT=await realpath(fileURLToPath(new URL('../out/',import.meta.url))).catch(()=>{console.error('No export found. Run npm run build first.');process.exit(1);});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.txt':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.avif':'image/avif','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2','.woff':'font/woff','.mp4':'video/mp4','.webm':'video/webm','.wasm':'application/wasm','.rsc':'text/x-component; charset=utf-8'};
async function locate(pathname){
  if(!pathname.startsWith('/')||pathname.includes('\\')||/[\x00-\x1f]/.test(pathname)||pathname.split('/').some(part=>part.startsWith('.'))||pathname==='/_headers')return null;
  const file=path.join(OUT,pathname),safe=await realpath(file).catch(()=>null);
  if(!safe||!(safe===OUT||safe.startsWith(OUT+path.sep)))return null;
  const info=await stat(safe);if(info.isDirectory()){
    const index=await realpath(path.join(safe,'index.html')).catch(()=>null);if(!index||!index.startsWith(OUT+path.sep))return null;const st=await stat(index);return st.isFile()?{file:index,info:st,redirect:!pathname.endsWith('/')}:null;
  }
  return info.isFile()?{file:safe,info,redirect:false}:null;
}
http.createServer(async(req,res)=>{
  try{
    if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
    const raw=req.url??'/';const [rawPath]=raw.split('?');
    // Reject encoded traversal before URL normalizes it, and reject scheme-relative requests.
    if(rawPath.startsWith('//')||/%(?:2f|5c|00)/i.test(rawPath)) {res.writeHead(400).end();return;}
    const pathname=decodeURIComponent(rawPath);
    let found=await locate(pathname);let status=200;
    if(!found){found=await locate('/404.html');status=404;}
    if(!found){res.writeHead(404,securityHeaders).end('Not found');return;}
    if(found.redirect){res.writeHead(308,{...securityHeaders,Location:encodeURI(pathname)+'/'+(raw.includes('?')?'?'+raw.split('?').slice(1).join('?'):'')}).end();return;}
    const {file,info}=found;const size=info.size;
    const headers={...securityHeaders,'X-Robots-Tag':'noindex, nofollow','Cache-Control':cacheControl(status===404?'/404.html':pathname),'Content-Type':mime[path.extname(file).toLowerCase()]??'application/octet-stream','Accept-Ranges':'bytes','Content-Length':size};
    let start=0,end=size-1;
    if(req.headers.range&&status===200){const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);if(!m||(!m[1]&&!m[2])||!size){res.writeHead(416,{...headers,'Content-Range':`bytes */${size}`,'Content-Length':0}).end();return;}start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>end||start>=size){res.writeHead(416,{...headers,'Content-Range':`bytes */${size}`,'Content-Length':0}).end();return;}headers['Content-Range']=`bytes ${start}-${end}/${size}`;headers['Content-Length']=end-start+1;status=206;}
    res.writeHead(status,headers);if(req.method==='HEAD'||size===0){res.end();return;}const stream=createReadStream(file,{start,end});stream.on('error',()=>res.destroy());res.on('close',()=>stream.destroy());stream.pipe(res);
  }catch{if(!res.headersSent)res.writeHead(400,securityHeaders).end('Bad request');else res.destroy();}
}).listen(3000,'127.0.0.1',()=>console.log('Static preview: http://127.0.0.1:3000 (noindex; Ctrl+C to stop)'));
