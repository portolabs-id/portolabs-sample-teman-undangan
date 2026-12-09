import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/server";
import { listInvitations } from "@/lib/invitations/queries";
import { parseGoal } from "@/lib/onboarding/goal";
import { OnboardingWizard } from "./onboarding-wizard";

export const metadata: Metadata = { title: "Mulai undangan Anda" };

// First stop after registering. Accounts that already own an invitation have
// nothing to set up here, so they go to the dashboard instead.
export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ tujuan?: string }> }) {
  const user = await requireUser();
  const [latest] = await listInvitations(user.id);
  if (latest) redirect("/dashboard");

  return <OnboardingWizard goal={parseGoal((await searchParams).tujuan)} />;
}
