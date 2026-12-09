import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as navigation from "next/navigation";
import { attachTestDatabase } from "@/test/support/env";
import { grantPlan } from "@/test/support/plan";
import { getDb } from "@/lib/db";
import { invitations } from "@/lib/db/schema";

vi.mock("@/lib/auth/server", () => ({
  requireUser: vi.fn(),
}));

vi.mock("@/lib/auth/client", () => ({
  signOut: vi.fn(),
}));

import { signOut } from "@/lib/auth/client";
import { requireUser } from "@/lib/auth/server";
import SettingsPage from "@/app/(app)/dashboard/pengaturan/page";

const USER = { id: "u1", email: "rafi@example.test", name: "Rafi Pratama" };
const push = vi.fn();
const refresh = vi.fn();

beforeEach(() => {
  attachTestDatabase();
  vi.mocked(requireUser).mockResolvedValue(USER as never);
  vi.mocked(signOut).mockReset();
  push.mockClear();
  refresh.mockClear();
  vi.spyOn(navigation, "useRouter").mockReturnValue(
    { push, refresh } as unknown as ReturnType<typeof navigation.useRouter>,
  );
});

describe("SettingsPage", () => {
  it("shows the account and points a free account to the packages", async () => {
    render(await SettingsPage());

    expect(screen.getByRole("heading", { name: "Pengaturan" })).toBeInTheDocument();
    expect(screen.getByText("Rafi Pratama")).toBeInTheDocument();
    expect(screen.getByText("rafi@example.test")).toBeInTheDocument();
    expect(screen.getByText("Gratis (melihat-lihat)")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lihat paket" })).toHaveAttribute("href", "/dashboard/paket");
    expect(screen.queryByRole("heading", { name: "Data pernikahan" })).toBeNull();
  });

  it("shows the wedding with a way to change it, and the upgrade for Paket Utama", async () => {
    const db = await getDb();
    await db.insert(invitations).values({
      id: "i1", userId: "u1", slug: "rafi-dinda-111111", groomName: "Rafi", brideName: "Dinda",
      status: "draft", createdAt: 1, updatedAt: 2,
    });
    await grantPlan("u1", "utama");

    render(await SettingsPage());

    expect(screen.getByText("Paket Utama")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Naik ke Premium" })).toHaveAttribute("href", "/dashboard/paket");
    expect(screen.getByText("Rafi & Dinda")).toBeInTheDocument();
    expect(screen.getByText("/u/rafi-dinda-111111")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ubah di builder" })).toHaveAttribute("href", "/builder/i1");
  });

  it("offers no package link to a Premium account", async () => {
    await grantPlan("u1", "premium");

    render(await SettingsPage());

    expect(screen.getByText("Premium")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /paket|Premium/ })).toBeNull();
  });

  it("signs out and returns to the login page", async () => {
    const user = userEvent.setup();
    let finish!: () => void;
    vi.mocked(signOut).mockReturnValue(new Promise<void>((resolve) => { finish = resolve; }) as never);
    render(await SettingsPage());

    await user.click(screen.getByRole("button", { name: "Keluar" }));

    expect(await screen.findByRole("button", { name: "Keluar…" })).toBeDisabled();
    expect(push).not.toHaveBeenCalled();
    finish();
    await waitFor(() => expect(push).toHaveBeenCalledWith("/login"));
    expect(refresh).toHaveBeenCalled();
  });
});
