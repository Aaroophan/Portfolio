// Prefer direct imports at client boundaries; this barrel is a convenience for route/server consumers.
export { SectionFrame, SectionHeading, TechnicalCard, DossierPanel, GlassPanel, TechnicalLabel, Badge, MediaFrame } from "./surfaces";
export { TechnicalCorners, type TechnicalCornersProps, type CornerRadius } from "./TechnicalCorners";
export { GridBackground, type GridBackgroundProps } from "./GridBackground";
export { ResponsiveMedia, MediaFallback, type ResponsiveMediaProps } from "./ResponsiveMedia";
export { ActionButton, IconButton, ExternalLink, SocialLink, PortfolioIcon, type ActionProps, type ActionButtonProps, type ActionAnchorProps, type ActionRouteProps, type ActionSummaryProps, type ButtonVariant, type ExternalLinkProps } from "./Buttons";
export { Tooltip } from "./Tooltip";
export { CopyAction } from "./CopyAction";
export { CaseFileDialog } from "./CaseFileDialog";
export { Disclosure } from "./Disclosure";
export { TabList } from "./TabList";
export { Timeline, NumberedList } from "./Timeline";
export { ThemeToggle, ThemePreferences } from "./ThemeToggle";

export { FadingBackground } from "./FadingBackground";

export { ProfessionalTimeline, type ProfessionalMilestone } from "./ProfessionalTimeline";
