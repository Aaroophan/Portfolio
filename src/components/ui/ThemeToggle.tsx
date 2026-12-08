"use client";
import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "../providers/ThemeProvider";
import type { ThemeMode } from "../providers/theme-policy";
import { IconButton } from "./Buttons";
export function ThemeToggle() {
  const { resolved, toggle } = useTheme();
  return <IconButton className="theme-toggle" label={`Switch to ${resolved === "light" ? "dark" : "light"} theme`} onClick={toggle}>
    {resolved === "light" ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
  </IconButton>;
}
const choices = [{ mode: "light", label: "Light", icon: Sun }, { mode: "dark", label: "Dark", icon: Moon }, { mode: "system", label: "System", icon: Monitor }] as const;
export function ThemePreferences() {
  const { mode, setMode } = useTheme();
  return <fieldset className="flex flex-wrap gap-2"><legend className="mb-2 font-mono text-xs uppercase">Theme</legend>{choices.map(({ mode: option, label, icon: Icon }) => <button key={option} type="button" className="ui-action" data-variant={mode === option ? "primary" : "outline"} aria-pressed={mode === option} onClick={() => setMode(option as ThemeMode)}><Icon size={16} aria-hidden="true" />{label}</button>)}</fieldset>;
}
export default ThemeToggle;
