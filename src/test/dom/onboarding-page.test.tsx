import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { attachTestDatabase } from "@/test/support/env";
import { captureRedirect } from "@/test/support/next";
import { getDb } from "@/lib/db";
import { invitations } from "@/lib/db/schema";

vi.mock("@/lib/auth/server", () => ({
  requireUser: vi.fn(),
}));

vi.mock("@/app/(onboarding)/onboarding/actions", () => ({
  completeOnboardingAction: vi.fn(),
}));

import { requireUser } from "@/lib/auth/server";
import OnboardingPage, { metadata } from "@/app/(onboarding)/onboarding/page";

const USER = { id: "u1", email: "a@b.com" };

const onboardingPage = (tujuan?: string, tema?: string) =>
  OnboardingPage({ searchParams: Promise.resolve({ tujuan, tema }) });

describe("OnboardingPage", () => {
  it("shows the first wizard step to an account without an invitation", async () => {
    attachTestDatabase();
    vi.mocked(requireUser).mockResolvedValue(USER as never);

    render(await onboardingPage());

    expect(screen.getByRole("heading", { name: "Siapa yang menikah?" })).toBeInTheDocument();
    expect(metadata.title).toBe("Mulai undangan Anda");
  });

  it("hands a known theme from the link to the wizard and drops an unknown one", async () => {
    attachTestDatabase();
    vi.mocked(requireUser).mockResolvedValue(USER as never);

    const known = await onboardingPage("undangan", "kartu-pos");
    expect(known.props).toEqual({ goal: "undangan", initialTemplate: "kartu-pos" });

    const unknown = await onboardingPage(undefined, "tidak-ada");
    expect(unknown.props).toEqual({ goal: "planner", initialTemplate: undefined });
  });

  it("redirects to the dashboard when the account already has an invitation", async () => {
    attachTestDatabase();
    vi.mocked(requireUser).mockResolvedValue(USER as never);
    const db = await getDb();
    await db.insert(invitations).values({
      id: "i1",
      userId: "u1",
      slug: "budi-siti-111111",
      groomName: "Budi",
      brideName: "Siti",
      status: "draft",
      createdAt: 1,
      updatedAt: 2,
    });

    const url = await captureRedirect(async () => {
      render(await onboardingPage());
    });

    expect(url).toBe("/dashboard");
  });
});
