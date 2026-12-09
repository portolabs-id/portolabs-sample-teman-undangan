import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { deleteItemAction, saveItemAction, toggleItemAction } from "@/app/(app)/dashboard/[module]/actions";
import { PlannerBoard } from "@/components/app/planner-board";
import type { PlannerItem } from "@/lib/db/schema";
import { getModule } from "@/lib/planner/modules";

vi.mock("@/app/(app)/dashboard/[module]/actions", () => ({
  saveItemAction: vi.fn(),
  toggleItemAction: vi.fn(),
  deleteItemAction: vi.fn(),
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

const planner = (key: string) => getModule(key)!;

function item(overrides: Partial<PlannerItem>): PlannerItem {
  return {
    id: "a", userId: "u1", module: "x", title: "Baris", category: "", amount: null, amountPaid: null,
    date: null, time: null, contact: "", link: null, note: "", done: false, createdAt: 1, updatedAt: 1,
    ...overrides,
  };
}

const vendors = [
  item({
    id: "v1", title: "Dapur Ibu Sari", category: "Katering", amount: 15_000_000, amountPaid: 5_000_000,
    date: "2026-12-01", contact: "0812", note: "DP dulu",
  }),
  item({ id: "v2", title: "Tenda Jaya" }),
];

describe("PlannerBoard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows the module's empty state and totals when there are no rows", () => {
    render(<PlannerBoard planner={planner("vendor")} items={[]} locked={false} />);

    expect(screen.getByRole("heading", { name: "Belum ada vendor" })).toBeInTheDocument();
    expect(screen.getByText("Total harga").nextSibling).toHaveTextContent("Rp0");
  });

  it("groups rows by category and describes each one", () => {
    render(<PlannerBoard planner={planner("vendor")} items={vendors} locked={false} />);

    expect(screen.getByRole("heading", { name: "Katering" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tanpa kategori" })).toBeInTheDocument();
    expect(screen.getByText("1 Des 2026 · Rp15.000.000 · dibayar Rp5.000.000 · 0812")).toBeInTheDocument();
    expect(screen.getByText("DP dulu")).toBeInTheDocument();
    expect(screen.getByText("Sisa tagihan").nextSibling).toHaveTextContent("Rp10.000.000");
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("lists ungrouped modules flat, with times, counts with their unit, and links", () => {
    const { unmount } = render(
      <PlannerBoard planner={planner("hari-h")} items={[item({ title: "Akad", time: "08:00" })]} locked={false} />,
    );
    expect(screen.getByText("08:00")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 2 })).toBeNull();
    unmount();

    render(
      <PlannerBoard
        planner={planner("tamu")}
        items={[item({ title: "Budi", category: "Teman", amount: 3, done: true })]}
        locked={false}
      />,
    );
    expect(screen.getByText("3 orang")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Undangan terkirim: Budi" })).toBeChecked();
    expect(screen.getByText("Budi").closest("li")).toHaveClass("is-done");
  });

  it("opens links in a new tab", () => {
    render(
      <PlannerBoard
        planner={planner("musik")}
        items={[item({ title: "Lagu", category: "Akad", link: "https://lagu.example/x" })]}
        locked={false}
      />,
    );

    const link = screen.getByRole("link", { name: "Buka link" });
    expect(link).toHaveAttribute("href", "https://lagu.example/x");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("opens the package dialog instead of changing anything while locked", async () => {
    const user = userEvent.setup();
    render(
      <PlannerBoard
        planner={planner("moodboard")}
        items={[item({ title: "Pelaminan", category: "Dekorasi" })]}
        locked
      />,
    );

    await user.click(screen.getByRole("button", { name: "Tambah referensi" }));
    expect(screen.getByRole("dialog", { name: "Premium" })).toBeInTheDocument();
    expect(screen.getByText("Fitur moodboard terbuka begitu Premium aktif.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Nanti saja" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Ubah Pelaminan" }));
    expect(screen.getByRole("dialog", { name: "Premium" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tutup" }));

    await user.click(screen.getByRole("button", { name: "Hapus Pelaminan" }));
    expect(screen.getByRole("dialog", { name: "Premium" })).toBeInTheDocument();
    expect(deleteItemAction).not.toHaveBeenCalled();
  });

  it("does not tick a row while locked", async () => {
    const user = userEvent.setup();
    render(<PlannerBoard planner={planner("checklist")} items={[item({ title: "Pesan gedung" })]} locked />);

    await user.click(screen.getByRole("checkbox", { name: "Selesai: Pesan gedung" }));

    expect(screen.getByRole("dialog", { name: "Paket Utama" })).toBeInTheDocument();
    expect(toggleItemAction).not.toHaveBeenCalled();
  });

  it("adds a row through the form and closes it", async () => {
    const user = userEvent.setup();
    vi.mocked(saveItemAction).mockResolvedValue(undefined);
    render(<PlannerBoard planner={planner("vendor")} items={[]} locked={false} />);

    await user.click(screen.getByRole("button", { name: "Tambah vendor" }));
    const dialog = screen.getByRole("dialog", { name: "Tambah vendor" });
    expect(within(dialog).getByLabelText("Nama vendor")).toHaveFocus();
    expect(within(dialog).getByLabelText("Harga")).toHaveAttribute("placeholder", "Rp");
    expect(within(dialog).getByLabelText("Jatuh tempo pelunasan")).toHaveAttribute("type", "date");
    expect(within(dialog).getByLabelText("Kontak")).toHaveAttribute("type", "text");

    await user.type(within(dialog).getByLabelText("Nama vendor"), "Dapur Ibu Sari");
    await user.selectOptions(within(dialog).getByLabelText("Jenis"), "Katering");
    await user.type(within(dialog).getByLabelText("Catatan"), "DP dulu");
    await user.click(within(dialog).getByRole("button", { name: "Simpan" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const [key, id, formData] = vi.mocked(saveItemAction).mock.calls[0];
    expect([key, id]).toEqual(["vendor", null]);
    expect(Object.fromEntries(formData)).toMatchObject({ title: "Dapur Ibu Sari", category: "Katering", note: "DP dulu" });
  });

  it("edits a row with its values filled in, and keeps the form open when saving fails", async () => {
    const user = userEvent.setup();
    vi.mocked(saveItemAction).mockRejectedValue(new Error("boom"));
    render(<PlannerBoard planner={planner("vendor")} items={vendors} locked={false} />);

    await user.click(screen.getByRole("button", { name: "Ubah Dapur Ibu Sari" }));
    const dialog = screen.getByRole("dialog", { name: "Ubah vendor" });
    expect(within(dialog).getByLabelText("Nama vendor")).toHaveValue("Dapur Ibu Sari");
    expect(within(dialog).getByLabelText("Harga")).toHaveValue("15000000");
    expect(within(dialog).getByLabelText("Jenis")).toHaveValue("Katering");

    await user.click(within(dialog).getByRole("button", { name: "Simpan" }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("Gagal menyimpan. Periksa isiannya lalu coba lagi."),
    );
    expect(vi.mocked(saveItemAction).mock.calls[0].slice(0, 2)).toEqual(["vendor", "v1"]);
    expect(screen.getByRole("dialog", { name: "Ubah vendor" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Tutup" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("uses a plain count placeholder and a time input where the module asks for them", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<PlannerBoard planner={planner("tamu")} items={[]} locked={false} />);
    await user.click(screen.getByRole("button", { name: "Tambah tamu" }));
    expect(screen.getByLabelText("Jumlah orang")).toHaveAttribute("placeholder", "0");
    unmount();

    render(<PlannerBoard planner={planner("hari-h")} items={[]} locked={false} />);
    await user.click(screen.getByRole("button", { name: "Tambah acara" }));
    expect(screen.getByLabelText("Jam")).toHaveAttribute("type", "time");
  });

  it("ticks and deletes rows, and reports a failure", async () => {
    const user = userEvent.setup();
    vi.mocked(toggleItemAction).mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("boom"));
    vi.mocked(deleteItemAction).mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("boom"));
    render(
      <PlannerBoard
        planner={planner("checklist")}
        items={[item({ id: "t1", title: "Pesan gedung", category: "Acara" })]}
        locked={false}
      />,
    );

    await user.click(screen.getByRole("checkbox", { name: "Selesai: Pesan gedung" }));
    await waitFor(() => expect(toggleItemAction).toHaveBeenCalledWith("checklist", "t1", true));
    await waitFor(() => expect(screen.getByRole("checkbox")).toBeEnabled());

    await user.click(screen.getByRole("checkbox", { name: "Selesai: Pesan gedung" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Gagal menyimpan, coba lagi."));

    await user.click(screen.getByRole("button", { name: "Hapus Pesan gedung" }));
    await waitFor(() => expect(deleteItemAction).toHaveBeenCalledWith("checklist", "t1"));
    await waitFor(() => expect(screen.getByRole("button", { name: "Hapus Pesan gedung" })).toBeEnabled());

    await user.click(screen.getByRole("button", { name: "Hapus Pesan gedung" }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Gagal menghapus, coba lagi."));
  });
});
