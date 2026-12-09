import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { attachTestDatabase } from "@/test/support/env";
import { captureRedirect } from "@/test/support/next";
import { grantPlan } from "@/test/support/plan";
import { getDb } from "@/lib/db";
import { invitations, rsvps } from "@/lib/db/schema";
import { insertItems, setItemDone } from "@/lib/planner/queries";

vi.mock("@/lib/auth/server", () => ({
  requireUser: vi.fn(),
}));

import { requireUser } from "@/lib/auth/server";
import DashboardPage from "@/app/(app)/dashboard/page";
import InvitationsPage from "@/app/(app)/dashboard/undangan/page";
import CalendarPage from "@/app/(app)/dashboard/kalender/page";

const USER = { id: "u1", email: "a@b.com" };
const DRAFT = {
  id: "i1", userId: "u1", slug: "budi-siti-111111", groomName: "Budi", brideName: "Siti",
  status: "draft" as const, createdAt: 1, updatedAt: 2,
};
const FAR_FUTURE = Date.UTC(2099, 0, 15, 3);

async function setup() {
  attachTestDatabase();
  vi.mocked(requireUser).mockResolvedValue(USER as never);
  return getDb();
}

describe("DashboardPage", () => {
  it("redirects to the onboarding wizard when the user has no invitations", async () => {
    await setup();

    const url = await captureRedirect(async () => {
      render(await DashboardPage());
    });

    expect(url).toBe("/onboarding");
  });

  it("invites a free account to look around and shows an empty summary", async () => {
    const db = await setup();
    await db.insert(invitations).values(DRAFT);

    render(await DashboardPage());

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Budi & Siti");
    expect(screen.getByText("Tanggal belum ditentukan")).toBeInTheDocument();
    expect(screen.getByText("Gratis")).toBeInTheDocument();
    expect(screen.getByText("/u/budi-siti-111111")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Buka undangan" })).toBeNull();
    expect(screen.getByText(/^Belum ada kabar\./)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Anda sedang melihat-lihat" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lihat paket" })).toHaveAttribute("href", "/dashboard/paket");
    expect(screen.getByText("Tidak ada tugas yang menunggu.")).toBeInTheDocument();
    expect(screen.getByText("Draf")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pratinjau" })).toHaveAttribute("href", "/dashboard/paket");
  });

  it("summarises the checklist, budget, guests and RSVPs for an account with a package", async () => {
    const db = await setup();
    await grantPlan("u1");
    await db.insert(invitations).values({
      ...DRAFT, status: "published", akadAt: FAR_FUTURE, venueName: "Gedung Kartika",
    });
    const [done] = await insertItems("u1", "checklist", [
      { title: "Pesan gedung", category: "Acara", date: "2099-01-01" },
      { title: "Cetak suvenir" },
    ]);
    await setItemDone("u1", "checklist", done.id, true);
    await insertItems("u1", "checklist", [{ title: "Fitting busana", category: "Rias & busana", date: "2099-01-02" }]);
    await insertItems("u1", "budget", [{ title: "Gedung", amount: 20_000_000, amountPaid: 5_000_000 }]);
    await insertItems("u1", "tamu", [{ title: "Budi", amount: 3 }]);
    await db.insert(rsvps).values([
      { id: "r1", invitationId: "i1", guestName: "Ayu Wulandari", attendance: "yes", headcount: 2, message: "Selamat ya!", createdAt: 1 },
      { id: "r2", invitationId: "i1", guestName: "budi", attendance: "no", headcount: 1, createdAt: 2 },
      { id: "r3", invitationId: "i1", guestName: "Sari", attendance: "maybe", headcount: 1, createdAt: 3 },
    ]);

    const { container } = render(await DashboardPage());

    expect(screen.queryByRole("heading", { name: "Anda sedang melihat-lihat" })).toBeNull();
    expect(screen.getByText(/^15 Jan 2099 · Gedung Kartika · \d+ hari lagi$/)).toBeInTheDocument();
    expect(screen.getByText("Paket Utama")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Buka undangan" })).toHaveAttribute("href", "/u/budi-siti-111111");
    expect(screen.getByRole("link", { name: "Pratinjau" })).toHaveAttribute("href", "/preview/i1");
    const card = (href: string) => container.querySelector(`.home-cards a[href="${href}"]`);
    expect(card("/dashboard/checklist")).toHaveTextContent("Checklist1/3tugas selesai");
    expect(card("/dashboard/budget")).toHaveTextContent("DialokasikanRp20.000.000dibayar Rp5.000.000");
    expect(card("/dashboard/tamu")).toHaveTextContent("Tamu13 kursi");
    expect(card("/builder/i1/rsvps")).toHaveTextContent("Konfirmasi hadir23 respons");
    const fitting = screen.getByText("Fitting busana").closest("li");
    expect(fitting).toHaveTextContent("Rias & busana");
    expect(fitting).toHaveTextContent("2 Jan 2099");
    expect(screen.getByText("Cetak suvenir").closest("li")?.querySelector(".feed__date")).toBeNull();

    const guest = (name: string) => screen.getByText(name).closest("li");
    expect(guest("Ayu Wulandari")).toHaveTextContent("AW");
    expect(guest("Ayu Wulandari")).toHaveTextContent("Selamat ya!");
    expect(guest("Ayu Wulandari")).toHaveTextContent("Hadir · 2");
    expect(guest("budi")).toHaveTextContent("B");
    expect(guest("budi")).toHaveTextContent("Tidak hadir");
    expect(guest("budi")).toHaveTextContent("1 Jan 1970");
    expect(guest("Sari")).toHaveTextContent("Mungkin");
    const names = [...container.querySelectorAll(".feed__avatar")].map((el) => el.nextElementSibling?.firstChild?.textContent);
    expect(names).toEqual(["Sari", "budi", "Ayu Wulandari"]);
    expect(screen.queryByText("Pesan gedung")).toBeNull();
    expect(screen.getByText("Terbit")).toBeInTheDocument();
  });
});

describe("InvitationsPage", () => {
  it("lists the invitations with locked actions for a free account", async () => {
    const db = await setup();
    await db.insert(invitations).values(DRAFT);

    render(await InvitationsPage());

    expect(screen.getByRole("heading", { name: "Undangan Saya" })).toBeInTheDocument();
    expect(screen.getByText("Budi & Siti")).toBeInTheDocument();
    expect(screen.getByText(/Satu paket berlaku untuk satu undangan\./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Terbitkan" })).toHaveAttribute("href", "/dashboard/paket");
    expect(screen.getByRole("link", { name: "Pratinjau" })).toHaveAttribute("href", "/dashboard/paket");
    expect(screen.getByRole("link", { name: "Lihat paketnya" })).toBeInTheDocument();
  });

  it("offers publishing, but no second invitation, once a package is active", async () => {
    const db = await setup();
    await grantPlan("u1");
    await db.insert(invitations).values(DRAFT);

    render(await InvitationsPage());

    expect(screen.queryByRole("link", { name: "Lihat paketnya" })).toBeNull();
    expect(screen.getByRole("button", { name: "Terbitkan" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pratinjau" })).toHaveAttribute("href", "/preview/i1");
    expect(screen.queryByText("Undangan baru")).toBeNull();
  });
});

describe("CalendarPage", () => {
  it("explains how the agenda fills up when nothing has a date", async () => {
    const db = await setup();
    await db.insert(invitations).values(DRAFT);

    render(await CalendarPage());

    expect(screen.getByRole("heading", { name: "Belum ada agenda" })).toBeInTheDocument();
  });

  it("groups the wedding and dated rows by month", async () => {
    const db = await setup();
    await db.insert(invitations).values({ ...DRAFT, akadAt: FAR_FUTURE });
    await insertItems("u1", "checklist", [
      { title: "Fitting busana", date: "2099-01-02" },
      { title: "Gladi bersih", date: "2099-02-01" },
    ]);

    render(await CalendarPage());

    expect(screen.getByRole("heading", { name: "Januari 2099" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Februari 2099" })).toBeInTheDocument();
    expect(screen.getByText("2 Jan 2099 · Checklist")).toBeInTheDocument();
    expect(screen.getByText("15 Jan 2099 · 10:00 · Hari pernikahan")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Buka" })[0]).toHaveAttribute("href", "/dashboard/checklist");
  });
});
