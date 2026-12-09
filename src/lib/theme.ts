export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "shopfront-theme";

/**
 * Runs as an inline <script> in <head> before the page paints. It applies the
 * saved theme (or the OS preference) so dark-mode users never see a white flash.
 * Kept tiny and dependency-free on purpose: it runs before React loads.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

// A tiny external store around the <html data-theme> attribute so React
// components can subscribe to it with useSyncExternalStore.
const listeners = new Set<() => void>();

export function getTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (e.g. some private modes); the theme still applies.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToTheme(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
