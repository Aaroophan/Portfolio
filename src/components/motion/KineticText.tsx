import type { ReactNode } from "react";
const graphemes = (text: string) => typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].map(part => part.segment) : Array.from(text);
/** The original glyph always reserves its width; the animation owns only a visual overlay. */
export function ScrambleCharacter({ value }: { value: string }) { return <span className="kinetic-character" data-scramble-char={value}><span className="kinetic-original">{value}</span></span>; }
export function ScrambleText({ text, reveal = false, className = "" }: { text: string; reveal?: boolean; className?: string }) {
  if (text.length > 160) return <span className={className}>{text}</span>;
  return <span className={`kinetic-text ${className}`} data-scramble-text data-split-reveal={reveal ? "true" : undefined}><span className="sr-only">{text}</span><span aria-hidden="true" className="kinetic-visual">{text.split(/(\s+)/u).filter(Boolean).map((word, index) => /\s/u.test(word) ? word : <span key={index} className="kinetic-word">{graphemes(word).map((value, i) => <ScrambleCharacter key={i} value={value} />)}</span>)}</span></span>;
}
export function SplitReveal({ text, className }: { text: string; className?: string }) { return <ScrambleText text={text} reveal className={className} />; }
export function Magnetic({ children }: { children: ReactNode }) { return <span data-magnet-inner className="magnet-inner">{children}</span>; }
