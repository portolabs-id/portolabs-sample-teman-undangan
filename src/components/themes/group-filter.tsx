"use client";
import { THEME_GROUPS, type ThemeGroup } from "@/lib/themes/catalog";

export type GroupChoice = ThemeGroup | "semua";

const CHOICES: { key: GroupChoice; label: string }[] = [{ key: "semua", label: "Semua" }, ...THEME_GROUPS];

/** Chips that narrow a list of themes to one group. */
export function GroupFilter({ value, onChange }: { value: GroupChoice; onChange: (next: GroupChoice) => void }) {
  return (
    <ul className="tema-filter" aria-label="Kelompok tema">
      {CHOICES.map((choice) => (
        <li key={choice.key}>
          <button type="button" aria-pressed={value === choice.key} onClick={() => onChange(choice.key)}>
            {choice.label}
          </button>
        </li>
      ))}
    </ul>
  );
}
