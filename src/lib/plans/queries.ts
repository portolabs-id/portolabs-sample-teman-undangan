import { and, asc, eq, inArray } from "drizzle-orm";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getDb } from "@/lib/db";
import { entitlements, planOrders, user, type PlanOrder } from "@/lib/db/schema";
import { PLANS, PLAN_REQUIRED, planCovers, type PlanKey } from "./config";

/** The package the account has paid for, or null while it is still browsing for free. */
export async function getPlan(userId: string): Promise<PlanKey | null> {
  const db = await getDb();
  const [row] = await db.select().from(entitlements).where(eq(entitlements.userId, userId));
  return row?.plan ?? null;
}

/** Guard for server actions: rejects when the account's package does not cover `required`. */
export async function requirePlan(userId: string, required: PlanKey = "utama"): Promise<PlanKey> {
  const plan = await getPlan(userId);
  if (!plan || !planCovers(plan, required)) throw new Error(PLAN_REQUIRED);
  return plan;
}

export async function getPendingOrder(userId: string): Promise<PlanOrder | null> {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(planOrders)
    .where(and(eq(planOrders.userId, userId), eq(planOrders.status, "pending")));
  return row ?? null;
}

/**
 * Opens an order for `plan`. An account has one pending order at most: asking
 * again changes its package and drops the payment link made for the old one.
 */
export async function requestOrder(userId: string, plan: PlanKey): Promise<PlanOrder> {
  const db = await getDb();
  const now = Date.now();
  const pending = await getPendingOrder(userId);
  if (pending) {
    await db.update(planOrders).set({ plan, paymentUrl: null, updatedAt: now }).where(eq(planOrders.id, pending.id));
    return { ...pending, plan, paymentUrl: null, updatedAt: now };
  }
  const order: PlanOrder = {
    id: crypto.randomUUID(), userId, plan, status: "pending", paymentUrl: null, createdAt: now, updatedAt: now,
  };
  await db.insert(planOrders).values(order);
  return order;
}

/** Remembers the payment link of an order, so the buyer can come back to it. */
export async function setOrderPaymentUrl(orderId: string, paymentUrl: string): Promise<void> {
  const db = await getDb();
  await db.update(planOrders).set({ paymentUrl, updatedAt: Date.now() }).where(eq(planOrders.id, orderId));
}

export type PendingOrder = PlanOrder & { userName: string; userEmail: string };

export async function listPendingOrders(): Promise<PendingOrder[]> {
  const db = await getDb();
  const orders = await db
    .select()
    .from(planOrders)
    .where(eq(planOrders.status, "pending"))
    .orderBy(asc(planOrders.createdAt));
  if (orders.length === 0) return [];

  const buyers = await db
    .select({ id: user.id, name: user.name, email: user.email })
    .from(user)
    .where(inArray(user.id, orders.map((order) => order.userId)));
  const byId = new Map(buyers.map((buyer) => [buyer.id, buyer]));

  return orders.map((order) => ({
    ...order,
    userName: byId.get(order.userId)?.name ?? "Akun terhapus",
    userEmail: byId.get(order.userId)?.email ?? "",
  }));
}

/**
 * Marks a pending order as paid and unlocks its package for the buyer. Returns
 * false when the order does not exist or was already handled, or when
 * `paidAmount` (given by the payment gateway) is less than the package costs.
 * A Premium account keeps Premium even if a later order is for Paket Utama.
 */
export async function markOrderPaid(orderId: string, paidAmount?: number): Promise<boolean> {
  const db = await getDb();
  const [order] = await db
    .select()
    .from(planOrders)
    .where(and(eq(planOrders.id, orderId), eq(planOrders.status, "pending")));
  if (!order) return false;
  if (paidAmount !== undefined && paidAmount < PLANS[order.plan].price) return false;

  const now = Date.now();
  const current = await getPlan(order.userId);
  const plan: PlanKey = current === "premium" ? "premium" : order.plan;

  await db.update(planOrders).set({ status: "paid", updatedAt: now }).where(eq(planOrders.id, orderId));
  await db
    .insert(entitlements)
    .values({ userId: order.userId, plan, activatedAt: now })
    .onConflictDoUpdate({ target: entitlements.userId, set: { plan, activatedAt: now } });
  return true;
}

/** Admins are listed by email in the `ADMIN_EMAILS` variable, separated by commas. */
export async function isAdmin(email: string): Promise<boolean> {
  const { env } = await getCloudflareContext({ async: true });
  const admins = (env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email.trim().toLowerCase());
}
