"use client";
import { ScrollChoreography } from "./ScrollChoreography";
import { KineticInteractions } from "./KineticInteractions";
import { SectionTransition } from "./SectionTransition";
import { AnimatedFavicon } from "./AnimatedFavicon";
import { SceneHost } from "../scenes/SceneHost";
import { ParticleField } from "../scenes/ParticleField";
export function CinematicLayer({scenes,particles,favicon,animateFavicon}:{scenes:boolean;animateFavicon:boolean;particles:"off"|"low"|"balanced";favicon:string}) {
  return <><ScrollChoreography/><KineticInteractions/><SectionTransition/><SceneHost enabled={scenes}/><ParticleField density={particles}/><AnimatedFavicon src={favicon} enabled={animateFavicon}/></>;
}
