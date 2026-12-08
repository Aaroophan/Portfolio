"use client";
import { ActionButton } from "@/components/ui/Buttons";
import { SceneControls } from "./SceneControls";
export function BlueprintSlot() {
  return <div className="blueprint-slot relative isolate" data-scene-id="hero-blueprint-core" data-scene-eligible="true">
    <div aria-hidden="true" className="scene-fallback blueprint-fallback" />
    <SceneControls />
  </div>;
}
export function OrbitSlot({ nodes, selectedId, onSelect }: { nodes: readonly {id:string;label:string}[];selectedId:string;onSelect:(id:string)=>void }) {
  const selected = nodes.findIndex(n=>n.id===selectedId);
  return <div className="orbit-panel relative min-w-0 rounded-xl border border-primary/20 bg-background/65 p-4">
    <div className="mb-2 flex items-center justify-between gap-2 font-mono text-xs uppercase text-accent"><span>Engineering constellation</span><span>{nodes.length} nodes</span></div>
    <div className="orbit-slot relative isolate" data-scene-id="skills-orbit" data-scene-eligible="true" data-scene-count={nodes.length} data-scene-selected={Math.max(0,selected)}>
      <svg className="scene-fallback orbit-fallback absolute inset-0 h-full w-full" viewBox="0 0 320 220" aria-hidden="true"><g fill="none" stroke="#0f73ff" strokeOpacity=".35"><ellipse cx="160" cy="110" rx="118" ry="70"/><ellipse cx="160" cy="110" rx="70" ry="95" transform="rotate(45 160 110)"/><circle cx="160" cy="110" r="35" strokeDasharray="4 5"/>{nodes.map((node,i)=>{const a=i*2*Math.PI/Math.max(1,nodes.length)-Math.PI/2,x=160+118*Math.cos(a),y=110+70*Math.sin(a);return <g key={node.id}><line x1="160" y1="110" x2={x} y2={y} opacity=".5"/><circle cx={x} cy={y} r={node.id===selectedId?9:5} fill={node.id===selectedId?"#0f73ff":"#80b5ff"} strokeOpacity="1"/></g>})}</g></svg>
      <SceneControls />
    </div>
    <div className="mt-3 flex flex-wrap justify-center gap-2" aria-label="Constellation node selection">{nodes.map((node,i)=><ActionButton as="button" variant="custom" key={node.id} type="button" onClick={()=>onSelect(node.id)} aria-pressed={node.id===selectedId} className="min-h-11 rounded-full border border-primary/20 px-3 py-1 font-mono text-xs aria-pressed:border-primary aria-pressed:bg-primary/10"><span className="text-accent">{String(i+1).padStart(2,"0")}</span> {node.label}</ActionButton>)}</div>
  </div>;
}
