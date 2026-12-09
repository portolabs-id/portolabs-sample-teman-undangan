import { describe, expect, it } from "vitest";
import {
  DEFAULT_THEME_ID, THEMES, THEME_GROUPS, getTheme, isThemeId, requiredPlanFor,
} from "@/lib/themes/catalog";
import { TEMPLATES, invitationInput } from "@/lib/invitations/schema";
import { sampleView } from "@/lib/themes/sample";
import { themeData, themeVars } from "@/lib/themes/style";

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe("theme catalog", () => {
  it("holds 50 themes: 10 basic ones and 40 that need Premium", () => {
    expect(THEMES).toHaveLength(50);
    expect(THEMES.filter((theme) => theme.tier === "dasar")).toHaveLength(10);
    expect(THEMES.filter((theme) => theme.tier === "premium")).toHaveLength(40);
    expect(THEMES.filter((theme) => theme.group === "dasar").every((theme) => theme.tier === "dasar")).toBe(true);
  });

  it("gives every theme a unique id and name and a group that has a label", () => {
    expect(new Set(THEMES.map((theme) => theme.id)).size).toBe(50);
    expect(new Set(THEMES.map((theme) => theme.name)).size).toBe(50);
    const groups = THEME_GROUPS.map((group) => group.key);
    for (const theme of THEMES) {
      expect(theme.id).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(groups).toContain(theme.group);
      expect(theme.note.length).toBeGreaterThan(10);
    }
    for (const group of groups) expect(THEMES.some((theme) => theme.group === group)).toBe(true);
  });

  it("keeps the three original themes so stored invitations still resolve", () => {
    for (const id of ["classic", "floral", "modern"]) expect(getTheme(id).id).toBe(id);
    expect(DEFAULT_THEME_ID).toBe("classic");
  });

  it("does not repeat a look: no two themes share palette and styling", () => {
    const looks = THEMES.map((theme) => JSON.stringify([theme.palette, theme.look]));
    expect(new Set(looks).size).toBe(50);
  });

  it.each(THEMES.map((theme) => [theme.id, theme] as const))("%s keeps its text readable", (_id, theme) => {
    const [bg, surface, ink, muted, accent, onAccent] = theme.palette;
    for (const hex of theme.palette) expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    expect(contrast(ink, bg)).toBeGreaterThanOrEqual(7);
    expect(contrast(ink, surface)).toBeGreaterThanOrEqual(7);
    expect(contrast(muted, bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(muted, surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(onAccent, accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(accent, bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(accent, surface)).toBeGreaterThanOrEqual(4.5);
  });

  it("recognises theme ids and falls back to the default for anything else", () => {
    expect(isThemeId("jawa-gebyok")).toBe(true);
    expect(isThemeId("tidak-ada")).toBe(false);
    expect(isThemeId(undefined)).toBe(false);
    expect(getTheme("tidak-ada").id).toBe("classic");
  });

  it("asks for Paket Utama on a basic theme and Premium on the rest", () => {
    expect(requiredPlanFor("melati")).toBe("utama");
    expect(requiredPlanFor("emas-hitam")).toBe("premium");
    expect(requiredPlanFor("tidak-ada")).toBe("utama");
  });

  it("is the list of templates an invitation may store", () => {
    expect(TEMPLATES).toEqual(THEMES.map((theme) => theme.id));
    expect(invitationInput.parse({ groomName: "Budi", brideName: "Siti", template: "kartu-pos" }).template).toBe("kartu-pos");
    expect(() => invitationInput.parse({ groomName: "Budi", brideName: "Siti", template: "tidak-ada" })).toThrow();
  });
});

describe("theme styling", () => {
  it("exposes the palette as custom properties and the look as data attributes", () => {
    const theme = getTheme("layar-geser");
    expect(themeVars(theme)).toEqual({
      "--tu-bg": "#111111",
      "--tu-surface": "#1c1c1c",
      "--tu-ink": "#ffffff",
      "--tu-muted": "#b5b5b5",
      "--tu-accent": "#ff5c7a",
      "--tu-on-accent": "#111111",
      "--tu-line": "#333333",
    });
    expect(themeData(theme)).toEqual({
      "data-heading": "sans", "data-hero": "kiri", "data-pattern": "polos", "data-card": "isi", "data-flow": "geser",
    });
    expect(themeData(getTheme("classic"))["data-flow"]).toBeUndefined();
  });
});

describe("sampleView", () => {
  it("fills a theme with a made-up couple whose wedding is about two months away", () => {
    const now = Date.UTC(2026, 0, 1, 10, 30);
    const view = sampleView("pantai", now);

    expect(view.template).toBe("pantai");
    expect(view.coupleTitle).toBe("Dinda & Rafi");
    expect(view.akadAt).toBe(Date.UTC(2026, 2, 2, 2));
    expect(view.resepsiAt).toBe(Date.UTC(2026, 2, 2, 5));
    expect(view.gallery).toEqual([]);
    expect(view.coverUrl).toBeNull();
    expect(view.hasGift).toBe(true);
    expect(view.mapsUrl).toMatch(/^https:\/\//);
  });
});
