"use client";
import { useCallback, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Brand } from "@/components/brand";
import { Modal } from "@/components/app/modal";
import {
  CalendarIcon, DocumentIcon, ExtrasIcon, GuestsIcon, HomeIcon, InviteIcon, MoneyIcon, MoodboardIcon, MoreIcon,
  PackageIcon, PlanIcon, RundownIcon, SavingsIcon, SettingsIcon, SurveyIcon, VendorIcon, type NavIcon,
} from "@/components/app/nav-icons";
import { MODULES } from "@/lib/planner/modules";

/** `icon` and `hint` illustrate the page on its card above the content. */
type Page = { href: string; label: string; icon: NavIcon; hint: string };
/**
 * `primary` groups stay on the phone's bottom bar; the rest sit behind "Lainnya"
 * there. A `bottom` group is pushed to the foot of the rail on wide screens.
 */
export type NavGroup = { label: string; icon: NavIcon; pages: Page[]; primary?: boolean; bottom?: boolean };

function modulePage(key: string, icon: NavIcon, hint: string): Page {
  const planner = MODULES.find((module) => module.key === key)!;
  return { href: `/dashboard/${planner.key}`, label: planner.label, icon, hint };
}

/**
 * The rail shows one entry per group; a group with several pages opens on its
 * first page and lists the rest as cards above the content. The menu carries no
 * locks: each page says itself whether it needs a package.
 */
export const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: "Dasbor",
    icon: HomeIcon,
    primary: true,
    pages: [{ href: "/dashboard", label: "Dasbor", icon: HomeIcon, hint: "Ringkasan persiapan" }],
  },
  {
    label: "Undangan",
    icon: InviteIcon,
    pages: [{ href: "/dashboard/undangan", label: "Undangan", icon: InviteIcon, hint: "Undangan digital Anda" }],
  },
  { label: "Tamu", icon: GuestsIcon, primary: true, pages: [modulePage("tamu", GuestsIcon, "Daftar tamu undangan")] },
  {
    label: "Planner",
    icon: PlanIcon,
    primary: true,
    pages: [
      modulePage("checklist", PlanIcon, "Semua tugas sebelum hari-H"),
      { href: "/dashboard/kalender", label: "Kalender", icon: CalendarIcon, hint: "Tenggat dan acara per bulan" },
      modulePage("hari-h", RundownIcon, "Susunan acara jam demi jam"),
    ],
  },
  {
    label: "Biaya",
    icon: MoneyIcon,
    primary: true,
    pages: [
      modulePage("budget", MoneyIcon, "Rencana biaya tiap bagian"),
      modulePage("tabungan", SavingsIcon, "Setoran menuju target"),
      modulePage("seserahan", PackageIcon, "Isi tiap kotak hantaran"),
    ],
  },
  {
    label: "Vendor",
    icon: VendorIcon,
    pages: [
      modulePage("survey-vendor", SurveyIcon, "Bandingkan calon vendor"),
      modulePage("vendor", VendorIcon, "Vendor yang sudah dipesan"),
      modulePage("dokumen", DocumentIcon, "Berkas dan kontrak penting"),
    ],
  },
  {
    label: "Ekstra",
    icon: ExtrasIcon,
    pages: [
      modulePage("musik", ExtrasIcon, "Daftar lagu untuk acara"),
      modulePage("moodboard", MoodboardIcon, "Referensi konsep dan warna"),
    ],
  },
  {
    label: "Paket",
    icon: PackageIcon,
    pages: [{ href: "/dashboard/paket", label: "Paket", icon: PackageIcon, hint: "Pilihan paket" }],
  },
  {
    label: "Pengaturan",
    icon: SettingsIcon,
    bottom: true,
    pages: [{ href: "/dashboard/pengaturan", label: "Pengaturan", icon: SettingsIcon, hint: "Akun dan paket" }],
  },
];

function itemClass(group: NavGroup): string | undefined {
  const names = [!group.primary && "rail__item--more", group.bottom && "rail__item--bottom"].filter(Boolean);
  return names.length ? names.join(" ") : undefined;
}

/** The dashboard link is only current on the dashboard itself, not on every page below it. */
function isCurrent(pathname: string, href: string): boolean {
  return href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function currentGroup(pathname: string): NavGroup | undefined {
  return NAV_GROUPS.find((group) => group.pages.some((page) => isCurrent(pathname, page.href)));
}

/**
 * Icon rail: a floating column on wide screens. On narrow ones it is a bar
 * along the bottom with the primary groups and "Lainnya", which opens the rest.
 */
export function SideNav() {
  const active = currentGroup(usePathname());
  const [moreOpen, setMoreOpen] = useState(false);
  const closeMore = useCallback(() => setMoreOpen(false), []);
  const more = NAV_GROUPS.filter((group) => !group.primary);
  return (
    <>
      <aside className="rail">
      <Brand href="/dashboard" />
      <nav aria-label="Menu utama">
        <ul className="rail__list">
          {NAV_GROUPS.map((group) => (
            <li key={group.label} className={itemClass(group)}>
              <Link
                href={group.pages[0].href}
                className="rail__link"
                aria-current={group === active ? "page" : undefined}
              >
                <span className="rail__icon">
                  <group.icon size={24} />
                </span>
                <span>{group.label}</span>
              </Link>
            </li>
          ))}
          <li className="rail__item--toggle">
            <button
              type="button"
              className={`rail__link ${active && !active.primary ? "is-active" : ""}`}
              aria-haspopup="dialog"
              onClick={() => setMoreOpen(true)}
            >
              <span className="rail__icon"><MoreIcon size={24} /></span>
              <span>Lainnya</span>
            </button>
          </li>
        </ul>
      </nav>
      </aside>
      {/* Outside the rail: its backdrop blur would otherwise trap the fixed dialog inside the bar. */}
      {moreOpen && (
        <Modal title="Lainnya" onClose={closeMore}>
          <ul className="more-list">
            {more.map((group) => (
              <li key={group.label}>
                <Link href={group.pages[0].href} aria-current={group === active ? "page" : undefined} onClick={closeMore}>
                  <span className="rail__icon">
                    <group.icon size={24} />
                  </span>
                  <span>
                    <strong>{group.label}</strong>
                    <small>{group.pages.map((page) => page.label).join(" · ")}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Modal>
      )}
    </>
  );
}

/** Illustrated cards for the pages of the current group. Renders nothing for a group with a single page. */
export function GroupTabs() {
  const pathname = usePathname();
  const group = currentGroup(pathname);
  if (!group || group.pages.length < 2) return null;
  return (
    <nav className="tabs" aria-label={group.label}>
      {group.pages.map((page) => (
        <Link key={page.href} href={page.href} aria-current={isCurrent(pathname, page.href) ? "page" : undefined}>
          <span className="tabs__art"><page.icon size={30} /></span>
          <span className="tabs__text">
            <strong>{page.label}</strong>
            <small>{page.hint}</small>
          </span>
        </Link>
      ))}
    </nav>
  );
}
