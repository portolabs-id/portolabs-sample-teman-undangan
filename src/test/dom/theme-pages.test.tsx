import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ThemeListPage, { metadata } from "@/app/tema/page";
import ThemeDetailPage, { generateMetadata } from "@/app/tema/[id]/page";
import { NotFoundError } from "@/test/support/next";

const detail = (id: string) => ThemeDetailPage({ params: Promise.resolve({ id }) });

describe("ThemeListPage", () => {
  it("lists all 50 themes, each linking to its full preview", () => {
    const { container } = render(<ThemeListPage />);

    expect(screen.getByRole("heading", { level: 1, name: "50 tema undangan" })).toBeInTheDocument();
    expect(screen.getByText(/10 tema dasar termasuk Paket Utama, 40 lainnya terbuka dengan Paket Premium/)).toBeInTheDocument();
    expect(screen.getByText("50 tema")).toBeInTheDocument();
    expect(container.querySelectorAll(".tema-grid > li")).toHaveLength(50);
    expect(container.querySelectorAll(".tier--premium")).toHaveLength(40);
    expect(screen.getByRole("link", { name: /^Jawa Gebyok/ })).toHaveAttribute("href", "/tema/jawa-gebyok");
    expect(screen.getByRole("link", { name: "Buat undangan" })).toHaveAttribute("href", "/register?tujuan=undangan");
    expect(metadata.title).toBe("50 tema undangan pernikahan digital | Teman Undangan");
  });

  it("narrows the list to one group and back", async () => {
    const user = userEvent.setup();
    const { container } = render(<ThemeListPage />);
    const filter = screen.getByRole("list", { name: "Kelompok tema" });
    expect(within(filter).getByRole("button", { name: "Semua" })).toHaveAttribute("aria-pressed", "true");

    await user.click(within(filter).getByRole("button", { name: "Adat" }));

    expect(within(filter).getByRole("button", { name: "Adat" })).toHaveAttribute("aria-pressed", "true");
    expect(within(filter).getByRole("button", { name: "Semua" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("10 tema")).toBeInTheDocument();
    expect(container.querySelectorAll(".tema-grid > li")).toHaveLength(10);
    expect(screen.getByRole("link", { name: /^Minang Rumah Gadang/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Classic/ })).not.toBeInTheDocument();

    await user.click(within(filter).getByRole("button", { name: "Dasar" }));
    expect(container.querySelectorAll(".tier--premium")).toHaveLength(0);

    await user.click(within(filter).getByRole("button", { name: "Semua" }));
    expect(container.querySelectorAll(".tema-grid > li")).toHaveLength(50);
  });
});

describe("ThemeDetailPage", () => {
  it("shows a Premium theme whole, with sample contents and a way to start with it", async () => {
    const { container } = render(await detail("jawa-gebyok"));

    expect(screen.getByRole("heading", { level: 1, name: /Jawa Gebyok/ })).toBeInTheDocument();
    expect(screen.getByText(/Tema ini khusus Paket Premium\./)).toBeInTheDocument();
    expect(screen.getByText(/hanya contoh/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Semua tema" })).toHaveAttribute("href", "/tema");
    expect(screen.getByRole("link", { name: "Pakai tema ini" })).toHaveAttribute(
      "href",
      "/register?tujuan=undangan&tema=jawa-gebyok",
    );

    const preview = container.querySelector(".tema-frame main.tu")!;
    expect(preview).toHaveAttribute("data-theme", "jawa-gebyok");
    expect(within(preview as HTMLElement).getByText("Dinda & Rafi")).toBeInTheDocument();
    expect(within(preview as HTMLElement).getByText("Nama Tamu")).toBeInTheDocument();
    expect(within(preview as HTMLElement).getByText("Amplop Digital")).toBeInTheDocument();
    // The landing styles must not reach into the theme.
    expect(preview.closest(".landing")).toBeNull();
  });

  it("says a basic theme comes with Paket Utama", async () => {
    render(await detail("melati"));
    expect(screen.getByText(/Tema ini termasuk Paket Utama\./)).toBeInTheDocument();
    expect(screen.getByText("Dasar")).toBeInTheDocument();
  });

  it("is a 404 for a theme that does not exist", async () => {
    await expect(detail("tidak-ada")).rejects.toBeInstanceOf(NotFoundError);
  });

  it("titles the page after the theme", async () => {
    expect(await generateMetadata({ params: Promise.resolve({ id: "pantai" }) })).toEqual({
      title: "Tema Pantai | Teman Undangan",
      description: "Pratinjau tema undangan Pantai: Biru toska dan ombak.",
    });
    expect(await generateMetadata({ params: Promise.resolve({ id: "tidak-ada" }) })).toEqual({
      title: "Tema tidak ditemukan",
    });
  });
});
