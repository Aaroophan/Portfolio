"use client";

import { IconButton, PortfolioIcon } from "../ui/Buttons";
import { useMotionPolicy } from "./MotionProvider";
/** Visible pause affordance for continuous decoration; later shell may move it into Info. */
export function MotionPauseToggle() {
  const { mode, paused, setPaused } = useMotionPolicy();
  return <IconButton label={mode === "reduced" ? "Ambient motion disabled in reduced mode" : paused ? "Resume ambient motion" : "Pause ambient motion"} disabled={mode === "reduced"} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused || mode === "reduced" ? <PortfolioIcon name="Play" size={18} /> : <PortfolioIcon name="Pause" size={18} />}</IconButton>;
}
