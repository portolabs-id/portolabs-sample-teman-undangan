import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import Home from "@/app/page";

describe("Home", () => {
  it("opens with the pitch, two ways in and the entry price", () => {
    const { container } = render(<Home />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Rencanakan pernikahan sampai undangannya tersebar",
    );
    const links = [...container.querySelectorAll(".hero__actions a")].map((a) => [a.textContent, a.getAttribute("href")]);
    expect(links).toEqual([
      ["Rencanakan pernikahan", "/register"],
      ["Buat undangan", "/register?tujuan=undangan"],
    ]);
    expect(container.querySelector(".lp-stat")).toHaveTextContent("Rp30.000sekali bayar, tanpa langganan");
    expect(screen.getByRole("link", { name: "Saya sudah punya akun" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Masuk" })).toHaveAttribute("href", "/login");
    expect(screen.getByRole("link", { name: "Buat akun gratis" })).toHaveAttribute("href", "/register");
  });

  it("numbers the three pillars and links each to its section", () => {
    const { container } = render(<Home />);

    const pillars = [...container.querySelectorAll(".lp-pillars a")];
    expect(pillars.map((a) => a.getAttribute("href"))).toEqual(["#planner", "#undangan", "#dasbor"]);
    expect(pillars[0]).toHaveTextContent("01Planner Pernikahan");
    expect(pillars[2]).toHaveTextContent("03Dasbor Tamu");
  });

  it("links the header to the sections of the page", () => {
    const { container } = render(<Home />);

    const nav = within(screen.getByRole("navigation", { name: "Bagian halaman" }));
    for (const [name, id] of [["Planner", "planner"], ["Undangan", "undangan"], ["Dasbor", "dasbor"], ["Harga", "harga"]]) {
      expect(nav.getByRole("link", { name })).toHaveAttribute("href", `#${id}`);
      expect(container.querySelector(`section#${id}`)).not.toBeNull();
    }
  });

  it("shows six of the 50 themes and links to the rest", () => {
    const { container } = render(<Home />);

    expect(screen.getByRole("heading", { name: "50 tema undangan, ganti kapan saja" })).toBeInTheDocument();
    expect(container.querySelectorAll(".lp-themes > li")).toHaveLength(6);
    expect(container.querySelectorAll(".lp-themes .tu-thumb")).toHaveLength(6);
    expect(container.querySelectorAll(".lp-themes .tier--premium")).toHaveLength(5);
    expect(screen.getByRole("link", { name: /^Kartu Pos/ })).toHaveAttribute("href", "/tema/kartu-pos");
    expect(screen.getByRole("link", { name: "Lihat semua 50 tema" })).toHaveAttribute("href", "/tema");
    expect(screen.getByRole("link", { name: "Tema undangan" })).toHaveAttribute("href", "/tema");
  });

  it("walks through the planner, the costs, the invitation and the dashboard", () => {
    const { container } = render(<Home />);

    for (const title of [
      "Selalu tahu langkah berikutnya", "Setiap rupiah ada catatannya", "Sebar ke tamu dengan namanya",
      "Pantau semuanya dari satu dasbor",
    ]) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }
    expect(container.querySelectorAll(".lp-items")).toHaveLength(4);
    expect(container.querySelectorAll(".lp-items > li")).toHaveLength(17);
    const moodboard = screen.getByRole("heading", { name: "Moodboard" }).closest("li")!;
    expect(within(moodboard).getByText("Premium")).toBeInTheDocument();
    // Only what differs from the base package carries a label.
    expect(container.querySelectorAll(".lp-items small")).toHaveLength(1);
    expect(container.querySelectorAll(".lp-items--grid > li")).toHaveLength(4);
    expect(screen.getByRole("heading", { name: "Amplop digital" })).toBeInTheDocument();
  });

  it("shows a recording of the real invitation page instead of a mock-up", () => {
    render(<Home />);

    const shot = screen.getByLabelText(/^Halaman undangan Rafi Pratama dan Dinda Kirana/) as HTMLVideoElement;
    expect(shot.tagName).toBe("VIDEO");
    expect(shot).toHaveAttribute("poster", "/landing/undangan-nama-tamu.jpg");
    expect(shot.loop).toBe(true);
    expect(shot.muted).toBe(true);
    expect(shot).toHaveAttribute("playsinline");
    expect(Array.from(shot.querySelectorAll("source"), (s) => s.getAttribute("src"))).toEqual([
      "/landing/undangan-nama-tamu.webm",
      "/landing/undangan-nama-tamu.mp4",
    ]);
    expect(
      screen.getByText("Layar di dalam ponsel adalah halaman undangan asli, dibuka lewat link tiga tamu."),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Tulis nama tamu")).toBeNull();
  });

  it("draws decorative phones for the app screens", () => {
    const { container } = render(<Home />);

    const phones = container.querySelectorAll(".phone");
    expect(phones).toHaveLength(3);
    expect([...phones].every((phone) => phone.getAttribute("aria-hidden") === "true")).toBe(true);
    expect(container.querySelectorAll(".phone__bar .is-active")).toHaveLength(3);
    expect(container.querySelectorAll(".phone__rows--check .is-done")).toHaveLength(2);
  });

  it("shows both packages with their prices", () => {
    const { container } = render(<Home />);

    const plans = container.querySelectorAll("#harga .plan");
    expect(plans).toHaveLength(2);
    expect(plans[0]).toHaveTextContent("Paket Utama");
    expect(plans[0]).toHaveTextContent("Rp150.000");
    expect(plans[0]).toHaveTextContent("Hemat 80%");
    expect(plans[1]).toHaveTextContent("Rp50.000");
    expect(screen.getByRole("link", { name: "Mulai dengan Premium" })).toHaveAttribute("href", "/register");
  });

  it("answers the common questions", () => {
    const { container } = render(<Home />);

    expect(container.querySelectorAll(".lp-faq details")).toHaveLength(5);
    expect(screen.getByText("Bisa dicoba sebelum bayar?")).toBeInTheDocument();
  });

  it("closes with both ways in and a footer with the current year", () => {
    const { container } = render(<Home />);

    expect(screen.getByRole("heading", { name: "Mulai dari tanggalnya, sisanya disusun pelan-pelan" })).toBeInTheDocument();
    expect(container.querySelectorAll(".closing__actions a")).toHaveLength(2);
    expect(screen.getByText(`© ${new Date().getFullYear()} Teman Undangan`)).toBeInTheDocument();
    expect(screen.getByText("temanundangan.portolabs.id")).toBeInTheDocument();
    const foot = within(screen.getByRole("navigation", { name: "Tautan kaki halaman" }));
    expect(foot.getByRole("link", { name: "Buat undangan" })).toHaveAttribute("href", "/register?tujuan=undangan");
    expect(container.querySelector(".badge")).toBeNull();
  });
});
