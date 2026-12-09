import { getDb } from "@/lib/db";
import { entitlements } from "@/lib/db/schema";
import type { PlanKey } from "@/lib/plans/config";

/** Gives an account an active package, as if an admin had confirmed its payment. */
export async function grantPlan(userId: string, plan: PlanKey = "utama"): Promise<void> {
  const db = await getDb();
  await db.insert(entitlements).values({ userId, plan, activatedAt: 1 });
}
