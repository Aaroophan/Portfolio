"use client";
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { useMotionPolicy } from "../motion/MotionProvider";
import { subscribeScrollFrame } from "../motion/scheduler";
import { useActiveChapter } from "../motion/ScrollChoreography";
import { useTheme } from "../providers/ThemeProvider";
import { chapters } from "@/lib/motion/chapters";
import { rotationFor, type SceneSlot, type SceneId } from "./scene-registry";
const SceneCanvas = lazy(() => import("./SceneCanvas"));
class SceneBoundary extends Component<{children:ReactNode;onFailure:()=>void},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onFailure();}
  render(){return this.state.failed?null:this.props.children;}
}
function same(a:SceneSlot|null,b:SceneSlot|null) {return a===b || (!!a && !!b && a.element===b.element && a.id===b.id && a.count===b.count && a.selected===b.selected);}
function sceneId(value:string|undefined):value is SceneId{return value==="hero-blueprint-core"||value==="skills-orbit"||value==="contact-globe";}
/** Single stable portal container: switching chapters moves the same renderer between slots. */
export function SceneHost({ enabled }: {enabled:boolean}) {
  const pathname=usePathname(), chapter=useActiveChapter(), {mode,ambientEnabled,graphicsTier:quality,reportGraphicsPressure,reportGraphicsHealthy,graphicsFallback}=useMotionPolicy(), {resolved}=useTheme();
  const [slot,setSlot]=useState<SceneSlot|null>(null),[mount,setMount]=useState<HTMLDivElement|null>(null),[idle,setIdle]=useState(false),[failed,setFailed]=useState(false),[ready,setReady]=useState(false),[rendererAllowed,setRendererAllowed]=useState(false);
  const readySlot=useRef<HTMLElement|null>(null), lastSlot=useRef<HTMLElement|null>(null);
  const active = enabled && mode==="full" && ambientEnabled && !failed && quality>0;
  const onLost=useCallback(()=>{setFailed(true);graphicsFallback();},[graphicsFallback]),onDegrade=reportGraphicsPressure,onReady=useCallback(()=>setReady(true),[]);
  // One container and one idle gate per document, never one WebGL root per section.
  useEffect(()=>{const el=document.createElement("div");el.className="shared-scene-renderer";el.setAttribute("aria-hidden","true");setMount(el);return()=>el.remove();},[]);
  useEffect(()=>{
    if(!active){setIdle(false);return;}
    let timer=0;let cancelled=false;
    const start=()=>{timer=window.setTimeout(()=>{if(!cancelled)setIdle(true);},1200);};
    if(document.readyState==="complete")start();else window.addEventListener("load",start,{once:true});
    return()=>{cancelled=true;clearTimeout(timer);window.removeEventListener("load",start);};
  },[active]);
  useEffect(()=>{
    if(!active||!idle){setSlot(null);return;}
    let raf=0;
    const scan=()=>{
      if(document.hidden){setSlot(null);return;}
      const preferred=chapters.find(c=>c.key===chapter)?.scene;
      // Only the current reading chapter owns the canvas; fallback always remains available.
      const candidates=[...document.querySelectorAll<HTMLElement>("[data-scene-id][data-scene-eligible='true']")].filter(el=>el.dataset.sceneId===preferred);
      const element=candidates.find(el=>{const r=el.getBoundingClientRect();return r.width>=180&&r.height>=140&&r.bottom>Math.max(0,innerHeight*.08)&&r.top<innerHeight*.9&&getComputedStyle(el).display!=="none";});
      const id=element?.dataset.sceneId;
      const next=element&&sceneId(id)?{id,element,count:Math.max(0,Number(element.dataset.sceneCount)||0),selected:Math.max(0,Number(element.dataset.sceneSelected)||0)}:null;
      setSlot(previous=>same(previous,next)?previous:next);
    };
    const queue=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;scan();});};
    const observer=new MutationObserver(queue);observer.observe(document.querySelector("main")??document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["data-scene-eligible","data-scene-selected","data-scene-count","data-scene-id"]});
    const off=subscribeScrollFrame(scan);queue();return()=>{observer.disconnect();off();cancelAnimationFrame(raf);};
  },[active,idle,chapter,pathname]);
  const eligibleSlot=active&&idle?slot:null;
  // R3F releases its WebGL renderer asynchronously. A short admission delay prevents
  // a rapid mode/route switch from overlapping the previous renderer's disposal.
  const hasEligibleSlot=!!eligibleSlot;
  useEffect(()=>{if(!hasEligibleSlot){setRendererAllowed(false);return;}const timer=window.setTimeout(()=>setRendererAllowed(true),650);return()=>clearTimeout(timer);},[hasEligibleSlot]);
  const renderSlot=rendererAllowed?eligibleSlot:null;
  useEffect(()=>{
    if(!mount)return;
    const previous=lastSlot.current;
    if(previous&&previous!==renderSlot?.element){if(document.activeElement?.closest(".scene-controls") && previous.contains(document.activeElement)){const section=previous.closest<HTMLElement>("section");section?.focus({preventScroll:true});}delete previous.dataset.rendererReady;const rotation=rotationFor(previous);rotation.dragging=false;rotation.vx=rotation.vy=0;}
    if(renderSlot?.element){renderSlot.element.appendChild(mount);lastSlot.current=renderSlot.element;}
    else {mount.remove();lastSlot.current=null;}
  },[mount,renderSlot?.element]);
  useEffect(()=>{
    if(readySlot.current&&readySlot.current!==renderSlot?.element)delete readySlot.current.dataset.rendererReady;
    if(ready&&renderSlot?.element){renderSlot.element.dataset.rendererReady="true";readySlot.current=renderSlot.element;}
    else {if(readySlot.current)delete readySlot.current.dataset.rendererReady;readySlot.current=null;}
    return()=>{if(readySlot.current)delete readySlot.current.dataset.rendererReady;};
  },[ready,renderSlot?.element]);
  useEffect(()=>{if(!renderSlot)setReady(false);},[renderSlot]);
  useEffect(()=>()=>{if(lastSlot.current)delete lastSlot.current.dataset.rendererReady;},[]);
  // A renderer failure or sustained frame-budget violation is a session fallback, not a retry loop.
  return mount&&renderSlot?createPortal(<SceneBoundary onFailure={onLost}><Suspense fallback={null}><SceneCanvas slot={renderSlot} quality={quality} light={resolved==="light"} onDegrade={onDegrade} onHealthy={reportGraphicsHealthy} onLost={onLost} onReady={onReady}/></Suspense></SceneBoundary>,mount):null;
}
