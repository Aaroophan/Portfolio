"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Color, Group, InstancedMesh, MathUtils, Mesh, Object3D } from "three";
import type { SceneSlot } from "./scene-registry";
import { integrateRotation, rotationFor } from "./scene-registry";
import { subscribeScrollFrame, seededRandom, subscribePointer } from "../motion/scheduler";
import { GRAPHICS_BUDGET } from "@/lib/motion/graphics-quality";
const blue = "#0f73ff";
const ringAngles = [[.85,.1,.2],[-.85,.25,1.2],[.15,1.05,.5]] as const;
function Core({ glass, light, low }: { glass: boolean; light: boolean; low: boolean }) {
  const points = useMemo(() => {
    const random = seededRandom("blueprint-core-v1");
    return Array.from({ length: 14 }, (_, i) => {
      const angle = i * 2.399963, h = random() * 2 - 1, r = 1.65 + random() * .48;
      return [r * Math.sqrt(1 - h * h) * Math.cos(angle), r * h, r * Math.sqrt(1 - h * h) * Math.sin(angle)] as const;
    });
  }, []);
  const nodes = useRef<InstancedMesh>(null), core = useRef<Mesh>(null);
  const rings = useRef<(Mesh | null)[]>([]);
  useLayoutEffect(() => {
    const mesh = nodes.current; if (!mesh) return;
    const matrix = new Object3D();
    points.forEach((position, i) => {
      matrix.position.set(...position); matrix.scale.setScalar(.035 + (i % 3) * .012); matrix.updateMatrix();
      mesh.setMatrixAt(i, matrix.matrix); mesh.setColorAt(i, new Color(i % 3 === 0 ? "#80b5ff" : blue));
    });
    mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [points]);
  useFrame((_, rawDelta) => {
    const dt = Math.min(.05, Math.max(0, rawDelta));
    if (core.current) { core.current.rotation.y -= dt * .22; core.current.rotation.x += dt * .1; }
    rings.current.forEach((ring, i) => { if (ring) { ring.rotation.z += dt * (.12 + i * .04) * (i === 1 ? -1 : 1); ring.rotation.x += dt * .025; } });
  });
  return <>
    <mesh ref={core}><icosahedronGeometry args={[1.15,1]}/><meshStandardMaterial color={blue} wireframe transparent opacity={.48} emissive={blue} emissiveIntensity={.2} depthWrite={false}/></mesh>
    <mesh><icosahedronGeometry args={[1.48,0]}/>{glass?<meshPhysicalMaterial color={light?"#d3e9ff":"#94c7ff"} transparent opacity={.75} roughness={.18} metalness={.08} transmission={.64} thickness={.35} ior={1.36} depthWrite={false}/>:<meshStandardMaterial color={blue} transparent opacity={.11} roughness={.4} metalness={.12} depthWrite={false}/>}</mesh>
    {ringAngles.map((rotation,i)=><mesh key={i} ref={node => { rings.current[i] = node; }} rotation={[...rotation]}><torusGeometry args={[1.94+i*.32,.012,low?5:8,low?40:72]}/><meshBasicMaterial color={blue} transparent opacity={.52-i*.1}/></mesh>)}
    <instancedMesh ref={nodes} args={[undefined, undefined, points.length]}><octahedronGeometry args={[1,0]}/><meshBasicMaterial color="#ffffff"/></instancedMesh>
    {[-1,1].flatMap(x=>[-1,1].map(y=><group key={`${x}:${y}`} position={[x*1.35,y*1.35,0]}><mesh position={[-x*.19,0,0]}><boxGeometry args={[.38,.022,.022]}/><meshBasicMaterial color={blue}/></mesh><mesh position={[0,-y*.19,0]}><boxGeometry args={[.022,.38,.022]}/><meshBasicMaterial color={blue}/></mesh></group>))}
  </>;
}
function Orbit({ count, selected }: { count:number; selected:number }) {
  const n = Math.min(32,Math.max(1,count));
  return <><mesh rotation={[.55,0,0]}><torusGeometry args={[1.85,.009,6,96]}/><meshBasicMaterial color={blue} transparent opacity={.45}/></mesh><mesh><icosahedronGeometry args={[.65,1]}/><meshBasicMaterial color={blue} wireframe transparent opacity={.38}/></mesh>{Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n;return <mesh key={i} position={[Math.cos(a)*1.85,Math.sin(a)*.75,Math.sin(a)*1.45]}><icosahedronGeometry args={[i===selected ? .19 : .1,1]}/><meshStandardMaterial color={i===selected?"#80d8ff":blue} emissive={blue} emissiveIntensity={i===selected ? .9 : .25}/></mesh>;})}</>;
}
function Globe() { return <><mesh><icosahedronGeometry args={[2.55,2]}/><meshBasicMaterial color={blue} wireframe transparent opacity={.16} depthWrite={false}/></mesh><mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[2.56,.007,6,96]}/><meshBasicMaterial color={blue} transparent opacity={.16}/></mesh></>; }
function World({ slot, quality, light, onDegrade, onHealthy, onLost, onReady }: { slot:SceneSlot;quality:number;light:boolean;onDegrade:()=>void;onHealthy:()=>void;onLost:()=>void;onReady:()=>void }) {
  const group=useRef<Group>(null), target=useRef<Group>(null), elapsed=useRef(0), mouse=useRef({x:0,y:0}), scroll=useRef(0), perf=useRef({last:0,slow:0,avg:34,healthy:0}), notified=useRef(false);
  const { invalidate, gl, camera, size, setDpr }=useThree();
  useEffect(()=>{const pixels=Math.max(1,size.width*size.height);setDpr(Math.max(.5,Math.min(window.devicePixelRatio||1,quality>=2?1.5:1,Math.sqrt(GRAPHICS_BUDGET.maxScenePixels/pixels))));},[size.width,size.height,quality,setDpr]);
  useEffect(()=>{camera.position.z=7.8/Math.min(1,Math.max(.4,size.width/Math.max(1,size.height)));camera.updateProjectionMatrix();invalidate();},[camera,size.width,size.height,invalidate]);
  useEffect(()=>{notified.current=false;perf.current={last:0,slow:0,avg:34,healthy:0};let timer=0,alive=true;function render(){if(!alive)return;invalidate();timer=window.setTimeout(render,rotationFor(slot.element).dragging?GRAPHICS_BUDGET.dragIntervalMs:GRAPHICS_BUDGET.ambientIntervalMs);}render();const off=subscribeScrollFrame(()=>{const section=slot.element.closest("section");scroll.current=Number((section as HTMLElement|null)?.style.getPropertyValue("--chapter-progress")||0);invalidate();});const move=(e:PointerEvent)=>{const r=slot.element.getBoundingClientRect();mouse.current={x:MathUtils.clamp((e.clientX-r.left-r.width/2)/Math.max(1,r.width/2),-1,1),y:MathUtils.clamp((e.clientY-r.top-r.height/2)/Math.max(1,r.height/2),-1,1)};};const clear=()=>{mouse.current={x:0,y:0};};const lost=(event:Event)=>{event.preventDefault();onLost();};gl.domElement.addEventListener("webglcontextlost",lost);const offPointer=subscribePointer(move,clear);return()=>{alive=false;clearTimeout(timer);off();gl.domElement.removeEventListener("webglcontextlost",lost);offPointer();};},[slot.element,slot.id,quality,invalidate,gl,onLost]);
  useFrame((_,rawDelta)=>{
    const dt=Math.min(.05,Math.max(0,rawDelta));elapsed.current+=dt;
    const rot=integrateRotation(slot.element,dt), isGlobe=slot.id==="contact-globe";
    if(target.current){target.current.rotation.y=rot.yaw+elapsed.current*(isGlobe ? .09 : .17);target.current.rotation.x=rot.pitch+(isGlobe ? .15 : .2);target.current.position.y=isGlobe?0:Math.sin(elapsed.current*.7)*.065;}
    if(group.current){group.current.rotation.y=MathUtils.damp(group.current.rotation.y,mouse.current.x*.12,.9,dt);group.current.rotation.x=MathUtils.damp(group.current.rotation.x,-mouse.current.y*.09,.9,dt);group.current.position.z=MathUtils.damp(group.current.position.z,-scroll.current*.35,2,dt);}
    if(!notified.current){notified.current=true;onReady();}
    // Scheduling gaps are a conservative frame-budget proxy, not a GPU benchmark.
    const now=performance.now(),p=perf.current;
    if(p.last&&!rot.dragging){const gap=now-p.last;if(gap<250){
      p.avg=p.avg*.94+gap*.06;
      const over=p.avg>48||gl.info.render.calls>GRAPHICS_BUDGET.maxDrawCalls||gl.info.render.triangles>GRAPHICS_BUDGET.maxTriangles;
      p.slow=over?p.slow+gap:Math.max(0,p.slow-gap);
      p.healthy=!over&&p.avg<42?p.healthy+gap:0;
      if(p.slow>2800){p.slow=0;p.healthy=0;onDegrade();}
      else if(quality<4&&p.healthy>GRAPHICS_BUDGET.recoveryMs){p.healthy=0;onHealthy();}
    }}else p.healthy=0;p.last=now;
  });
  return <><ambientLight intensity={.8}/><directionalLight position={[4,5,5]} intensity={2.1} color="#cfe3ff"/><directionalLight position={[-4,1,-4]} intensity={1.4} color="#0f73ff"/><group ref={group}><group ref={target}>{slot.id==="hero-blueprint-core"?<Core glass={quality>=3} light={light} low={quality===1}/>:slot.id==="contact-globe"?<Globe/>:<Orbit count={slot.count} selected={slot.selected}/>}</group></group></>;
}
export default function SceneCanvas({ slot, quality, light, onDegrade, onHealthy, onLost, onReady }: { slot:SceneSlot;quality:number;light:boolean;onDegrade:()=>void;onHealthy:()=>void;onLost:()=>void;onReady:()=>void }) {
  return <Canvas camera={{position:[0,0,7.8],fov:46,near:.1,far:40}} frameloop="demand" dpr={[.75,quality>=2?1.5:1]} gl={{alpha:true,antialias:quality>=2,powerPreference:"low-power"}} fallback={null} style={{width:"100%",height:"100%",pointerEvents:"none"}}><World slot={slot} quality={quality} light={light} onDegrade={onDegrade} onHealthy={onHealthy} onLost={onLost} onReady={onReady}/></Canvas>;
}
