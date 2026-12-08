"use client";
import { useEffect, useRef } from "react";

import { IconButton, ActionButton, PortfolioIcon } from "../ui/Buttons";
import { useMotionPolicy } from "../motion/MotionProvider";
import { rotationFor, resetRotation, turn } from "./scene-registry";
export function SceneControls() {
  const host = useRef<HTMLDivElement>(null), drag = useRef<HTMLButtonElement>(null);
  const active = useRef<{ id: number; x: number; y: number; t: number } | null>(null);
  const { ambientEnabled, mode } = useMotionPolicy();
  function slot() { return host.current?.closest<HTMLElement>("[data-scene-id]"); }
  function stop(cancel = false) { const s = slot(), a = active.current; if (s) { const r = rotationFor(s); r.dragging = false; if (cancel) r.vx = r.vy = 0; } active.current=null; if (a && drag.current?.hasPointerCapture(a.id)) drag.current.releasePointerCapture(a.id); }
  useEffect(() => { const cancel = () => stop(true); window.addEventListener("blur",cancel); return () => { window.removeEventListener("blur",cancel); cancel(); }; }, [ambientEnabled, mode]);
  function adjust(x:number,y:number) { const s=slot(); if(s){turn(s,x,y,.2); const r=rotationFor(s);r.vx=r.vy=0;} }
  return <div ref={host} className="scene-controls pointer-events-auto" aria-label="3D rotation controls">
    <ActionButton as="button" variant="custom" ref={drag} type="button" className="scene-drag-target" data-scene-drag aria-label="Drag to rotate; arrow keys rotate; Home resets" onPointerDown={e=>{const s=slot();if(!s || !ambientEnabled || mode!=="full" || e.button!==0)return;active.current={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};const r=rotationFor(s);r.dragging=true;r.vx=r.vy=0;e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{const a=active.current,s=slot();if(!a||!s||a.id!==e.pointerId)return;const t=performance.now();turn(s,(e.clientX-a.x)*.008,(e.clientY-a.y)*.008,(t-a.t)/1000);active.current={id:a.id,x:e.clientX,y:e.clientY,t};}} onPointerUp={()=>stop()} onPointerCancel={()=>stop(true)} onLostPointerCapture={()=>{if(active.current)stop(true);}} onKeyDown={e=>{const keys:Record<string,[number,number]>={ArrowLeft:[-.22,0],ArrowRight:[.22,0],ArrowUp:[0,-.22],ArrowDown:[0,.22]};if(e.key==="Home"){e.preventDefault();const s=slot();if(s)resetRotation(s);}else if(keys[e.key]){e.preventDefault();adjust(...keys[e.key]);}}}><span className="scene-drag-caption">Drag to rotate</span></ActionButton>
    <div className="scene-control-row"><IconButton label="Rotate left" onClick={()=>adjust(-.26,0)}><PortfolioIcon name="ArrowLeft" size={15}/></IconButton><IconButton label="Rotate up" onClick={()=>adjust(0,-.22)}><PortfolioIcon name="ArrowUp" size={15}/></IconButton><IconButton label="Reset rotation" onClick={()=>{const s=slot();if(s)resetRotation(s);}}><PortfolioIcon name="RotateCcw" size={15}/></IconButton><IconButton label="Rotate down" onClick={()=>adjust(0,.22)}><PortfolioIcon name="ArrowDown" size={15}/></IconButton><IconButton label="Rotate right" onClick={()=>adjust(.26,0)}><PortfolioIcon name="ArrowRight" size={15}/></IconButton></div>
  </div>;
}
