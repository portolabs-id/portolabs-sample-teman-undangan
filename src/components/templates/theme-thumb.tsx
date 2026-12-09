import type { Theme } from "@/lib/themes/catalog";
import { themeData, themeVars } from "@/lib/themes/style";
import { Ornament } from "./ornament";

/** A small cover of a theme, drawn with the same palette, fonts and ornament as the real page. */
export function ThemeThumb({ theme, label = "Dinda & Rafi" }: { theme: Theme; label?: string }) {
  return (
    <span className="tu-thumb" {...themeData(theme)} style={themeVars(theme)} aria-hidden="true">
      <small>The Wedding Of</small>
      <b>{label}</b>
      <Ornament kind={theme.look.ornament} />
    </span>
  );
}
