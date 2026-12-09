"use client";
import { useState } from "react";
import Link from "next/link";
import { THEMES } from "@/lib/themes/catalog";
import { ThemeThumb } from "@/components/templates/theme-thumb";
import { GroupFilter, type GroupChoice } from "./group-filter";
import { TierBadge } from "./tier-badge";

/** Every theme as a card that opens its full preview, narrowed by group. */
export function ThemeGallery() {
  const [group, setGroup] = useState<GroupChoice>("semua");
  const shown = group === "semua" ? THEMES : THEMES.filter((theme) => theme.group === group);

  return (
    <>
      <GroupFilter value={group} onChange={setGroup} />
      <p className="tema-count" aria-live="polite">{shown.length} tema</p>
      <ul className="tema-grid">
        {shown.map((theme) => (
          <li key={theme.id}>
            <Link href={`/tema/${theme.id}`} className="tema-card">
              <ThemeThumb theme={theme} />
              <span className="tema-card__name">
                {theme.name}
                <TierBadge tier={theme.tier} />
              </span>
              <span className="tema-card__note">{theme.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
