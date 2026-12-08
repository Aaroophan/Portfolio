"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMotionPolicy } from "../motion/MotionProvider";
import { useActiveChapter } from "../motion/ScrollChoreography";
import { chapters, clamp } from "@/lib/motion/chapters";
import { seededRandom, subscribeScrollFrame, subscribePointer } from "../motion/scheduler";
import { particleLimit } from "@/lib/motion/graphics-quality";
type Density="off"|"low"|"balanced";
/** One bounded 2D canvas in the current chapter. No external particle runtime or global canvas. */
export function ParticleField({density}:{density:Density}) {
  const pathname=usePathname(), chapter=useActiveChapter(),{mode,ambientEnabled,finePointer,graphicsTier,reportGraphicsPressure}=useMotionPolicy();
  useEffect(()=>{
    const limit=particleLimit(graphicsTier,mode==="full",density);
    if(!ambientEnabled||!limit||!chapter)return;
    const id=chapters.find(c=>c.key===chapter)?.fragment;
    const section=id?document.getElementById(id):null;if(!section)return;
    const holder=document.createElement("div"), canvas=document.createElement("canvas");holder.className="chapter-particles";holder.setAttribute("aria-hidden","true");canvas.className="chapter-particle-canvas";holder.append(canvas);section.prepend(holder);
    const ctx=canvas.getContext("2d");if(!ctx){holder.remove();return;}
    const random=seededRandom(`particles:${chapter}`);
    const dots=Array.from({length:limit},()=>({x:random(),y:random(),vx:(random()-.5)*.018,vy:(random()-.5)*.013,r:.7+random()*1.2}));
    let width=1,height=1,dpr=1,frame=0,last=0,visible=false,paused=false,slow=0,count=limit,exhausted=false;let pointer:{x:number;y:number}|null=null;
    function measure(){const r=section!.getBoundingClientRect();visible=r.bottom>0&&r.top<innerHeight;paused=exhausted||(mode==="full"&&!!section!.querySelector("[data-renderer-ready='true']"));holder.hidden=paused;if(paused){cancelAnimationFrame(frame);frame=0;return;}const h=Math.min(section!.offsetHeight,Math.max(300,innerHeight));holder.style.height=`${h}px`;holder.style.top=`${clamp(-r.top,0,Math.max(0,section!.offsetHeight-h))}px`;const bounds=holder.getBoundingClientRect();const w=Math.max(1,Math.round(bounds.width)),hh=Math.max(1,Math.round(bounds.height));dpr=Math.min(devicePixelRatio||1,mode==="full"?1.5:1);if(w!==width||hh!==height||canvas.width!==Math.round(w*dpr)){width=w;height=hh;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx!.setTransform(dpr,0,0,dpr,0,0);}if(visible&&!paused&&!frame)frame=requestAnimationFrame(tick);}
    function move(e:PointerEvent){if(!finePointer||e.pointerType!=="mouse")return;const r=holder.getBoundingClientRect();pointer=r.left<=e.clientX&&e.clientX<=r.right&&r.top<=e.clientY&&e.clientY<=r.bottom?{x:e.clientX-r.left,y:e.clientY-r.top}:null;}
    function clear(){pointer=null;}
    function tick(now:number){frame=0;if(!visible||paused||document.hidden)return;if(now-last<33){frame=requestAnimationFrame(tick);return;}const start=performance.now(),dt=clamp((now-(last||now))/1000,0,.06);last=now;ctx!.clearRect(0,0,width,height);const activeDots=dots.slice(0,count);for(const p of activeDots){p.x=(p.x+p.vx*dt+1)%1;p.y=(p.y+p.vy*dt+1)%1;let x=p.x*width,y=p.y*height;if(pointer){const dx=x-pointer.x,dy=y-pointer.y,d=Math.hypot(dx,dy);if(d>0&&d<85){const f=(85-d)/85*.025;p.x=clamp(p.x+dx/d*f*dt);p.y=clamp(p.y+dy/d*f*dt);x=p.x*width;y=p.y*height;}}ctx!.fillStyle="rgba(15,115,255,.38)";ctx!.beginPath();ctx!.arc(x,y,p.r,0,Math.PI*2);ctx!.fill();}
      const max=mode==="full"?112:76;for(let i=0;i<activeDots.length;i++)for(let j=i+1;j<activeDots.length;j++){const a=activeDots[i],b=activeDots[j],dx=(a.x-b.x)*width,dy=(a.y-b.y)*height,d2=dx*dx+dy*dy;if(d2>=max*max)continue;ctx!.strokeStyle=`rgba(15,115,255,${.13*(1-Math.sqrt(d2)/max)})`;ctx!.beginPath();ctx!.moveTo(a.x*width,a.y*height);ctx!.lineTo(b.x*width,b.y*height);ctx!.stroke();}slow=performance.now()-start>12?slow+1:Math.max(0,slow-1);if(slow>45){reportGraphicsPressure();count=Math.floor(count*.65);slow=0;if(count<8){holder.hidden=true;paused=true;exhausted=true;return;}}frame=requestAnimationFrame(tick);}
    const resize=typeof ResizeObserver!=="undefined"?new ResizeObserver(measure):undefined;resize?.observe(section);const observer=new MutationObserver(measure);observer.observe(section,{attributes:true,subtree:true,attributeFilter:["data-renderer-ready"]});const off=subscribeScrollFrame(measure);const offPointer=subscribePointer(move,clear);measure();
    return()=>{resize?.disconnect();observer.disconnect();off();cancelAnimationFrame(frame);offPointer();holder.remove();};
  },[pathname,chapter,mode,ambientEnabled,density,finePointer,graphicsTier,reportGraphicsPressure]);
  return null;
}
