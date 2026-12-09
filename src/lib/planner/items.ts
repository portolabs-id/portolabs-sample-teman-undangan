import { z } from "zod";
import type { PlannerItem } from "@/lib/db/schema";
import { formatRupiah } from "@/lib/plans/config";
import type { FieldKey, ModuleDef, StatKey } from "./modules";

const money = z.number().int().min(0).max(100_000_000_000).nullable().default(null);

export const itemInput = z.object({
  title: z.string().trim().min(1).max(160),
  category: z.string().trim().max(80).default(""),
  amount: money,
  amountPaid: money,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().default(null),
  time: z.string().regex(/^\d{2}:\d{2}$/).nullable().default(null),
  contact: z.string().trim().max(120).default(""),
  link: z
    .string()
    .url()
    .refine((value) => /^https?:\/\//i.test(value), "Link harus diawali http:// atau https://")
    .nullable()
    .default(null),
  note: z.string().trim().max(1000).default(""),
});

export type ItemInput = z.infer<typeof itemInput>;

const NUMERIC: readonly FieldKey[] = ["amount", "amountPaid"];
const NULLABLE_TEXT: readonly FieldKey[] = ["date", "time", "link"];

/** "150.000" and "Rp 150000" both mean 150000; an empty field means "not set". */
function toNumber(raw: string): number | null {
  const digits = raw.replace(/\D/g, "");
  return digits === "" ? null : Number(digits);
}

/**
 * Reads the fields a module exposes from a submitted form. Columns the module
 * does not show keep their defaults, whatever the request carries.
 */
export function parseItemForm(module: ModuleDef, formData: FormData): ItemInput {
  const raw: Record<string, unknown> = {};
  for (const field of module.fields) {
    const value = String(formData.get(field.key) ?? "").trim();
    if (NUMERIC.includes(field.key)) raw[field.key] = toNumber(value);
    else if (NULLABLE_TEXT.includes(field.key)) raw[field.key] = value || null;
    else raw[field.key] = value;
  }
  return itemInput.parse(raw);
}

export type Stats = Record<StatKey, number>;

export function computeStats(items: readonly PlannerItem[]): Stats {
  const amount = items.reduce((sum, item) => sum + (item.amount ?? 0), 0);
  const paid = items.reduce((sum, item) => sum + (item.amountPaid ?? 0), 0);
  return {
    count: items.length,
    done: items.filter((item) => item.done).length,
    amount,
    paid,
    remaining: Math.max(0, amount - paid),
  };
}

/** Whether the module's `amount` column counts things ("3 orang") rather than rupiah. */
export function amountUnit(module: ModuleDef): string | undefined {
  return module.fields.find((field) => field.key === "amount")?.unit;
}

export function formatStat(module: ModuleDef, key: StatKey, stats: Stats): string {
  if (key === "count") return String(stats.count);
  if (key === "done") return `${stats.done}/${stats.count}`;
  if (key === "amount" && amountUnit(module)) return String(stats.amount);
  return formatRupiah(stats[key]);
}

/** Rows without a date or time sort last; ties keep insertion order. */
export function sortItems(items: readonly PlannerItem[], sort: ModuleDef["sort"]): PlannerItem[] {
  const byCreated = (a: PlannerItem, b: PlannerItem) => a.createdAt - b.createdAt || a.id.localeCompare(b.id);
  if (sort === "created") return [...items].sort(byCreated);
  const key = sort === "date" ? "date" : "time";
  return [...items].sort((a, b) => (a[key] ?? "9999").localeCompare(b[key] ?? "9999") || byCreated(a, b));
}

const SHORT_DATE = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });

/** `2026-12-19` → `19 Des 2026`, without passing through a time zone. */
export function formatDay(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  return SHORT_DATE.format(new Date(year, month - 1, day));
}
