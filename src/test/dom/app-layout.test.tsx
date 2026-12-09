import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { redirect } from "next/navigation";
import { captureRedirect } from "@/test/support/next";

vi.mock("@/lib/auth/server", () => ({
  requireUser: vi.fn(),
}));

import { requireUser } from "@/lib/auth/server";
import AppLayout from "@/app/(app)/layout";

const USER = { id: "u1", email: "a@b.com", name: "Rafi" };
describe("AppLayout", () => {
  it("wraps the page in the navigation rail, without locks on the menu", async () => {
    vi.mocked(requireUser).mockResolvedValue(USER as never);

    render(await AppLayout({ children: <p>inner content</p> }));

    expect(screen.getByText("inner content")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Menu utama" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Terkunci")).toBeNull();
  });

  it("propagates the redirect to /login when requireUser redirects", async () => {
    vi.mocked(requireUser).mockImplementation(() => {
      redirect("/login");
      throw new Error("unreachable");
    });

    const url = await captureRedirect(async () => {
      await AppLayout({ children: <p>inner content</p> });
    });

    expect(url).toBe("/login");
  });
});
