/** Literal classes allow Tailwind 4 to discover all supported data tokens. */
const gradients = [
  "from-blue-500 to-cyan-400", "from-purple-500 to-pink-400", "from-green-500 to-emerald-400", "from-orange-500 to-amber-400",
  "from-blue-500 to-blue-300", "from-green-500 to-green-300", "from-purple-500 to-purple-300", "from-red-500 to-red-300",
  "from-amber-500 to-amber-300", "from-indigo-500 to-indigo-300", "from-amber-600 to-orange-500", "from-purple-600 to-pink-500",
  "from-green-600 to-emerald-500", "from-blue-600 to-cyan-500", "from-red-600 to-rose-500", "from-violet-600 to-purple-500",
] as const;
const solids = ["bg-blue-500", "bg-purple-500", "bg-green-500", "bg-orange-500", "bg-pink-500", "bg-indigo-500"] as const;
export type GradientToken = typeof gradients[number];
export type SolidToken = typeof solids[number];
export const resolveGradient = (value: string): GradientToken => gradients.find(token => token === value) ?? gradients[0];
export const resolveSolid = (value: string): SolidToken => solids.find(token => token === value) ?? solids[0];

const names = ["Linkedin", "Github", "Instagram", "PenLine", "Mail", "Smartphone", "FileText", "Link", "PlayCircle", "Brain", "Puzzle", "ZoomIn", "Users", "Camera", "Film", "Music", "ChefHat", "Book", "Bike", "Coffee", "Notebook", "CookingPot", "Layers3", "ShieldCheck", "Rocket", "User", "Award", "Briefcase", "Code", "GraduationCap", "Send", "Phone", "Building2", "Quote", "MapPin", "MessageSquare", "CircleHelp", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowUpRight", "BookOpen", "Calendar", "Check", "ChevronDown", "Code2", "Compass", "Copy", "ExternalLink", "Globe", "ImageIcon", "Info", "Menu", "Monitor", "Moon", "Pause", "Play", "RotateCcw", "Rss", "Sun", "Sunset", "X"] as const;
export type IconName = typeof names[number];
const aliases: Readonly<Record<string, IconName>> = Object.freeze({ link: "Link", github: "Github", "play-circle": "PlayCircle" });
export function resolveIconName(value?: string): IconName {
  return names.find(name => name === value) ?? (value && Object.hasOwn(aliases, value) ? aliases[value] : "CircleHelp");
}
