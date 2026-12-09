"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/server";
import { setStatus } from "@/lib/invitations/queries";
import { requirePlan } from "@/lib/plans/queries";

export async function setInvitationStatusAction(id: string, next: "draft" | "published") {
  const user = await requireUser();
  await requirePlan(user.id);
  await setStatus(user.id, id, next);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/undangan");
  revalidatePath(`/builder/${id}`);
}
