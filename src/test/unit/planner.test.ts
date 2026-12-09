import { afterEach, describe, expect, it, vi } from "vitest";
import type { Invitation, PlannerItem } from "@/lib/db/schema";
import { amountUnit, computeStats, formatDay, formatStat, parseItemForm, sortItems } from "@/lib/planner/items";
import { MODULES, getModule } from "@/lib/planner/modules";
import { countdownLabel, daysBetween, monthLabel, nextTasks, upcomingEvents } from "@/lib/planner/overview";
import { deleteItem, insertItems, listAllItems, listItems, setItemDone, updateItem } from "@/lib/planner/queries";
import {
  budgetSeed, checklistSeed, missingChecklist, seserahanSeed, toCalendarDay, todayDay,
} from "@/lib/planner/seeds";
import { attachTestDatabase, setTestEnv } from "../support/env";

const planner = (key: string) => getModule(key)!;

function item(overrides: Partial<PlannerItem>): PlannerItem {
  return {
    id: "a", userId: "u1", module: "checklist", title: "Tugas", category: "", amount: null, amountPaid: null,
    date: null, time: null, contact: "", link: null, note: "", done: false, createdAt: 1, updatedAt: 1,
    ...overrides,
  };
}

function form(values: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
}

afterEach(() => {
  vi.useRealTimers();
});

describe("modules", () => {
  it("finds a module by key and starts every form with the title", () => {
    expect(getModule("vendor")?.label).toBe("Vendor");
    expect(getModule("tidak-ada")).toBeUndefined();
    expect(MODULES.every((module) => module.fields[0].key === "title")).toBe(true);
    expect(new Set(MODULES.map((module) => module.key)).size).toBe(MODULES.length);
  });
});

describe("parseItemForm", () => {
  it("reads only the fields the module shows, with amounts as plain numbers", () => {
    const input = parseItemForm(
      planner("budget"),
      form({
        title: "  Sewa gedung ", category: "Venue", amount: "Rp 15.000.000", amountPaid: "",
        date: "2026-12-01", note: " DP dulu ", contact: "disusupkan", link: "https://jahat.example",
      }),
    );

    expect(input).toEqual({
      title: "Sewa gedung", category: "Venue", amount: 15_000_000, amountPaid: null,
      date: "2026-12-01", time: null, contact: "", link: null, note: "DP dulu",
    });
  });

  it("turns empty dates, times and links into null and keeps valid ones", () => {
    expect(parseItemForm(planner("hari-h"), form({ title: "Akad", time: "08:00" })).time).toBe("08:00");
    expect(parseItemForm(planner("hari-h"), form({ title: "Akad" })).time).toBeNull();
    expect(parseItemForm(planner("musik"), form({ title: "Lagu", link: "https://lagu.example/x" })).link).toBe(
      "https://lagu.example/x",
    );
  });

  it("rejects a missing title, a malformed date and a link that is not http(s)", () => {
    expect(() => parseItemForm(planner("checklist"), form({ title: "  " }))).toThrow();
    expect(() => parseItemForm(planner("checklist"), form({ title: "A", date: "besok" }))).toThrow();
    expect(() => parseItemForm(planner("musik"), form({ title: "A", link: "ftp://lagu.example/x" }))).toThrow();
  });
});

describe("stats and formatting", () => {
  const rows = [
    item({ id: "a", amount: 100, amountPaid: 40, done: true }),
    item({ id: "b", amount: 50 }),
    item({ id: "c", amountPaid: 500 }),
  ];

  it("totals counts, amounts and what is left to pay, never below zero", () => {
    expect(computeStats(rows)).toEqual({ count: 3, done: 1, amount: 150, paid: 540, remaining: 0 });
    expect(computeStats([rows[0], rows[1]]).remaining).toBe(110);
  });

  it("formats each stat for its module", () => {
    const stats = computeStats(rows);
    expect(formatStat(planner("budget"), "count", stats)).toBe("3");
    expect(formatStat(planner("checklist"), "done", stats)).toBe("1/3");
    expect(formatStat(planner("budget"), "amount", stats)).toBe("Rp150");
    expect(formatStat(planner("budget"), "paid", stats)).toBe("Rp540");
    expect(formatStat(planner("tamu"), "amount", stats)).toBe("150");
    expect(amountUnit(planner("tamu"))).toBe("orang");
    expect(amountUnit(planner("budget"))).toBeUndefined();
    expect(amountUnit(planner("hari-h"))).toBeUndefined();
  });

  it("formats a calendar day without shifting it across time zones", () => {
    expect(formatDay("2026-12-19")).toBe("19 Des 2026");
  });

  it("sorts by date or time with empty values last, and otherwise by insertion", () => {
    const list = [
      item({ id: "d", createdAt: 4 }),
      item({ id: "c", date: "2026-02-01", time: "10:00", createdAt: 3 }),
      item({ id: "b", date: "2026-01-01", time: "12:00", createdAt: 2 }),
      item({ id: "a", date: "2026-01-01", time: "12:00", createdAt: 2 }),
    ];

    expect(sortItems(list, "date").map((row) => row.id)).toEqual(["a", "b", "c", "d"]);
    expect(sortItems(list, "time").map((row) => row.id)).toEqual(["c", "a", "b", "d"]);
    expect(sortItems(list, "created").map((row) => row.id)).toEqual(["a", "b", "c", "d"]);
  });
});

describe("planner queries", () => {
  it("inserts rows in order with defaults, in batches, scoped to the owner and module", async () => {
    setTestEnv();
    attachTestDatabase();

    expect(await insertItems("u1", "checklist", [])).toEqual([]);
    const created = await insertItems(
      "u1",
      "checklist",
      Array.from({ length: 8 }, (_, index) => ({ title: `Tugas ${index}` })),
    );
    await insertItems("u1", "vendor", [
      {
        title: "Dapur", category: "Katering", amount: 10, amountPaid: 5, date: "2026-12-01", time: "09:00",
        contact: "0812", link: "https://dapur.example", note: "DP",
      },
    ]);
    await insertItems("u2", "checklist", [{ title: "Punya orang lain" }]);

    expect(created).toHaveLength(8);
    const mine = sortItems(await listItems("u1", "checklist"), "created");
    expect(mine.map((row) => row.title)).toEqual(created.map((row) => row.title));
    expect(mine[0]).toMatchObject({ category: "", amount: null, date: null, link: null, note: "", done: false });
    expect(await listAllItems("u1")).toHaveLength(9);
    expect((await listItems("u1", "vendor"))[0]).toMatchObject({ amount: 10, amountPaid: 5, time: "09:00", contact: "0812" });
  });

  it("updates, completes and deletes only the caller's row in that module", async () => {
    setTestEnv();
    attachTestDatabase();
    const [row] = await insertItems("u1", "checklist", [{ title: "Lama" }]);
    const input = parseItemForm(planner("checklist"), form({ title: "Baru", category: "Acara" }));

    await updateItem("u2", "checklist", row.id, input);
    await updateItem("u1", "vendor", row.id, input);
    await setItemDone("u2", "checklist", row.id, true);
    await deleteItem("u2", "checklist", row.id);
    expect((await listItems("u1", "checklist"))[0]).toMatchObject({ title: "Lama", done: false });

    await updateItem("u1", "checklist", row.id, input);
    await setItemDone("u1", "checklist", row.id, true);
    expect((await listItems("u1", "checklist"))[0]).toMatchObject({ title: "Baru", category: "Acara", done: true });

    await deleteItem("u1", "checklist", row.id);
    expect(await listItems("u1", "checklist")).toEqual([]);
  });
});

describe("seeds", () => {
  const NOW = Date.UTC(2026, 11, 8, 3); // 8 Dec 2026, 10:00 WIB

  it("reads calendar days in WIB", () => {
    expect(toCalendarDay(Date.UTC(2026, 11, 8, 16, 59))).toBe("2026-12-08");
    expect(toCalendarDay(Date.UTC(2026, 11, 8, 17))).toBe("2026-12-09");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    expect(todayDay()).toBe("2026-12-08");
  });

  it("counts checklist deadlines back from the wedding and never into the past", () => {
    const wedding = Date.UTC(2028, 5, 20, 2); // 20 Jun 2028
    const far = checklistSeed(wedding, NOW);
    expect(far.length).toBeGreaterThan(70);
    expect(far[0]).toMatchObject({ title: "Tentukan budget pernikahan", category: "Administrasi", date: "2027-06-21" });
    const due = (title: string) => far.find((task) => task.title === title)?.date;
    expect(due("Gladi bersih dengan keluarga dan panitia")).toBe("2028-06-18");
    // Tasks for after the wedding count forward from it.
    expect(due("Ambil buku nikah atau akta perkawinan")).toBe("2028-06-27");

    const near = checklistSeed(Date.UTC(2026, 11, 19, 2), NOW);
    expect(near[0].date).toBe("2026-12-08");
    expect(near.find((task) => task.title === "Istirahat cukup dan tidur lebih awal")?.date).toBe("2026-12-18");
  });

  it("uses categories the checklist form offers, and no title twice", () => {
    const tasks = checklistSeed(null, NOW);
    const options = getModule("checklist")!.fields.find((field) => field.key === "category")!.options!;
    expect(tasks.every((task) => options.includes(task.category!))).toBe(true);
    expect(new Set(tasks.map((task) => task.title.toLowerCase())).size).toBe(tasks.length);
  });

  it("finds the tasks an account does not have yet, whatever the capitalisation", () => {
    const all = checklistSeed(null, NOW);
    const have = [" tentukan BUDGET pernikahan ", "Foto prewedding", "Tugas buatan sendiri"];

    const missing = missingChecklist(have, Date.UTC(2028, 5, 20, 2), NOW);

    expect(missing).toHaveLength(all.length - 2);
    expect(missing.some((task) => task.title === "Foto prewedding")).toBe(false);
    expect(missing[0]).toMatchObject({ title: "Sepakati pembagian biaya dengan kedua keluarga", date: "2027-06-26" });
    expect(missingChecklist(all.map((task) => task.title), null, NOW)).toEqual([]);
    expect(missingChecklist([], null, NOW)[0]).toEqual({ title: "Tentukan budget pernikahan", category: "Administrasi" });
  });

  it("leaves deadlines out when the wedding has no date, and seeds seserahan per box", () => {
    expect(checklistSeed(null, NOW).every((task) => task.date === undefined && task.category)).toBe(true);
    expect(seserahanSeed()).toContainEqual({ title: "Parfum", category: "Perawatan" });
  });

  it("splits a total budget across the parts of the wedding without losing a rupiah", () => {
    const rows = budgetSeed(100_000_000);
    expect(rows).toContainEqual({ title: "Katering", category: "Katering", amount: 35_000_000 });
    expect(rows.reduce((sum, row) => sum + (row.amount ?? 0), 0)).toBe(100_000_000);
  });
});

describe("overview", () => {
  it("counts whole days and words the countdown", () => {
    expect(daysBetween("2026-12-08", "2026-12-19")).toBe(11);
    expect(daysBetween("2026-12-19", "2026-12-08")).toBe(-11);
    expect(countdownLabel(null, "2026-12-08")).toBe("Tanggal belum ditentukan");
    expect(countdownLabel("2026-12-19", "2026-12-08")).toBe("11 hari lagi");
    expect(countdownLabel("2026-12-08", "2026-12-08")).toBe("Hari ini");
    expect(countdownLabel("2026-12-01", "2026-12-08")).toBe("Sudah berlangsung");
    expect(monthLabel("2026-12-19")).toBe("Desember 2026");
  });

  it("picks the open checklist tasks with the nearest deadlines", () => {
    const tasks = nextTasks(
      [
        item({ id: "late", date: "2027-01-01" }),
        item({ id: "done", date: "2026-01-01", done: true }),
        item({ id: "soon", date: "2026-12-10" }),
        item({ id: "vendor", module: "vendor", date: "2026-01-01" }),
        item({ id: "undated" }),
      ],
      2,
    );
    expect(tasks.map((task) => task.id)).toEqual(["soon", "late"]);
  });

  it("merges the wedding and dated rows into one agenda from today on", () => {
    const invitation = { id: "inv", akadAt: Date.UTC(2026, 11, 19, 1), resepsiAt: null } as Invitation;
    const events = upcomingEvents(
      invitation,
      [
        item({ id: "1", title: "Lunasi katering", module: "vendor", date: "2026-12-19" }),
        item({ id: "2", title: "Fitting", date: "2026-12-19", time: "09:00" }),
        item({ id: "3", title: "Cek sound", date: "2026-12-19", time: "09:00" }),
        item({ id: "4", title: "Sudah lewat", date: "2026-12-01" }),
        item({ id: "5", title: "Sudah selesai", date: "2026-12-20", done: true }),
        item({ id: "6", title: "Tanpa tanggal" }),
        item({ id: "7", title: "Modul lama", module: "sudah-dihapus", date: "2026-12-20" }),
        item({ id: "8", title: "Survei gedung", module: "survey-vendor", date: "2026-12-10" }),
        item({ id: "9", title: "Ambil cincin", date: "2026-12-19" }),
      ],
      "2026-12-08",
    );

    expect(events.map((event) => [event.day, event.time, event.title, event.source])).toEqual([
      ["2026-12-10", null, "Survei gedung", "Survey Vendor"],
      ["2026-12-19", null, "Ambil cincin", "Checklist"],
      ["2026-12-19", null, "Lunasi katering", "Vendor"],
      ["2026-12-19", "08:00", "Akad", "Hari pernikahan"],
      ["2026-12-19", "09:00", "Cek sound", "Checklist"],
      ["2026-12-19", "09:00", "Fitting", "Checklist"],
    ]);
    expect(events[3].href).toBe("/builder/inv");
    expect(events[0].href).toBe("/dashboard/survey-vendor");
  });

  it("lists the reception too, and nothing for an account without an invitation", () => {
    const invitation = { id: "inv", akadAt: null, resepsiAt: Date.UTC(2026, 11, 19, 4) } as Invitation;
    expect(upcomingEvents(invitation, [], "2026-12-08").map((event) => event.title)).toEqual(["Resepsi"]);
    expect(upcomingEvents(undefined, [], "2026-12-08")).toEqual([]);
  });
});
