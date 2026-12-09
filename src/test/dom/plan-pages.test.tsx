import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { attachTestDatabase, setTestEnv } from "@/test/support/env";
import { captureRedirect, NotFoundError } from "@/test/support/next";
import { grantPlan } from "@/test/support/plan";
import { getDb } from "@/lib/db";
import { invitations, photos, user as userTable } from "@/lib/db/schema";
import { requestOrder, setOrderPaymentUrl } from "@/lib/plans/queries";
import { insertItems } from "@/lib/planner/queries";

vi.mock("@/lib/auth/server", () => ({
  requireUser: vi.fn(),
}));

vi.mock("@/app/(app)/dashboard/[module]/actions", () => ({
  saveItemAction: vi.fn(),
  toggleItemAction: vi.fn(),
  deleteItemAction: vi.fn(),
  fillChecklistAction: vi.fn(),
}));

import { requireUser } from "@/lib/auth/server";
import PlansPage from "@/app/(app)/dashboard/paket/page";
import AdminOrdersPage from "@/app/(app)/admin/page";
import { checklistSeed } from "@/lib/planner/seeds";
import PlannerModulePage, { generateMetadata } from "@/app/(app)/dashboard/[module]/page";
import PreviewPage from "@/app/preview/[id]/page";

const USER = { id: "u1", email: "boss@example.test", name: "Boss" };

function setup(env: Record<string, unknown> = {}) {
  setTestEnv(env);
  attachTestDatabase();
  vi.mocked(requireUser).mockResolvedValue(USER as never);
}

const plansPage = (bayar?: string) => PlansPage({ searchParams: Promise.resolve({ bayar }) });
const moduleParams = (key: string) => ({ params: Promise.resolve({ module: key }) });

describe("PlansPage", () => {
  it("offers both packages to a free account", async () => {
    setup();

    render(await plansPage());

    expect(screen.getByRole("button", { name: "Ambil Paket Utama" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Ambil Premium" })).toBeEnabled();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("shows that an order is waiting for confirmation", async () => {
    setup();
    await requestOrder("u1", "utama");

    render(await plansPage());

    expect(screen.getByRole("status")).toHaveTextContent("Pesanan Paket Utama sedang menunggu konfirmasi pembayaran.");
    expect(screen.getByRole("button", { name: "Menunggu konfirmasi" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Ambil Premium" })).toBeEnabled();
  });

  it("points back to the payment link of an order that waits for payment", async () => {
    setup();
    const order = await requestOrder("u1", "utama");
    await setOrderPaymentUrl(order.id, "https://flip.id/$portolabs/#utama");

    render(await plansPage());

    expect(screen.getByRole("status")).toHaveTextContent("Pesanan Paket Utama menunggu pembayaran.");
    expect(screen.getByRole("link", { name: "Lanjutkan pembayaran" })).toHaveAttribute("href", "https://flip.id/$portolabs/#utama");
    expect(screen.getByRole("button", { name: "Lanjutkan pembayaran" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Ambil Premium" })).toBeEnabled();
  });

  it("says what happened after coming back from the payment page", async () => {
    setup();
    const done = render(await plansPage("selesai"));
    expect(screen.getByRole("alert")).toHaveTextContent(/^Terima kasih\./);
    done.unmount();

    const failed = render(await plansPage("gagal"));
    expect(screen.getByRole("alert")).toHaveTextContent("Link pembayaran belum bisa dibuat.");
    failed.unmount();

    render(await plansPage("apa-saja"));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("drops the notice once the package is active", async () => {
    setup();
    await grantPlan("u1", "utama");

    render(await plansPage("selesai"));

    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("marks the active package and still offers the upgrade", async () => {
    setup();
    await grantPlan("u1", "utama");

    render(await plansPage());

    expect(screen.getAllByText("Paket aktif")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Ambil Premium" })).toBeInTheDocument();
  });

  it("marks both packages as active for Premium", async () => {
    setup();
    await grantPlan("u1", "premium");

    render(await plansPage());

    expect(screen.getAllByText("Paket aktif")).toHaveLength(2);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("AdminOrdersPage", () => {
  it("answers 404 for anyone who is not an admin", async () => {
    setup({ ADMIN_EMAILS: "someone-else@example.test" });

    await expect(AdminOrdersPage()).rejects.toThrow(NotFoundError);
  });

  it("tells the admin when nothing is waiting", async () => {
    setup({ ADMIN_EMAILS: USER.email });

    render(await AdminOrdersPage());

    expect(screen.getByRole("heading", { name: "Tidak ada pesanan menunggu" })).toBeInTheDocument();
  });

  it("lists pending orders with the buyer and an activate button", async () => {
    setup({ ADMIN_EMAILS: USER.email });
    const db = await getDb();
    await db.insert(userTable).values({ id: "u2", name: "Rafi", email: "rafi@example.test" });
    await requestOrder("u2", "premium");
    await requestOrder("ghost", "utama");

    render(await AdminOrdersPage());

    expect(screen.getByText("Rafi")).toBeInTheDocument();
    expect(screen.getByText(/^rafi@example\.test · Premium · Rp50.000 · /)).toBeInTheDocument();
    expect(screen.getByText("Akun terhapus")).toBeInTheDocument();
    expect(screen.getByText(/^Paket Utama · Rp30.000 · /)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Aktifkan" })).toHaveLength(2);
  });
});

describe("PlannerModulePage", () => {
  it("names the page after its module", async () => {
    expect(await generateMetadata(moduleParams("hari-h"))).toEqual({ title: "Rundown Hari-H" });
    expect(await generateMetadata(moduleParams("tidak-ada"))).toEqual({ title: "Tidak ditemukan" });
  });

  it("answers 404 for an unknown module", async () => {
    setup();

    await expect(PlannerModulePage(moduleParams("tidak-ada"))).rejects.toThrow(NotFoundError);
  });

  it("shows the rows but marks the page as locked for a free account", async () => {
    setup();
    await insertItems("u1", "checklist", [
      { title: "Belakangan", date: "2027-02-01" },
      { title: "Duluan", date: "2027-01-01" },
    ]);

    render(await PlannerModulePage(moduleParams("checklist")));

    expect(screen.getByRole("heading", { name: "Checklist" })).toBeInTheDocument();
    expect(screen.getByText("Terkunci")).toBeInTheDocument();
    expect(screen.getByText(/Menambah dan mengubah checklist terbuka setelah Paket Utama aktif/)).toBeInTheDocument();
    const titles = screen.getAllByRole("checkbox").map((box) => box.getAttribute("aria-label"));
    expect(titles).toEqual(["Selesai: Duluan", "Selesai: Belakangan"]);
    // Neither row is from the full checklist, so all of it is on offer.
    expect(screen.getByText(/^Checklist lengkap berisi \d+ tugas lain$/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tambahkan semuanya" })).toBeInTheDocument();
  });

  it("stops offering the full checklist once the account has all of it", async () => {
    setup();
    await insertItems("u1", "checklist", checklistSeed(null, 0));

    render(await PlannerModulePage(moduleParams("checklist")));

    expect(screen.queryByRole("button", { name: "Tambahkan semuanya" })).toBeNull();
  });

  it("drops the lock once the package covers the module, and keeps it for Premium pages", async () => {
    setup();
    await grantPlan("u1", "utama");

    const { unmount } = render(await PlannerModulePage(moduleParams("vendor")));
    expect(screen.queryByText("Terkunci")).toBeNull();
    unmount();

    render(await PlannerModulePage(moduleParams("moodboard")));
    expect(screen.getByText("Terkunci")).toBeInTheDocument();
    expect(screen.getByText(/terbuka setelah Premium aktif/)).toBeInTheDocument();
  });
});

describe("PreviewPage", () => {
  const previewParams = (id: string) => ({ params: Promise.resolve({ id }) });

  it("sends an account without a package to the packages", async () => {
    setup();

    expect(await captureRedirect(() => PreviewPage(previewParams("i1")))).toBe("/dashboard/paket");
  });

  it("answers 404 for an invitation the account does not own", async () => {
    setup();
    await grantPlan("u1");
    const db = await getDb();
    await db.insert(invitations).values({
      id: "i2", userId: "someone-else", slug: "a-b-222222", groomName: "A", brideName: "B",
      status: "draft", createdAt: 1, updatedAt: 1,
    });

    await expect(PreviewPage(previewParams("i2"))).rejects.toThrow(NotFoundError);
    await expect(PreviewPage(previewParams("missing"))).rejects.toThrow(NotFoundError);
  });

  it("renders the owner's draft in its template, without an RSVP form", async () => {
    setup();
    await grantPlan("u1");
    const db = await getDb();
    await db.insert(invitations).values({
      id: "i1", userId: "u1", slug: "budi-siti-111111", groomName: "Budi", brideName: "Siti",
      status: "draft", createdAt: 1, updatedAt: 1,
    });
    await db.insert(photos).values({ id: "p1", invitationId: "i1", r2Key: "g1.jpg", order: 0, createdAt: 1 });

    const { container } = render(await PreviewPage(previewParams("i1")));

    expect(screen.getByRole("note")).toHaveTextContent("Pratinjau. Hanya Anda yang bisa membuka halaman ini.");
    expect(container).toHaveTextContent("Budi");
    expect(container).toHaveTextContent("Siti");
    expect(screen.queryByRole("button", { name: "Kirim" })).toBeNull();
  });
});
