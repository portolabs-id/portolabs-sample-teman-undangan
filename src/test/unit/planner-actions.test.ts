import { describe, expect, it, vi } from "vitest";
import {
  deleteItemAction, fillChecklistAction, saveItemAction, toggleItemAction,
} from "@/app/(app)/dashboard/[module]/actions";
import { createInvitation } from "@/lib/invitations/queries";
import { invitationInput } from "@/lib/invitations/schema";
import { requestOrderAction } from "@/app/(app)/dashboard/paket/actions";
import { activateOrderAction } from "@/app/(app)/admin/actions";
import { PLAN_REQUIRED } from "@/lib/plans/config";
import { getPendingOrder, getPlan } from "@/lib/plans/queries";
import { insertItems, listItems } from "@/lib/planner/queries";
import { checklistSeed } from "@/lib/planner/seeds";
import { attachTestDatabase, setTestEnv } from "../support/env";
import { getRevalidatedPaths, NotFoundError } from "../support/next";
import { grantPlan } from "../support/plan";

const user = { id: "u1", email: "u1@example.test" };

vi.mock("@/lib/auth/server", () => ({
  requireUser: async () => user,
}));

function form(values: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
}

describe("planner item actions", () => {
  it("creates, changes, completes and deletes a row for an account with a package", async () => {
    setTestEnv();
    attachTestDatabase();
    await grantPlan(user.id);

    await saveItemAction("vendor", null, form({ title: "Dapur Ibu Sari", amount: "15.000.000" }));
    const [created] = await listItems(user.id, "vendor");
    expect(created).toMatchObject({ title: "Dapur Ibu Sari", amount: 15_000_000, done: false });
    expect(getRevalidatedPaths()).toEqual(["/dashboard/vendor", "/dashboard"]);

    await saveItemAction("vendor", created.id, form({ title: "Dapur Bu Sari" }));
    await toggleItemAction("vendor", created.id, true);
    expect((await listItems(user.id, "vendor"))[0]).toMatchObject({ title: "Dapur Bu Sari", amount: null, done: true });

    await deleteItemAction("vendor", created.id);
    expect(await listItems(user.id, "vendor")).toEqual([]);
  });

  it("refuses every write while the account is browsing for free", async () => {
    setTestEnv();
    attachTestDatabase();

    await expect(saveItemAction("vendor", null, form({ title: "Dapur" }))).rejects.toThrow(PLAN_REQUIRED);
    await expect(toggleItemAction("vendor", "x", true)).rejects.toThrow(PLAN_REQUIRED);
    await expect(deleteItemAction("vendor", "x")).rejects.toThrow(PLAN_REQUIRED);
    expect(await listItems(user.id, "vendor")).toEqual([]);
  });

  it("keeps the moodboard for Premium and answers 404 for unknown modules", async () => {
    setTestEnv();
    attachTestDatabase();
    await grantPlan(user.id, "utama");

    await expect(saveItemAction("moodboard", null, form({ title: "Pelaminan" }))).rejects.toThrow(PLAN_REQUIRED);
    await expect(saveItemAction("tidak-ada", null, form({ title: "X" }))).rejects.toThrow(NotFoundError);
  });
});

describe("fillChecklistAction", () => {
  it("adds only the missing tasks, without a package and without deadlines when there is no date", async () => {
    setTestEnv();
    attachTestDatabase();
    await insertItems(user.id, "checklist", [{ title: "Foto prewedding" }, { title: "Tugas sendiri" }]);

    await fillChecklistAction();

    const items = await listItems(user.id, "checklist");
    expect(items).toHaveLength(checklistSeed(null, 0).length + 1);
    expect(items.filter((item) => item.title === "Foto prewedding")).toHaveLength(1);
    expect(items.every((item) => item.date === null)).toBe(true);
    expect(getRevalidatedPaths()).toEqual(["/dashboard"]);

    await fillChecklistAction();
    expect(await listItems(user.id, "checklist")).toHaveLength(items.length);
  });

  it("counts the deadlines from the wedding, or from the reception when there is no akad", async () => {
    setTestEnv();
    attachTestDatabase();
    const wedding = Date.UTC(2099, 0, 15, 2);
    await createInvitation(user.id, invitationInput.parse({
      groomName: "Rafi", brideName: "Dinda", template: "classic", resepsiAt: wedding,
    }));

    await fillChecklistAction();

    const items = await listItems(user.id, "checklist");
    expect(items.find((item) => item.title === "Gladi bersih dengan keluarga dan panitia")?.date).toBe("2099-01-13");
  });
});

describe("requestOrderAction", () => {
  it("opens a pending order and refuses an unknown package", async () => {
    setTestEnv();
    attachTestDatabase();

    await requestOrderAction("premium");

    expect((await getPendingOrder(user.id))?.plan).toBe("premium");
    expect(getRevalidatedPaths()).toEqual(["/dashboard/paket"]);
    await expect(requestOrderAction("gratis")).rejects.toThrow();
  });
});

describe("activateOrderAction", () => {
  it("answers 404 for anyone who is not an admin", async () => {
    setTestEnv({ ADMIN_EMAILS: "boss@example.test" });
    attachTestDatabase();
    await requestOrderAction("utama");
    const order = await getPendingOrder(user.id);

    await expect(activateOrderAction(order!.id)).rejects.toThrow(NotFoundError);
    expect(await getPlan(user.id)).toBeNull();
  });

  it("unlocks the buyer's package for an admin", async () => {
    setTestEnv({ ADMIN_EMAILS: user.email });
    attachTestDatabase();
    await requestOrderAction("utama");
    const order = await getPendingOrder(user.id);

    await activateOrderAction(order!.id);

    expect(await getPlan(user.id)).toBe("utama");
    expect(getRevalidatedPaths()).toContain("/admin");
  });
});
