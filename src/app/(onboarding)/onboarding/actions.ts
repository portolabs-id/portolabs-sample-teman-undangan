"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/server";
import { createInvitation, listInvitations } from "@/lib/invitations/queries";
import { insertItems } from "@/lib/planner/queries";
import { budgetSeed, checklistSeed, seserahanSeed } from "@/lib/planner/seeds";
import { onboardingInput, type OnboardingInput } from "@/lib/invitations/schema";

/**
 * Turns the answers of the post-registration wizard into the account's first
 * invitation. The id is returned instead of redirecting so the client decides
 * where to go and can show an error when the call fails. An account has one
 * invitation: answering again leads back to it instead of creating a second.
 */
export async function completeOnboardingAction(raw: OnboardingInput): Promise<{ id: string }> {
  const user = await requireUser();
  const { seedChecklist, budget, ...input } = onboardingInput.parse(raw);
  const [existing] = await listInvitations(user.id);
  if (existing) return { id: existing.id };

  const invitation = await createInvitation(user.id, input);
  // Seeding is the one planner write that needs no package: it is what makes
  // the dashboard worth looking around before buying.
  if (seedChecklist) {
    await insertItems(user.id, "checklist", checklistSeed(input.akadAt ?? input.resepsiAt, Date.now()));
    await insertItems(user.id, "seserahan", seserahanSeed());
  }

  if (budget) await insertItems(user.id, "budget", budgetSeed(budget));
  revalidatePath("/dashboard");
  return { id: invitation.id };
}
