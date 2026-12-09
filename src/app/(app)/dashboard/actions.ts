"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/server";
import { getInvitationForOwner, setStatus } from "@/lib/invitations/queries";
import { requirePlan } from "@/lib/plans/queries";
import { PLAN_REQUIRED, planCovers } from "@/lib/plans/config";
import { requiredPlanFor } from "@/lib/themes/catalog";

export async function setInvitationStatusAction(id: string, next: "draft" | "published") {
  const user = await requireUser();
  const plan = await requirePlan(user.id);
  if (next === "published") {
    // A draft may carry a Premium theme picked while browsing; publishing it needs the package.
    const invitation = await getInvitationForOwner(user.id, id);
    if (invitation && !planCovers(plan, requiredPlanFor(invitation.template))) throw new Error(PLAN_REQUIRED);
  }
  await setStatus(user.id, id, next);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/undangan");
  revalidatePath(`/builder/${id}`);
}
