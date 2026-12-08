import type { HTMLAttributes } from "react";
/** These markers reuse the existing DOM element; no extra layout or transform wrapper. */
type SurfaceProps = HTMLAttributes<HTMLDivElement>;
export function ParallaxLayer(props: SurfaceProps) { return <div {...props} data-parallax-layer />; }
export function TiltSurface(props: SurfaceProps) { return <div {...props} data-tilt-surface data-spotlight-surface />; }
export function FloatPanel({ tilt = false, ...props }: SurfaceProps & { tilt?: boolean }) { return <div {...props} data-float-panel data-tilt-surface={tilt ? "true" : undefined} data-spotlight-surface />; }
export function ScrollImageExpansion({ tilt = false, ...props }: SurfaceProps & { tilt?: boolean }) { return <div {...props} data-scroll-image data-tilt-surface={tilt ? "true" : undefined} />; }
