import type { CSSProperties } from "react";
import type { Theme } from "./catalog";

/** The palette as CSS custom properties, read by `themes.css`. */
export function themeVars(theme: Theme): CSSProperties {
  const [bg, surface, ink, muted, accent, onAccent, line] = theme.palette;
  return {
    "--tu-bg": bg,
    "--tu-surface": surface,
    "--tu-ink": ink,
    "--tu-muted": muted,
    "--tu-accent": accent,
    "--tu-on-accent": onAccent,
    "--tu-line": line,
  } as CSSProperties;
}

/** The `data-*` attributes that pick a theme's fonts, layout and pattern in `themes.css`. */
export function themeData(theme: Theme) {
  const { heading, hero, pattern, card, flow } = theme.look;
  return {
    "data-heading": heading,
    "data-hero": hero,
    "data-pattern": pattern,
    "data-card": card,
    "data-flow": flow,
  };
}
