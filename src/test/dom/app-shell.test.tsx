import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as navigation from "next/navigation";
import { GroupTabs, NAV_GROUPS, SideNav } from "@/components/app/app-nav";
import { Modal } from "@/components/app/modal";
import { PaywallDialog } from "@/components/app/paywall-dialog";

function at(pathname: string) {
  vi.spyOn(navigation, "usePathname").mockReturnValue(pathname);
}

describe("SideNav", () => {
  it("shows one entry per group, linking to the group's first page", () => {
    at("/dashboard");
    render(<SideNav />);

    const links = within(screen.getByRole("navigation", { name: "Menu utama" })).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(NAV_GROUPS.map((group) => group.pages[0].href));
    expect(screen.getByRole("link", { name: "Dasbor" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Biaya/ })).toHaveAttribute("href", "/dashboard/budget");
  });

  it("marks the group that contains the current page", () => {
    at("/dashboard/seserahan");
    render(<SideNav />);

    expect(screen.getByRole("link", { name: "Biaya" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Dasbor" })).not.toHaveAttribute("aria-current");
  });

  it("opens the groups that do not fit the phone's bar from Lainnya", async () => {
    const user = userEvent.setup();
    at("/dashboard/vendor");
    render(<SideNav />);

    const toggle = screen.getByRole("button", { name: "Lainnya" });
    // Vendor is one of the groups behind the button, so the button is the highlighted entry.
    expect(toggle).toHaveClass("is-active");
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(toggle);
    const sheet = within(screen.getByRole("dialog", { name: "Lainnya" }));
    expect(sheet.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/dashboard/undangan", "/dashboard/survey-vendor", "/dashboard/musik", "/dashboard/paket", "/dashboard/pengaturan",
    ]);
    expect(sheet.getByRole("link", { name: /Vendor/ })).toHaveAttribute("aria-current", "page");
    expect(sheet.getByRole("link", { name: /Vendor/ })).toHaveTextContent("Survey Vendor · Vendor · Dokumen");

    await user.click(sheet.getByRole("link", { name: /Paket/ }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("keeps Pengaturan last, pinned to the foot of the rail", () => {
    at("/dashboard/pengaturan");
    render(<SideNav />);

    const link = within(screen.getByRole("navigation", { name: "Menu utama" })).getByRole("link", { name: "Pengaturan" });
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link.closest("li")).toHaveClass("rail__item--more", "rail__item--bottom");
    expect(screen.getByRole("link", { name: "Dasbor" }).closest("li")).not.toHaveAttribute("class");
    expect(screen.getByRole("link", { name: "Paket" }).closest("li")).toHaveAttribute("class", "rail__item--more");
  });

  it("leaves Lainnya plain on a page that is on the bar", () => {
    at("/dashboard/tamu");
    render(<SideNav />);

    expect(screen.getByRole("button", { name: "Lainnya" })).not.toHaveClass("is-active");
  });

  it("marks nothing outside the dashboard", () => {
    at("/admin");
    render(<SideNav />);

    expect(screen.getAllByRole("link").every((link) => !link.hasAttribute("aria-current"))).toBe(true);
  });
});

describe("GroupTabs", () => {
  it("shows the pages of the current group as cards with a hint each", () => {
    at("/dashboard/musik");
    render(<GroupTabs />);

    const tabs = screen.getByRole("navigation", { name: "Ekstra" });
    expect(within(tabs).getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/dashboard/musik", "/dashboard/moodboard",
    ]);
    expect(within(tabs).getByRole("link", { name: /^Musik/ })).toHaveAttribute("aria-current", "page");
    expect(within(tabs).getByRole("link", { name: /^Musik/ })).toHaveTextContent("Daftar lagu untuk acara");
    expect(within(tabs).getByRole("link", { name: /^Moodboard/ })).not.toHaveAttribute("aria-current");
  });

  it("illustrates every page of every group", () => {
    for (const group of NAV_GROUPS.filter((entry) => entry.pages.length > 1)) {
      at(group.pages[0].href);
      const { container, unmount } = render(<GroupTabs />);
      expect(container.querySelectorAll(".tabs__art svg")).toHaveLength(group.pages.length);
      unmount();
    }
    at("/dashboard/hari-h");
    render(<GroupTabs />);
    expect(screen.getByRole("link", { name: /^Rundown Hari-H/ })).toHaveAttribute("aria-current", "page");
  });

  it("renders nothing for a single-page group or a page outside the menu", () => {
    at("/dashboard/tamu");
    const single = render(<GroupTabs />);
    expect(single.container).toBeEmptyDOMElement();
    single.unmount();

    at("/builder/i1");
    const outside = render(<GroupTabs />);
    expect(outside.container).toBeEmptyDOMElement();
  });
});

describe("Modal", () => {
  it("closes on Escape, the close button and the backdrop, but not on a click inside", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { unmount } = render(<Modal title="Judul" onClose={onClose}><p>isi</p></Modal>);

    const dialog = screen.getByRole("dialog", { name: "Judul" });
    expect(document.body.style.overflow).toBe("hidden");

    await user.click(screen.getByText("isi"));
    await user.keyboard("a");
    expect(onClose).not.toHaveBeenCalled();

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Tutup" }));
    await user.click(dialog.parentElement!);
    expect(onClose).toHaveBeenCalledTimes(3);

    unmount();
    expect(document.body.style.overflow).toBe("");
  });
});

describe("PaywallDialog", () => {
  it("names the feature, shows Paket Utama by default and leads to the packages", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<PaywallDialog feature="vendor" onClose={onClose} />);

    expect(screen.getByRole("dialog", { name: "Paket Utama" })).toBeInTheDocument();
    expect(screen.getByText("Fitur vendor terbuka begitu Paket Utama aktif.")).toBeInTheDocument();
    expect(screen.getByText("Rp30.000")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lihat paketnya" })).toHaveAttribute("href", "/dashboard/paket");

    await user.click(screen.getByRole("button", { name: "Nanti saja" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("shows Premium for a Premium feature", () => {
    render(<PaywallDialog feature="moodboard" requiredPlan="premium" onClose={() => {}} />);

    expect(screen.getByRole("dialog", { name: "Premium" })).toBeInTheDocument();
    expect(screen.getByText("Rp50.000")).toBeInTheDocument();
  });
});
