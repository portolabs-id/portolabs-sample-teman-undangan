"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
/** How many years ahead of the current one the year menu offers. */
const YEARS_AHEAD = 5;

const LONG_DATE = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** Calendar date as `YYYY-MM-DD`. `month` is zero-based, like `Date`. */
export function toIsoDate(year: number, month: number, day: number): string {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function parts(iso: string): { year: number; month: number; day: number } {
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month: month - 1, day };
}

export function formatLongDate(iso: string): string {
  const { year, month, day } = parts(iso);
  return LONG_DATE.format(new Date(year, month, day));
}

type Props = {
  /** Selected day as `YYYY-MM-DD`, or null when nothing is picked. */
  value: string | null;
  onChange: (next: string | null) => void;
  /** Today as `YYYY-MM-DD`; earlier days cannot be picked. */
  today: string;
};

/**
 * Month grid for picking the wedding day. Weeks start on Monday, past days are
 * disabled, and picking the selected day again clears it.
 */
export function DatePicker({ value, onChange, today }: Props) {
  const min = parts(today);
  const maxYear = min.year + YEARS_AHEAD;
  const [view, setView] = useState(() => {
    const start = parts(value ?? today);
    return { year: start.year, month: start.month };
  });

  // `Date` normalises an out-of-range month (-1, 12) into the neighbouring year.
  function show(year: number, month: number) {
    const target = new Date(year, month, 1);
    const next = { year: target.getFullYear(), month: target.getMonth() };
    const beforeMin = next.year < min.year || (next.year === min.year && next.month < min.month);
    setView(beforeMin ? { year: min.year, month: min.month } : next);
  }

  const atMin = view.year === min.year && view.month === min.month;
  const atMax = view.year === maxYear && view.month === 11;
  const leadingBlanks = (new Date(view.year, view.month, 1).getDay() + 6) % 7;
  const dayCount = new Date(view.year, view.month + 1, 0).getDate();

  return (
    <div className="cal">
      <div className="cal__head">
        <button
          type="button"
          className="cal__nav"
          aria-label="Bulan sebelumnya"
          disabled={atMin}
          onClick={() => show(view.year, view.month - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        <select aria-label="Bulan" value={view.month} onChange={(e) => show(view.year, Number(e.target.value))}>
          {MONTHS.map((name, index) => (
            <option key={name} value={index} disabled={view.year === min.year && index < min.month}>
              {name}
            </option>
          ))}
        </select>
        <select aria-label="Tahun" value={view.year} onChange={(e) => show(Number(e.target.value), view.month)}>
          {Array.from({ length: YEARS_AHEAD + 1 }, (_, i) => min.year + i).map((year) => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
        <button
          type="button"
          className="cal__nav"
          aria-label="Bulan berikutnya"
          disabled={atMax}
          onClick={() => show(view.year, view.month + 1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="cal__grid" role="group" aria-label={`${MONTHS[view.month]} ${view.year}`}>
        {WEEKDAYS.map((day) => (
          <span key={day} className="cal__dow" aria-hidden="true">{day}</span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, i) => (
          <span key={`blank-${i}`} aria-hidden="true" />
        ))}
        {Array.from({ length: dayCount }, (_, i) => {
          const iso = toIsoDate(view.year, view.month, i + 1);
          const selected = iso === value;
          return (
            <button
              key={iso}
              type="button"
              className={`cal__day ${selected ? "is-selected" : ""} ${iso === today ? "is-today" : ""}`}
              aria-label={formatLongDate(iso)}
              aria-pressed={selected}
              disabled={iso < today}
              onClick={() => onChange(selected ? null : iso)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <p className="cal__picked" aria-live="polite">
        {value ? formatLongDate(value) : "Belum ada tanggal dipilih."}
      </p>
    </div>
  );
}
