"use client";

import { useTheme } from "../providers/ThemeProvider";
import type { ThemeMode } from "../providers/theme-policy";
import { IconButton, PortfolioIcon, ActionButton } from "./Buttons";
export function ThemeToggle() {
  const { resolved, toggle } = useTheme();
  return <IconButton className="theme-toggle" label={`Switch to ${resolved === "light" ? "dark" : "light"} theme`} onClick={toggle}>
    {resolved === "light" ? <PortfolioIcon name="Moon" size={18} /> : <PortfolioIcon name="Sun" size={18} />}
  </IconButton>;
}
const choices = [{ mode: "light", label: "Light", icon: "Sun" }, { mode: "dark", label: "Dark", icon: "Moon" }, { mode: "system", label: "System", icon: "Monitor" }] as const;
export function ThemePreferences() {
  const { mode, setMode } = useTheme();
  return <fieldset className="flex flex-wrap gap-2"><legend className="mb-2 font-mono text-xs uppercase">Theme</legend>{choices.map(({ mode: option, label, icon: Icon }) => <ActionButton as="button" magnetic={false} key={option} type="button" variant={mode === option ? "primary" : "outline"} aria-pressed={mode === option} onClick={() => setMode(option as ThemeMode)}><PortfolioIcon name={Icon} size={16} />{label}</ActionButton>)}</fieldset>;
}
export default ThemeToggle;
