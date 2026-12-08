import { TechnicalCorners, type CornerRadius } from "./TechnicalCorners";
/** Literal source adapter: all lengths and inset use quarter-rem units. */
export default function TechCorners({ Padding, Width, Height, Radius = "lg" }: { Padding: number; Width: number; Height: number; Radius?: CornerRadius }) {
  return <TechnicalCorners padding={Padding} width={Width} height={Height} radius={Radius} />;
}
