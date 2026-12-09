import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { listInvitations } from "@/lib/invitations/queries";
import { parseGoal } from "@/lib/onboarding/goal";
import { isThemeId } from "@/lib/themes/catalog";
import { OnboardingWizard } from "./onboarding-wizard";

export const metadata: Metadata = { title: "Mulai undangan Anda" };

// First stop after registering. Accounts that already own an invitation have
// nothing to set up here, so they go to the dashboard instead.
export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ tujuan?: string; tema?: string }> }) {
  const user = await requireUser();
  const [latest] = await listInvitations(user.id);
  if (latest) redirect("/dashboard");

  const { tujuan, tema } = await searchParams;
  return <OnboardingWizard goal={parseGoal(tujuan)} initialTemplate={isThemeId(tema) ? tema : undefined} />;
}
