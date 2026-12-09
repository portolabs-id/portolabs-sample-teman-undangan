import { DEFAULT_THEME_ID, THEMES, type Theme } from "@/lib/themes/catalog";
import { ThemedTemplate, type TemplateProps } from "./themed";

export type { TemplateProps };

type Template = (props: TemplateProps) => React.ReactNode;

function templateFor(theme: Theme): Template {
  return function Template(props) {
    return <ThemedTemplate theme={theme} {...props} />;
  };
}

/** One component per theme, built once so each keeps a stable identity across renders. */
export const templateRegistry: Record<string, Template> = Object.fromEntries(
  THEMES.map((theme) => [theme.id, templateFor(theme)]),
);

export function pickTemplate(name: string): Template {
  return templateRegistry[name] ?? templateRegistry[DEFAULT_THEME_ID];
}
