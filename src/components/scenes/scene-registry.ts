import { clamp } from "@/lib/motion/chapters";
export type SceneId = "hero-blueprint-core" | "skills-orbit" | "contact-globe";
export type SceneSlot = { readonly id: SceneId; readonly element: HTMLElement; readonly count: number; readonly selected: number };
export type RotationInput = { yaw: number; pitch: number; vy: number; vx: number; dragging: boolean; revision: number };
const rotations = new WeakMap<HTMLElement, RotationInput>();
export function rotationFor(slot: HTMLElement): RotationInput {
  let rotation = rotations.get(slot);
  if (!rotation) { rotation = { yaw: 0, pitch: 0, vy: 0, vx: 0, dragging: false, revision: 0 }; rotations.set(slot, rotation); }
  return rotation;
}
export function resetRotation(slot: HTMLElement) { Object.assign(rotationFor(slot), { yaw:0, pitch:0, vy:0, vx:0, dragging:false }); }
export function turn(slot: HTMLElement, dx: number, dy: number, dt: number) {
  const r = rotationFor(slot);
  r.yaw = (r.yaw + dx) % (Math.PI * 2); r.pitch = clamp(r.pitch + dy,-1.15,1.15);
  r.vy = clamp(dx / Math.max(.016, dt),-5,5); r.vx = clamp(dy / Math.max(.016, dt),-5,5); r.revision++;
}
export function integrateRotation(slot: HTMLElement, dt: number) {
  const r = rotationFor(slot);
  if (!r.dragging) { r.yaw = (r.yaw + r.vy*dt)%(Math.PI*2); r.pitch = clamp(r.pitch+r.vx*dt,-1.15,1.15); const damping = Math.exp(-5.8*dt); r.vy *= damping; r.vx *= damping; if(Math.abs(r.vy)<.01)r.vy=0;if(Math.abs(r.vx)<.01)r.vx=0; }
  return r;
}
