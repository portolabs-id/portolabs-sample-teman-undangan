import type { Invitation, PlannerItem } from "@/lib/db/schema";
import { getModule } from "./modules";
import { sortItems } from "./items";
import { toCalendarDay } from "./seeds";

/** Whole days from `from` to `to` (both `YYYY-MM-DD`); negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  const utc = (iso: string) => {
    const [year, month, day] = iso.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((utc(to) - utc(from)) / 86_400_000);
}

export function countdownLabel(weddingDay: string | null, today: string): string {
  if (!weddingDay) return "Tanggal belum ditentukan";
  const days = daysBetween(today, weddingDay);
  if (days > 0) return `${days} hari lagi`;
  return days === 0 ? "Hari ini" : "Sudah berlangsung";
}

/** Checklist tasks still open, soonest deadline first. */
export function nextTasks(items: readonly PlannerItem[], limit: number): PlannerItem[] {
  const open = items.filter((item) => item.module === "checklist" && !item.done);
  return sortItems(open, "date").slice(0, limit);
}

export type CalendarEvent = { day: string; time: string | null; title: string; source: string; href: string };

/**
 * Everything with a date, from today on: the wedding itself plus dated rows of
 * every module. Completed rows are left out.
 */
export function upcomingEvents(
  invitation: Invitation | undefined,
  items: readonly PlannerItem[],
  today: string,
): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const wedding: [label: string, at: number | null | undefined][] = [
    ["Akad", invitation?.akadAt],
    ["Resepsi", invitation?.resepsiAt],
  ];
  for (const [label, at] of wedding) {
    if (at) {
      events.push({
        day: toCalendarDay(at),
        time: new Date(at + 7 * 3_600_000).toISOString().slice(11, 16),
        title: label,
        source: "Hari pernikahan",
        href: `/builder/${invitation!.id}`,
      });
    }
  }
  for (const item of items) {
    const planner = getModule(item.module);
    if (!planner || !item.date || item.done) continue;
    events.push({
      day: item.date,
      time: item.time,
      title: item.title,
      source: planner.label,
      href: `/dashboard/${planner.key}`,
    });
  }
  return events
    .filter((event) => event.day >= today)
    .sort((a, b) => a.day.localeCompare(b.day) || (a.time ?? "").localeCompare(b.time ?? "") || a.title.localeCompare(b.title));
}

const MONTH_LABEL = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" });

/** `2026-12-19` → `Desember 2026`. */
export function monthLabel(day: string): string {
  const [year, month] = day.split("-").map(Number);
  return MONTH_LABEL.format(new Date(year, month - 1, 1));
}
