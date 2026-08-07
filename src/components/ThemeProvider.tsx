"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";

type Theme = "light" | "dark";
const THEME_STORAGE_KEY = "asy-theme";
const THEME_CHANGE_EVENT = "asy-theme-change";
const ThemeContext = createContext({ theme: "light" as Theme, toggle: () => {} });

function getThemeSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerThemeSnapshot(): Theme {
  return "light";
}

function subscribeToTheme(onStoreChange: () => void) {
  const query = window.matchMedia("(prefers-color-scheme: dark)");

  const applySystemTheme = () => {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark") return;

    const root = document.documentElement;
    root.dataset.theme = query.matches ? "dark" : "light";
    onStoreChange();
  };

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return;

    const stored = event.newValue;
    document.documentElement.dataset.theme =
      stored === "light" || stored === "dark"
        ? stored
        : query.matches
          ? "dark"
          : "light";
    onStoreChange();
  };

  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", handleStorage);
  query.addEventListener("change", applySystemTheme);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", handleStorage);
    query.removeEventListener("change", applySystemTheme);
  };
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // React uses the light server snapshot for hydration, then reads the theme
  // applied by the head script without producing different first-render HTML.
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  const value = useMemo(
    () => ({
      theme,
      toggle: () => {
        const next = theme === "light" ? "dark" : "light";
        document.documentElement.dataset.theme = next;
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
          // The DOM theme still works when storage is unavailable.
        }
        window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
      },
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
