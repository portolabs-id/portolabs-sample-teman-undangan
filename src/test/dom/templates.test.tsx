import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ThemedTemplate } from "@/components/templates/themed";
import { ThemeThumb } from "@/components/templates/theme-thumb";
import { Ornament } from "@/components/templates/ornament";
import { TierBadge } from "@/components/themes/tier-badge";
import { THEMES, getTheme } from "@/lib/themes/catalog";
import type { InvitationView } from "@/lib/invitations/view-model";

const view: InvitationView = {
  slug: "budi-siti-123456",
  template: "classic",
  coupleTitle: "Budi & Siti",
  groomName: "Budi",
  groomParents: "Pak A & Bu B",
  brideName: "Siti",
  brideParents: "Pak C & Bu D",
  akadAt: 1_800_000_000_000,
  resepsiAt: 1_800_010_000_000,
  venueName: "Gedung X",
  venueAddress: "Jl. Y",
  mapsUrl: "https://maps.google.com/x",
  coverUrl: "/api/media/cover.jpg",
  gallery: ["/api/media/g1.jpg"],
  hasGift: true,
  gift: { bankName: "BCA", accountNumber: "123", accountHolder: "Budi" },
};

describe.each(THEMES.map((theme) => [theme.id, theme] as const))("theme %s", (_id, theme) => {
  it("renders all sections, the guest, and the rsvp slot when provided", () => {
    const { container } = render(
      <ThemedTemplate theme={theme} view={view} guest="Andi" rsvpSlot={<div data-testid="rsvp-slot">RSVP</div>} />,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Budi & Siti" })).toBeInTheDocument();
    expect(screen.getByText("Andi")).toBeInTheDocument();
    expect(screen.getByText("Budi")).toBeInTheDocument();
    expect(screen.getByText("Siti")).toBeInTheDocument();
    expect(screen.getByText("Acara")).toBeInTheDocument();
    expect(screen.getByText("Lokasi")).toBeInTheDocument();
    expect(screen.getByText("Galeri")).toBeInTheDocument();
    expect(screen.getByText("Amplop Digital")).toBeInTheDocument();
    expect(screen.getByTestId("rsvp-slot")).toBeInTheDocument();
    expect(screen.getByText("Dibuat dengan Teman Undangan")).toBeInTheDocument();

    const main = container.querySelector("main.tu")!;
    expect(main).toHaveAttribute("data-theme", theme.id);
    expect(main).toHaveAttribute("data-hero", theme.look.hero);
    expect(main).toHaveAttribute("data-pattern", theme.look.pattern);
    expect(main).toHaveAttribute("data-card", theme.look.card);
    expect(main).toHaveAttribute("data-heading", theme.look.heading);
    expect((main as HTMLElement).style.getPropertyValue("--tu-bg")).toBe(theme.palette[0]);
    // The ornament sits under the names and again after the couple, unless the theme has none.
    expect(container.querySelectorAll("svg.inv-ornament")).toHaveLength(theme.look.ornament === "tanpa" ? 0 : 2);
  });
});

describe("ThemedTemplate", () => {
  it("renders without a guest or rsvp slot when both are omitted", () => {
    render(<ThemedTemplate theme={getTheme("classic")} view={view} />);

    expect(screen.queryByText(/Kepada Yth/)).not.toBeInTheDocument();
    expect(screen.queryByTestId("rsvp-slot")).not.toBeInTheDocument();
    expect(screen.getByText("Budi & Siti")).toBeInTheDocument();
  });

  it("marks the swipe theme so each section fills a screen", () => {
    const { container } = render(<ThemedTemplate theme={getTheme("layar-geser")} view={view} />);
    expect(container.querySelector("main")).toHaveAttribute("data-flow", "geser");
  });
});

describe("Ornament", () => {
  it("draws a decorative line drawing for a kind and nothing for 'tanpa'", () => {
    const { container, rerender } = render(<Ornament kind="gunungan" />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("data-ornament", "gunungan");
    expect(svg.querySelector("path")!.getAttribute("d")).toMatch(/^M/);

    rerender(<Ornament kind="tanpa" />);
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("ThemeThumb", () => {
  it("shows a small cover in the theme's own colours, hidden from assistive tech", () => {
    const theme = getTheme("jawa-gebyok");
    const { container } = render(<ThemeThumb theme={theme} />);
    const thumb = container.querySelector(".tu-thumb") as HTMLElement;

    expect(thumb).toHaveAttribute("aria-hidden", "true");
    expect(thumb).toHaveAttribute("data-pattern", "kawung");
    expect(thumb.style.getPropertyValue("--tu-accent")).toBe("#d4a443");
    expect(thumb).toHaveTextContent("Dinda & Rafi");
    expect(thumb.querySelector("svg")).toHaveAttribute("data-ornament", "gunungan");
  });

  it("takes the couple's own names when given", () => {
    const { container } = render(<ThemeThumb theme={getTheme("modern")} label="Rafi & Dinda" />);
    expect(container.querySelector(".tu-thumb b")).toHaveTextContent("Rafi & Dinda");
  });
});

describe("TierBadge", () => {
  it("labels basic and Premium themes", () => {
    const { container, rerender } = render(<TierBadge tier="dasar" />);
    expect(screen.getByText("Dasar")).not.toHaveClass("tier--premium");
    rerender(<TierBadge tier="premium" />);
    expect(screen.getByText("Premium")).toHaveClass("tier--premium");
    expect(container.querySelectorAll(".tier")).toHaveLength(1);
  });
});
