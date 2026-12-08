import type { Hero, Portfolio, Presentation } from "@/content/types";
import { sectionFragment } from "@/lib/routes";
import { ChevronDown } from "lucide-react";
import { FadingBackground } from "../ui/FadingBackground";
import { ExternalLink, PortfolioIcon } from "../ui/Buttons";
import { TechnicalCorners } from "../ui/TechnicalCorners";
import { MotionPauseToggle } from "../motion/MotionPauseToggle";
import { SectionJump } from "../shell/SectionJump";
import { RotatingTags, TimelyGreeting } from "./HeroIdentity";

interface HeroProps { model: Hero; presentation: Pick<Presentation, "heroHoldMs" | "heroFadeMs" | "decorativeScenes">; caseLabel: Portfolio["site"]["labels"]["caseFileNumber"]; aboutLabel: string; }
export function HeroSection({ model, presentation, caseLabel, aboutLabel }: HeroProps) {
  const nameParts = model.name.trim().split(/\s+/);
  return <section id={sectionFragment("home")} tabIndex={-1} data-section-anchor className="portfolio-hero relative isolate flex min-h-svh items-center justify-center font-mono" aria-labelledby="hero-name">
    <FadingBackground media={model.backgrounds} holdMs={presentation.heroHoldMs} fadeMs={presentation.heroFadeMs} />
    {presentation.decorativeScenes && <div aria-hidden="true" className="hero-scene-slot pointer-events-none absolute inset-0 z-[1]" data-scene-id="hero-blueprint-core" />}
    <div className="hero-composition container relative z-10 mx-auto grid min-w-0 items-center px-4 sm:px-6" data-motion="hero-composition">
      <div className="hero-breathing-space" aria-hidden="true" />
      <div className="hero-dossier-column flex min-w-0 flex-col items-center justify-center">
        <div className="hero-dossier relative mt-5 w-full min-w-0 rounded-2xl border border-foreground/10 px-4 pb-7 pt-12 shadow-2xl sm:px-6 sm:pb-8 sm:pt-14 md:px-8 lg:px-10" data-motion="hero-dossier">
          <TechnicalCorners padding={2} width={25} height={25} />
          <span aria-hidden="true" className="hero-case-label absolute right-3 top-3 max-w-[calc(100%-1.5rem)] text-right text-[8px] font-bold tracking-widest text-accent sm:right-6 sm:top-4 sm:text-[10px]">{caseLabel}: {model.caseFileNumber}</span>
          <div className="flex min-w-0 flex-col items-center gap-5 text-center sm:gap-4">
            <TimelyGreeting title={model.title} greeting={model.greeting} greetings={model.greetings} />
            <div className="relative mt-2 flex w-full min-w-0 flex-col items-center justify-center sm:mt-4">
              <h1 id="hero-name" className="hero-name w-full font-oswald font-bold leading-[1.06] drop-shadow-lg" data-motion="identity-name">
                {nameParts.map((word, i) => <span className="block hover:text-primary transition-colors" key={`${i}-${word}`}>{word}{i < nameParts.length - 1 ? " " : ""}</span>)}
              </h1>
              <p className="mt-3 w-full px-1 font-inkfree text-xs font-bold leading-relaxed text-foreground/85 sm:mt-5 sm:px-4 sm:text-sm md:text-base" data-motion="hero-tagline">{model.tagline}</p>
              <div className="hero-scan-line mt-4 h-1 w-full rounded-full sm:mt-5 sm:h-2" aria-hidden="true" data-ambient />
            </div>
            <RotatingTags tags={model.tags} />
          </div>
        </div>
        {model.links.length > 0 && <ul aria-label="Social and portfolio links" className="mt-4 flex w-full max-w-5xl flex-wrap justify-center gap-2 px-1 font-bold sm:mt-6 sm:gap-3 lg:mt-10 lg:gap-6" data-motion="hero-socials">
          {model.links.map(link => <li key={link.id} className="min-w-0"><ExternalLink href={link.href} aria-label={link.name} title={link.name} className="hero-social group relative flex flex-col items-center justify-center gap-1 rounded-full border border-foreground/10 bg-primary/10 text-foreground/80 backdrop-blur-sm" data-motion="hero-link">
            <PortfolioIcon name={link.icon} size={21} />
            <span className="hero-social-label font-mono text-[10px] leading-tight">{link.name}</span>
            <span aria-hidden="true" className="hero-social-node absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-primary opacity-0 transition-opacity group-hover:opacity-100" />
          </ExternalLink></li>)}
        </ul>}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <SectionJump fragment={sectionFragment("about")} className="hero-scroll-cue inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-xs font-semibold text-foreground/80 hover:text-accent">{aboutLabel}<ChevronDown size={16} aria-hidden="true" /></SectionJump>
          {(model.backgrounds.length > 1 || model.backgrounds.some(media => media.kind === "video") || model.tags.length > 1) && <MotionPauseToggle />}
        </div>
      </div>
    </div>
  </section>;
}
