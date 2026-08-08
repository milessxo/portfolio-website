"use client";

import { useTheme } from "./ThemeProvider";

export function PixelThemeSwitch({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  const next = isDark ? "light" : "dark";

  return (
    <button
      type="button"
      className={`theme-switch ${isDark ? "theme-switch--dark" : "theme-switch--light"} ${className}`.trim()}
      onClick={toggle}
      aria-label={`Switch to ${next} mode`}
      aria-pressed={isDark}
      title={`Switch to ${next} mode`}
    >
      <span className="theme-switch__icon" aria-hidden="true">{isDark ? "☾" : "☼"}</span>
      <span className="sr-only">{theme} mode</span>
    </button>
  );
}
