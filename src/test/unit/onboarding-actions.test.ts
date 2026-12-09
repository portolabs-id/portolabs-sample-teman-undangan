import { describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import { completeOnboardingAction } from "@/app/(onboarding)/onboarding/actions";
import { onboardingInput } from "@/lib/invitations/schema";
import { getDb } from "@/lib/db";
import { invitations, plannerItems } from "@/lib/db/schema";
import { setTestEnv, attachTestDatabase } from "../support/env";
import { getRevalidatedPaths } from "../support/next";

const user = { id: "u1", email: "u1@example.com" };

vi.mock("@/lib/auth/server", () => ({
  requireUser: async () => user,
}));

const answers = onboardingInput.parse({
  groomName: "Rafi Pratama",
  brideName: "Dinda Kirana",
  template: "floral",
  akadAt: 1_800_000_000_000,
  venueName: "Gedung Kartika",
});

describe("completeOnboardingAction", () => {
  it("creates a draft invitation from the answers and returns its id", async () => {
    setTestEnv();
    attachTestDatabase();

    const { id } = await completeOnboardingAction(answers);

    const db = await getDb();
    const rows = await db.select().from(invitations).where(eq(invitations.userId, user.id));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      id,
      status: "draft",
      template: "floral",
      groomName: "Rafi Pratama",
      brideName: "Dinda Kirana",
      akadAt: 1_800_000_000_000,
      venueName: "Gedung Kartika",
    });
    expect(rows[0].slug).toMatch(/^rafi-pratama-dinda-kirana-/);
    expect(rows[0]).not.toHaveProperty("seedChecklist");
    expect(getRevalidatedPaths()).toEqual(["/dashboard"]);
  });

  it("fills the planner with a starter checklist and seserahan list by default", async () => {
    setTestEnv();
    attachTestDatabase();

    await completeOnboardingAction(answers);

    const db = await getDb();
    const items = await db.select().from(plannerItems).where(eq(plannerItems.userId, user.id));
    const checklist = items.filter((item) => item.module === "checklist");
    expect(checklist.length).toBeGreaterThan(10);
    expect(checklist.every((item) => (item.date ?? "").length === 10)).toBe(true);
    expect(items.filter((item) => item.module === "seserahan").length).toBeGreaterThan(5);
  });

  it("leaves checklist deadlines empty when no date was chosen", async () => {
    setTestEnv();
    attachTestDatabase();

    await completeOnboardingAction({ ...answers, akadAt: null, resepsiAt: null });

    const db = await getDb();
    const items = await db.select().from(plannerItems).where(eq(plannerItems.module, "checklist"));
    expect(items.length).toBeGreaterThan(10);
    expect(items.every((item) => item.date === null)).toBe(true);
  });

  it("spreads the budget over the budget page when one was given", async () => {
    setTestEnv();
    attachTestDatabase();

    await completeOnboardingAction({ ...answers, seedChecklist: false, budget: 100_000_000 });

    const db = await getDb();
    const rows = await db.select().from(plannerItems);
    expect(rows.every((row) => row.module === "budget")).toBe(true);
    expect(rows.reduce((sum, row) => sum + (row.amount ?? 0), 0)).toBe(100_000_000);
  });

  it("returns the existing invitation instead of creating a second one", async () => {
    setTestEnv();
    attachTestDatabase();
    const first = await completeOnboardingAction({ ...answers, seedChecklist: false });

    const second = await completeOnboardingAction({ ...answers, groomName: "Orang Lain", budget: 50_000_000 });

    expect(second.id).toBe(first.id);
    const db = await getDb();
    expect(await db.select().from(invitations)).toHaveLength(1);
    expect(await db.select().from(plannerItems)).toHaveLength(0);
  });

  it("leaves the planner empty when the couple wants to set it up themselves", async () => {
    setTestEnv();
    attachTestDatabase();

    const { id } = await completeOnboardingAction({ ...answers, seedChecklist: false });

    const db = await getDb();
    expect(await db.select().from(plannerItems)).toHaveLength(0);
    const [row] = await db.select().from(invitations).where(eq(invitations.id, id));
    expect(row.status).toBe("draft");
  });

  it("rejects answers without the couple's names and writes nothing", async () => {
    setTestEnv();
    attachTestDatabase();

    await expect(completeOnboardingAction({ ...answers, groomName: "" })).rejects.toThrow();

    const db = await getDb();
    expect(await db.select().from(invitations)).toHaveLength(0);
  });
});
