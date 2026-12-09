import type { Theme } from "@/lib/themes/catalog";
import { themeData, themeVars } from "@/lib/themes/style";
import type { InvitationView } from "@/lib/invitations/view-model";
import { Ornament } from "./ornament";
import { Hero } from "./sections/Hero";
import { Couple } from "./sections/Couple";
import { Events } from "./sections/Events";
import { Maps } from "./sections/Maps";
import { Gallery } from "./sections/Gallery";
import { Envelope } from "./sections/Envelope";

export type TemplateProps = { view: InvitationView; guest?: string; rsvpSlot?: React.ReactNode };

/**
 * Every theme is the same invitation: the sections below, dressed by the
 * palette, fonts, layout and ornament its catalog entry names.
 */
export function ThemedTemplate({ theme, view, guest, rsvpSlot }: TemplateProps & { theme: Theme }) {
  const ornament = <Ornament kind={theme.look.ornament} />;
  return (
    <main className="tu" data-theme={theme.id} {...themeData(theme)} style={themeVars(theme)}>
      <Hero view={view} guest={guest} ornament={ornament} />
      <Couple view={view} />
      {ornament}
      <Events view={view} />
      <Maps view={view} />
      <Gallery view={view} />
      <Envelope view={view} />
      {rsvpSlot}
      <footer className="inv-foot">Dibuat dengan Teman Undangan</footer>
    </main>
  );
}
