"use client";
import { Pause, Play } from "lucide-react";
import { IconButton } from "../ui/Buttons";
import { useMotionPolicy } from "./MotionProvider";
/** Visible pause affordance for continuous decoration; later shell may move it into Info. */
export function MotionPauseToggle() {
  const { mode, paused, setPaused } = useMotionPolicy();
  return <IconButton label={mode === "reduced" ? "Ambient motion disabled in reduced mode" : paused ? "Resume ambient motion" : "Pause ambient motion"} disabled={mode === "reduced"} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused || mode === "reduced" ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}</IconButton>;
}
