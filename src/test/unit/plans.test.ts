import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { entitlements, planOrders, user as userTable } from "@/lib/db/schema";
import { PLANS, PLAN_REQUIRED, discountPercent, formatRupiah, planCovers } from "@/lib/plans/config";
import {
  getPendingOrder, getPlan, isAdmin, listPendingOrders, markOrderPaid, requestOrder, requirePlan,
} from "@/lib/plans/queries";
import { attachTestDatabase, setTestEnv } from "../support/env";
import { grantPlan } from "../support/plan";

describe("plan config", () => {
  it("lets Premium use everything and Paket Utama everything but Premium features", () => {
    expect(planCovers(null, "utama")).toBe(false);
    expect(planCovers("utama", "utama")).toBe(true);
    expect(planCovers("utama", "premium")).toBe(false);
    expect(planCovers("premium", "utama")).toBe(true);
    expect(planCovers("premium", "premium")).toBe(true);
  });

  it("formats rupiah with Indonesian thousands separators", () => {
    expect(formatRupiah(49_000)).toBe("Rp49.000");
    expect(formatRupiah(0)).toBe("Rp0");
  });

  it("computes the discount from the struck-through price", () => {
    expect(discountPercent({ ...PLANS.utama, price: 50, wasPrice: 200 })).toBe(75);
  });
});

describe("getPlan and requirePlan", () => {
  it("treats an account without an entitlement as browsing for free", async () => {
    setTestEnv();
    attachTestDatabase();

    expect(await getPlan("u1")).toBeNull();
    await expect(requirePlan("u1")).rejects.toThrow(PLAN_REQUIRED);
  });

  it("accepts a package that covers the feature and rejects one that does not", async () => {
    setTestEnv();
    attachTestDatabase();
    await grantPlan("u1", "utama");
    await grantPlan("u2", "premium");

    expect(await requirePlan("u1")).toBe("utama");
    await expect(requirePlan("u1", "premium")).rejects.toThrow(PLAN_REQUIRED);
    expect(await requirePlan("u2", "premium")).toBe("premium");
  });
});

describe("orders", () => {
  it("opens one pending order per account and changes its package when asked again", async () => {
    setTestEnv();
    attachTestDatabase();
    expect(await getPendingOrder("u1")).toBeNull();

    const first = await requestOrder("u1", "utama");
    const second = await requestOrder("u1", "premium");

    expect(second.id).toBe(first.id);
    expect(second.plan).toBe("premium");
    const db = await getDb();
    expect(await db.select().from(planOrders)).toHaveLength(1);
    expect((await getPendingOrder("u1"))?.plan).toBe("premium");
  });

  it("lists pending orders oldest first with the buyer's name and email", async () => {
    setTestEnv();
    attachTestDatabase();
    expect(await listPendingOrders()).toEqual([]);

    const db = await getDb();
    await db.insert(userTable).values({ id: "u1", name: "Rafi", email: "rafi@example.test" });
    await db.insert(planOrders).values([
      { id: "o2", userId: "ghost", plan: "premium", status: "pending", createdAt: 2, updatedAt: 2 },
      { id: "o1", userId: "u1", plan: "utama", status: "pending", createdAt: 1, updatedAt: 1 },
      { id: "o0", userId: "u1", plan: "utama", status: "paid", createdAt: 0, updatedAt: 0 },
    ]);

    const orders = await listPendingOrders();

    expect(orders.map((order) => [order.id, order.userName, order.userEmail])).toEqual([
      ["o1", "Rafi", "rafi@example.test"],
      ["o2", "Akun terhapus", ""],
    ]);
  });

  it("marks an order paid once and unlocks the package", async () => {
    setTestEnv();
    attachTestDatabase();
    const order = await requestOrder("u1", "utama");

    expect(await markOrderPaid("missing")).toBe(false);
    expect(await markOrderPaid(order.id)).toBe(true);
    expect(await markOrderPaid(order.id)).toBe(false);

    expect(await getPlan("u1")).toBe("utama");
    expect(await getPendingOrder("u1")).toBeNull();
  });

  it("upgrades to Premium, and never downgrades a Premium account", async () => {
    setTestEnv();
    attachTestDatabase();
    await grantPlan("u1", "utama");

    await markOrderPaid((await requestOrder("u1", "premium")).id);
    expect(await getPlan("u1")).toBe("premium");

    await markOrderPaid((await requestOrder("u1", "utama")).id);
    expect(await getPlan("u1")).toBe("premium");
    const db = await getDb();
    expect(await db.select().from(entitlements).where(eq(entitlements.userId, "u1"))).toHaveLength(1);
  });
});

describe("isAdmin", () => {
  it("matches the listed emails regardless of case and spacing", async () => {
    setTestEnv({ ADMIN_EMAILS: " Boss@Example.test , ops@example.test,, " });

    expect(await isAdmin("boss@example.test")).toBe(true);
    expect(await isAdmin(" OPS@example.test ")).toBe(true);
    expect(await isAdmin("someone@example.test")).toBe(false);
  });

  it("admits nobody when the variable is not set", async () => {
    setTestEnv();

    expect(await isAdmin("boss@example.test")).toBe(false);
    expect(await isAdmin("")).toBe(false);
  });
});
