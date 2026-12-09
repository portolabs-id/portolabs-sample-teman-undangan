import { describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import { setInvitationStatusAction } from "@/app/(app)/dashboard/actions";
import { createInvitation } from "@/lib/invitations/queries";
import { invitationInput } from "@/lib/invitations/schema";
import { getDb } from "@/lib/db";
import { invitations } from "@/lib/db/schema";
import { grantPlan } from "../support/plan";
import { setTestEnv, attachTestDatabase } from "../support/env";
import { getRevalidatedPaths } from "../support/next";

const user = { id: "u1", email: "u1@example.com" };

vi.mock("@/lib/auth/server", () => ({
  requireUser: async () => user,
}));

const baseInput = invitationInput.parse({ groomName: "Budi", brideName: "Siti" });

describe("setInvitationStatusAction", () => {
  it("flips the status and revalidates the dashboard and builder paths", async () => {
    setTestEnv();
    attachTestDatabase();
    await grantPlan(user.id);
    const created = await createInvitation(user.id, baseInput);

    await setInvitationStatusAction(created.id, "published");

    const db = await getDb();
    const [row] = await db.select().from(invitations).where(eq(invitations.id, created.id));
    expect(row.status).toBe("published");
    expect(getRevalidatedPaths()).toEqual(["/dashboard", "/dashboard/undangan", `/builder/${created.id}`]);
  });
});

describe("dashboard actions without a package", () => {
  it("refuses to write while the account is browsing for free", async () => {
    setTestEnv();
    attachTestDatabase();
    const created = await createInvitation(user.id, baseInput);

    await expect(setInvitationStatusAction(created.id, "published")).rejects.toThrow("PLAN_REQUIRED");
  });
});
