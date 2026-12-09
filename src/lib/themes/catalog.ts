import type { PlanKey } from "@/lib/plans/config";

export type ThemeGroup = "dasar" | "adat" | "floral" | "mewah" | "vintage" | "modern" | "tematik";
export type ThemeTier = "dasar" | "premium";

/** Background, card surface, text, quiet text, accent, text on the accent, hairline. */
export type Palette = readonly [bg: string, surface: string, ink: string, muted: string, accent: string, onAccent: string, line: string];

export type ThemeLook = {
  heading: "serif" | "klasik" | "tulis" | "sans" | "mono";
  hero: "tengah" | "kiri" | "bingkai" | "lengkung" | "pita";
  pattern:
    | "polos" | "kertas" | "titik" | "garis" | "kawung" | "mega" | "songket" | "ulos" | "ombak"
    | "tenun" | "kotak" | "bintang" | "marmer" | "sinar" | "senja" | "pos" | "bentuk";
  card: "garis" | "isi" | "bayangan" | "tiket" | "tebal";
  ornament:
    | "tanpa" | "garis" | "daun" | "bunga" | "gunungan" | "atap" | "layar" | "awan" | "wajik"
    | "bintang" | "matahari" | "deco" | "perangko" | "ombak" | "bentuk";
  /** One screen per section, swiped like a short video. */
  flow?: "geser";
};

export type Theme = {
  id: string;
  name: string;
  group: ThemeGroup;
  tier: ThemeTier;
  note: string;
  palette: Palette;
  look: ThemeLook;
};

export const THEME_GROUPS: { key: ThemeGroup; label: string }[] = [
  { key: "dasar", label: "Dasar" },
  { key: "adat", label: "Adat" },
  { key: "floral", label: "Floral dan botani" },
  { key: "mewah", label: "Mewah" },
  { key: "vintage", label: "Vintage" },
  { key: "modern", label: "Modern" },
  { key: "tematik", label: "Tematik" },
];

type Row = [id: string, name: string, note: string, palette: Palette, look: ThemeLook];

function group(key: ThemeGroup, rows: Row[]): Theme[] {
  return rows.map(([id, name, note, palette, look]) => ({
    id, name, note, palette, look, group: key, tier: key === "dasar" ? "dasar" : "premium",
  }));
}

export const THEMES: Theme[] = [
  ...group("dasar", [
    ["classic", "Classic", "Serif tenang, tata letak simetris",
      ["#fafaf9", "#ffffff", "#292524", "#57534e", "#44403c", "#ffffff", "#d6d3d1"],
      { heading: "serif", hero: "tengah", pattern: "polos", card: "garis", ornament: "garis" }],
    ["floral", "Floral", "Merah muda hangat dengan lengkung dan bunga",
      ["#fff1f2", "#ffffff", "#4c0519", "#9f1239", "#be123c", "#ffffff", "#fecdd3"],
      { heading: "klasik", hero: "lengkung", pattern: "polos", card: "isi", ornament: "bunga" }],
    ["modern", "Modern", "Gelap, huruf besar rata kiri",
      ["#0a0a0a", "#171717", "#fafafa", "#a3a3a3", "#fafafa", "#0a0a0a", "#404040"],
      { heading: "sans", hero: "kiri", pattern: "polos", card: "garis", ornament: "tanpa" }],
    ["kertas", "Kertas", "Kertas krem berserat dengan tinta cokelat",
      ["#f5efe2", "#fbf7ee", "#3b3024", "#6b5a45", "#8a5a2b", "#ffffff", "#d9ccb4"],
      { heading: "serif", hero: "tengah", pattern: "kertas", card: "garis", ornament: "daun" }],
    ["senja", "Senja", "Jingga matahari terbenam",
      ["#fff3e8", "#ffffff", "#47231a", "#7c4a3a", "#c2410c", "#ffffff", "#f5cdb0"],
      { heading: "klasik", hero: "lengkung", pattern: "senja", card: "isi", ornament: "matahari" }],
    ["melati", "Melati", "Putih kehijauan dengan tulisan tangan",
      ["#f6f8f3", "#ffffff", "#1f2d24", "#4d6153", "#3f6b4f", "#ffffff", "#cfdccf"],
      { heading: "tulis", hero: "bingkai", pattern: "titik", card: "garis", ornament: "bunga" }],
    ["garis", "Garis", "Putih bersih dengan garis tipis",
      ["#ffffff", "#f4f4f5", "#18181b", "#52525b", "#18181b", "#ffffff", "#d4d4d8"],
      { heading: "sans", hero: "kiri", pattern: "garis", card: "garis", ornament: "garis" }],
    ["pastel", "Pastel", "Ungu muda lembut berbintik",
      ["#f3f0ff", "#ffffff", "#2e2a4f", "#5b557d", "#6d5bd0", "#ffffff", "#d9d2f5"],
      { heading: "serif", hero: "tengah", pattern: "titik", card: "isi", ornament: "bintang" }],
    ["hijau-daun", "Hijau Daun", "Hijau sejuk dalam bingkai",
      ["#eef5ec", "#ffffff", "#1c3324", "#48604f", "#2f6b3c", "#ffffff", "#c5dcc6"],
      { heading: "klasik", hero: "bingkai", pattern: "polos", card: "garis", ornament: "daun" }],
    ["malam", "Malam", "Biru malam dengan aksen emas",
      ["#0f172a", "#1e293b", "#f1f5f9", "#a8b5c8", "#e2c275", "#0f172a", "#334155"],
      { heading: "klasik", hero: "tengah", pattern: "bintang", card: "isi", ornament: "bintang" }],
  ]),
  ...group("adat", [
    ["jawa-gebyok", "Jawa Gebyok", "Cokelat sogan, motif kawung, dan gunungan",
      ["#2b1a12", "#3a2418", "#f6e7c8", "#d3bd95", "#d4a443", "#2b1a12", "#5a3b26"],
      { heading: "klasik", hero: "bingkai", pattern: "kawung", card: "garis", ornament: "gunungan" }],
    ["sunda-mega-mendung", "Sunda Mega Mendung", "Biru berlapis seperti awan mega mendung",
      ["#eef3fb", "#ffffff", "#14284d", "#45597f", "#1f4fa3", "#ffffff", "#c3d2ec"],
      { heading: "serif", hero: "lengkung", pattern: "mega", card: "isi", ornament: "awan" }],
    ["minang-rumah-gadang", "Minang Rumah Gadang", "Merah dan emas dengan atap gonjong",
      ["#7a1414", "#8f1d1d", "#fdf0c8", "#f0d49a", "#f2c230", "#4a0b0b", "#a83a2a"],
      { heading: "serif", hero: "tengah", pattern: "songket", card: "garis", ornament: "atap" }],
    ["bali-prada", "Bali Prada", "Hitam kecokelatan berlapis emas prada",
      ["#1b1410", "#2a1f18", "#f8e9c4", "#d6c093", "#e0a82e", "#1b1410", "#5b4426"],
      { heading: "klasik", hero: "bingkai", pattern: "kotak", card: "isi", ornament: "bunga" }],
    ["batak-ulos", "Batak Ulos", "Hitam, merah, dan putih dalam lajur ulos",
      ["#17110f", "#251a17", "#f5ece6", "#cfbdb2", "#ef6a5f", "#17110f", "#5a2622"],
      { heading: "sans", hero: "pita", pattern: "ulos", card: "tebal", ornament: "wajik" }],
    ["bugis-pinisi", "Bugis Pinisi", "Biru laut dengan layar pinisi",
      ["#f3f7f8", "#ffffff", "#10303b", "#456470", "#0f6c81", "#ffffff", "#c2d9de"],
      { heading: "serif", hero: "kiri", pattern: "ombak", card: "garis", ornament: "layar" }],
    ["betawi", "Betawi", "Kuning gading dan jingga yang meriah",
      ["#fff7e6", "#ffffff", "#3d2408", "#6f5230", "#c2410c", "#ffffff", "#f3d9a6"],
      { heading: "serif", hero: "tengah", pattern: "sinar", card: "bayangan", ornament: "matahari" }],
    ["palembang-songket", "Palembang Songket", "Merah hati dengan benang emas",
      ["#4a0d1c", "#5e1526", "#fbe9c6", "#e6c992", "#e3b341", "#3a0a15", "#7d2a3a"],
      { heading: "klasik", hero: "bingkai", pattern: "songket", card: "garis", ornament: "wajik" }],
    ["aceh", "Aceh", "Hijau tua dengan ragam hias geometris",
      ["#0f2a22", "#173a30", "#f5eed6", "#cfc59f", "#d9b24a", "#0f2a22", "#2f5a4c"],
      { heading: "serif", hero: "lengkung", pattern: "kotak", card: "isi", ornament: "bintang" }],
    ["melayu-tenun", "Melayu Tenun", "Kuning Melayu dan hijau dengan anyaman tenun",
      ["#fdf8e7", "#ffffff", "#2f3a14", "#5a6436", "#7d5c07", "#ffffff", "#e6dcae"],
      { heading: "klasik", hero: "tengah", pattern: "tenun", card: "garis", ornament: "wajik" }],
  ]),
  ...group("floral", [
    ["mawar-tua", "Mawar Tua", "Merah mawar yang redup",
      ["#f4e6e4", "#fbf3f1", "#4a1f26", "#7a4a50", "#8e3b46", "#ffffff", "#dfc2c0"],
      { heading: "klasik", hero: "lengkung", pattern: "polos", card: "isi", ornament: "bunga" }],
    ["peoni", "Peoni", "Merah muda cerah dengan tulisan tangan",
      ["#fff0f5", "#ffffff", "#4d1a33", "#84506a", "#b83a70", "#ffffff", "#f6cfe0"],
      { heading: "tulis", hero: "tengah", pattern: "titik", card: "isi", ornament: "bunga" }],
    ["eukaliptus", "Eukaliptus", "Hijau abu yang tenang",
      ["#eef2ee", "#ffffff", "#24332d", "#52645b", "#46695b", "#ffffff", "#cbd8d0"],
      { heading: "serif", hero: "kiri", pattern: "polos", card: "garis", ornament: "daun" }],
    ["tropis", "Tropis", "Hijau rimba dengan jingga mangga",
      ["#0f3d2e", "#165040", "#f3f7e9", "#c3d6b8", "#f2a541", "#0f3d2e", "#2a6a55"],
      { heading: "sans", hero: "tengah", pattern: "garis", card: "isi", ornament: "daun" }],
    ["bunga-kering", "Bunga Kering", "Cokelat pasir dan terakota",
      ["#f1e8dc", "#f8f2ea", "#45362a", "#76614f", "#96583d", "#ffffff", "#dccbb6"],
      { heading: "klasik", hero: "bingkai", pattern: "kertas", card: "garis", ornament: "daun" }],
    ["lavender", "Lavender", "Ungu lavender dengan lengkung",
      ["#f3effa", "#ffffff", "#33264f", "#62557f", "#7253b8", "#ffffff", "#dcd2f0"],
      { heading: "tulis", hero: "lengkung", pattern: "polos", card: "isi", ornament: "bunga" }],
    ["sakura", "Sakura", "Merah muda pucat berbintik kelopak",
      ["#fff5f6", "#ffffff", "#45222b", "#7c525b", "#b83d62", "#ffffff", "#f8d3db"],
      { heading: "serif", hero: "tengah", pattern: "titik", card: "garis", ornament: "bunga" }],
    ["anggrek", "Anggrek", "Ungu gelap dengan aksen anggrek",
      ["#2a1633", "#38204a", "#f6ecfa", "#cdb8d8", "#d9a0e8", "#2a1633", "#53356a"],
      { heading: "klasik", hero: "bingkai", pattern: "polos", card: "isi", ornament: "bunga" }],
  ]),
  ...group("mewah", [
    ["emas-hitam", "Emas Hitam", "Hitam pekat dengan garis emas",
      ["#0c0c0c", "#161616", "#f5ecd3", "#c1b48e", "#d4af37", "#0c0c0c", "#3a3320"],
      { heading: "klasik", hero: "bingkai", pattern: "polos", card: "garis", ornament: "deco" }],
    ["marmer", "Marmer", "Putih marmer berurat dengan emas tua",
      ["#f4f4f2", "#ffffff", "#26262a", "#5c5c63", "#80652b", "#ffffff", "#d6d6d2"],
      { heading: "serif", hero: "tengah", pattern: "marmer", card: "bayangan", ornament: "garis" }],
    ["beludru-marun", "Beludru Marun", "Marun dalam dengan merah muda pucat",
      ["#3b0a16", "#4d1120", "#f8e6e0", "#dcb9b0", "#e7b7a0", "#3b0a16", "#6b2333"],
      { heading: "klasik", hero: "lengkung", pattern: "polos", card: "isi", ornament: "deco" }],
    ["zamrud", "Zamrud", "Hijau zamrud dan emas",
      ["#06302a", "#0b3f37", "#eef6ef", "#b9d2c6", "#d7b65a", "#06302a", "#1d5a4e"],
      { heading: "serif", hero: "bingkai", pattern: "kotak", card: "garis", ornament: "deco" }],
    ["art-deco", "Art Deco", "Biru tinta dengan sinar emas",
      ["#111827", "#1b2436", "#f3ead2", "#c3b99c", "#c9a24b", "#111827", "#3a4156"],
      { heading: "sans", hero: "tengah", pattern: "sinar", card: "garis", ornament: "deco" }],
    ["champagne", "Champagne", "Krem champagne dengan tulisan tangan",
      ["#f7efe2", "#fffaf2", "#3d3020", "#6e5d47", "#84652c", "#ffffff", "#e2d3b9"],
      { heading: "tulis", hero: "tengah", pattern: "polos", card: "bayangan", ornament: "garis" }],
  ]),
  ...group("vintage", [
    ["perangko", "Perangko", "Kertas tua dengan tepi bergerigi",
      ["#efe6d2", "#f8f1e0", "#2f2a22", "#645a48", "#a23b2a", "#ffffff", "#cdbf9f"],
      { heading: "serif", hero: "pita", pattern: "kertas", card: "tiket", ornament: "perangko" }],
    ["koran", "Koran", "Hitam putih seperti halaman koran",
      ["#f2f0ea", "#faf9f5", "#1a1a1a", "#55534d", "#1a1a1a", "#ffffff", "#bdb9ae"],
      { heading: "serif", hero: "kiri", pattern: "garis", card: "tebal", ornament: "garis" }],
    ["polaroid", "Polaroid", "Bingkai foto putih dan tulisan tangan",
      ["#e9e4da", "#ffffff", "#2b2b2b", "#5e5a54", "#35628f", "#ffffff", "#cfc8ba"],
      { heading: "tulis", hero: "tengah", pattern: "polos", card: "bayangan", ornament: "garis" }],
    ["karcis-bioskop", "Karcis Bioskop", "Karcis kuning dengan cap merah",
      ["#fdf3d7", "#fffaf0", "#3a1212", "#6f3d2c", "#b42318", "#ffffff", "#e0c58c"],
      { heading: "mono", hero: "pita", pattern: "titik", card: "tiket", ornament: "bintang" }],
    ["kaset", "Kaset", "Ungu gelap dan jingga pita kaset",
      ["#1f1b2e", "#2b2640", "#f4f0ff", "#bdb5d6", "#ff8a3d", "#1f1b2e", "#473f66"],
      { heading: "mono", hero: "kiri", pattern: "garis", card: "tebal", ornament: "garis" }],
    ["kartu-pos", "Kartu Pos", "Kartu pos dengan tepi pos udara",
      ["#f6f1e6", "#fffdf7", "#23324a", "#536079", "#c4402f", "#ffffff", "#d5cdb9"],
      { heading: "tulis", hero: "kiri", pattern: "pos", card: "tiket", ornament: "perangko" }],
  ]),
  ...group("modern", [
    ["majalah", "Majalah", "Tata letak majalah dengan aksen merah",
      ["#fbfaf8", "#ffffff", "#111111", "#555555", "#c40026", "#ffffff", "#dddddd"],
      { heading: "serif", hero: "kiri", pattern: "polos", card: "garis", ornament: "tanpa" }],
    ["monokrom", "Monokrom", "Hitam di atas putih dalam bingkai",
      ["#ffffff", "#f5f5f5", "#000000", "#4b4b4b", "#000000", "#ffffff", "#c8c8c8"],
      { heading: "klasik", hero: "bingkai", pattern: "polos", card: "garis", ornament: "tanpa" }],
    ["bauhaus", "Bauhaus", "Bentuk dasar dan warna primer",
      ["#f4efe4", "#ffffff", "#1b1b1b", "#555049", "#1d4ed8", "#ffffff", "#1b1b1b"],
      { heading: "sans", hero: "kiri", pattern: "bentuk", card: "tebal", ornament: "bentuk" }],
    ["brutal", "Brutal", "Kuning menyala, garis tebal, huruf mesin tik",
      ["#fdf24a", "#ffffff", "#0a0a0a", "#3d3a14", "#0a0a0a", "#fdf24a", "#0a0a0a"],
      { heading: "mono", hero: "kiri", pattern: "polos", card: "tebal", ornament: "tanpa" }],
    ["tipografi", "Tipografi", "Nama mempelai jadi gambar utamanya",
      ["#f7f7f5", "#ffffff", "#16161a", "#5a5a63", "#c7431c", "#ffffff", "#d9d9d4"],
      { heading: "sans", hero: "pita", pattern: "polos", card: "garis", ornament: "tanpa" }],
  ]),
  ...group("tematik", [
    ["paspor", "Paspor", "Sampul paspor biru dengan cap emas",
      ["#14274a", "#1d3560", "#f3ecd6", "#c4bda3", "#d6b25e", "#14274a", "#37507f"],
      { heading: "mono", hero: "bingkai", pattern: "kotak", card: "tiket", ornament: "perangko" }],
    ["tiket-kereta", "Tiket Kereta", "Karcis kereta dengan huruf mesin tik",
      ["#f1ebdd", "#fbf7ee", "#20303a", "#51626c", "#b04a12", "#ffffff", "#cdbf9f"],
      { heading: "mono", hero: "pita", pattern: "garis", card: "tiket", ornament: "garis" }],
    ["langit-malam", "Langit Malam", "Langit berbintang biru tua",
      ["#0b1026", "#141b3a", "#eef1ff", "#aab3d9", "#9fb4ff", "#0b1026", "#2a3463"],
      { heading: "klasik", hero: "tengah", pattern: "bintang", card: "isi", ornament: "bintang" }],
    ["pantai", "Pantai", "Biru toska dan ombak",
      ["#f2f8f8", "#ffffff", "#133a44", "#4a6b73", "#0e7c86", "#ffffff", "#c4e0e2"],
      { heading: "tulis", hero: "lengkung", pattern: "ombak", card: "isi", ornament: "ombak" }],
    ["layar-geser", "Layar Geser", "Satu layar per bagian, digeser seperti video pendek",
      ["#111111", "#1c1c1c", "#ffffff", "#b5b5b5", "#ff5c7a", "#111111", "#333333"],
      { heading: "sans", hero: "kiri", pattern: "polos", card: "isi", ornament: "tanpa", flow: "geser" }],
  ]),
];

export const DEFAULT_THEME_ID = "classic";

const BY_ID = new Map(THEMES.map((theme) => [theme.id, theme]));

export function isThemeId(value: unknown): value is string {
  return typeof value === "string" && BY_ID.has(value);
}

/** An unknown id (an old or hand-edited row) falls back to the default theme. */
export function getTheme(id: string): Theme {
  return BY_ID.get(id) ?? BY_ID.get(DEFAULT_THEME_ID)!;
}

/** The package an account needs before it may save or publish with this theme. */
export function requiredPlanFor(id: string): PlanKey {
  return getTheme(id).tier === "premium" ? "premium" : "utama";
}
