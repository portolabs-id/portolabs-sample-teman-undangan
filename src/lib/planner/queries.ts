import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { plannerItems, type PlannerItem } from "@/lib/db/schema";
import type { ItemInput } from "./items";

export async function listItems(userId: string, module: string): Promise<PlannerItem[]> {
  const db = await getDb();
  return db
    .select()
    .from(plannerItems)
    .where(and(eq(plannerItems.userId, userId), eq(plannerItems.module, module)));
}

/** Every row of every module, for the dashboard summary and the calendar. */
export async function listAllItems(userId: string): Promise<PlannerItem[]> {
  const db = await getDb();
  return db.select().from(plannerItems).where(eq(plannerItems.userId, userId));
}

export type SeedRow = Partial<ItemInput> & { title: string };

/** Inserts rows for one module. `createdAt` grows by one per row so the given order is kept. */
export async function insertItems(userId: string, module: string, rows: readonly SeedRow[]): Promise<PlannerItem[]> {
  if (rows.length === 0) return [];
  const db = await getDb();
  const now = Date.now();
  const items: PlannerItem[] = rows.map((row, index) => ({
    id: crypto.randomUUID(),
    userId,
    module,
    title: row.title,
    category: row.category ?? "",
    amount: row.amount ?? null,
    amountPaid: row.amountPaid ?? null,
    date: row.date ?? null,
    time: row.time ?? null,
    contact: row.contact ?? "",
    link: row.link ?? null,
    note: row.note ?? "",
    done: false,
    createdAt: now + index,
    updatedAt: now + index,
  }));
  // D1 caps bound parameters per statement, so large seeds go in small batches.
  for (let start = 0; start < items.length; start += 6) {
    await db.insert(plannerItems).values(items.slice(start, start + 6));
  }
  return items;
}

function owned(userId: string, module: string, id: string) {
  return and(eq(plannerItems.id, id), eq(plannerItems.userId, userId), eq(plannerItems.module, module));
}

export async function updateItem(userId: string, module: string, id: string, input: ItemInput): Promise<void> {
  const db = await getDb();
  await db.update(plannerItems).set({ ...input, updatedAt: Date.now() }).where(owned(userId, module, id));
}

export async function setItemDone(userId: string, module: string, id: string, done: boolean): Promise<void> {
  const db = await getDb();
  await db.update(plannerItems).set({ done, updatedAt: Date.now() }).where(owned(userId, module, id));
}

export async function deleteItem(userId: string, module: string, id: string): Promise<void> {
  const db = await getDb();
  await db.delete(plannerItems).where(owned(userId, module, id));
}
