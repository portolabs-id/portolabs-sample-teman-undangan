import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DatePicker, formatLongDate, toIsoDate } from "@/components/onboarding/date-picker";

// Wednesday 9 December 2026: December 2026 starts on a Tuesday.
const TODAY = "2026-12-09";

function setup(value: string | null = null) {
  const onChange = vi.fn();
  const view = render(<DatePicker value={value} onChange={onChange} today={TODAY} />);
  return { onChange, ...view };
}

describe("date helpers", () => {
  it("pads the month and day of an ISO date", () => {
    expect(toIsoDate(2027, 0, 5)).toBe("2027-01-05");
    expect(toIsoDate(2026, 11, 31)).toBe("2026-12-31");
  });

  it("formats a date in Indonesian with the weekday", () => {
    expect(formatLongDate("2026-12-12")).toBe("Sabtu, 12 Desember 2026");
  });
});

describe("DatePicker", () => {
  it("opens on the current month with weeks starting on Monday", () => {
    const { container } = setup();

    const grid = screen.getByRole("group", { name: "Desember 2026" });
    expect(within(grid).getAllByRole("button")).toHaveLength(31);
    // 1 December 2026 is a Tuesday, so one blank cell precedes it.
    expect(container.querySelectorAll(".cal__grid > span:not(.cal__dow)")).toHaveLength(1);
    expect(screen.getByText("Belum ada tanggal dipilih.")).toBeInTheDocument();
  });

  it("disables days before today and marks today", () => {
    setup();

    expect(screen.getByRole("button", { name: "Selasa, 8 Desember 2026" })).toBeDisabled();
    const today = screen.getByRole("button", { name: "Rabu, 9 Desember 2026" });
    expect(today).toBeEnabled();
    expect(today).toHaveClass("is-today");
  });

  it("reports the picked day", async () => {
    const user = userEvent.setup();
    const { onChange } = setup();

    await user.click(screen.getByRole("button", { name: "Sabtu, 12 Desember 2026" }));

    expect(onChange).toHaveBeenCalledWith("2026-12-12");
  });

  it("opens on the selected month, highlights the day, and clears it when picked again", async () => {
    const user = userEvent.setup();
    const { onChange } = setup("2027-02-14");

    expect(screen.getByRole("group", { name: "Februari 2027" })).toBeInTheDocument();
    expect(screen.getAllByText("Minggu, 14 Februari 2027")).toHaveLength(1);
    const selected = screen.getByRole("button", { name: "Minggu, 14 Februari 2027" });
    expect(selected).toHaveAttribute("aria-pressed", "true");
    expect(selected).toHaveClass("is-selected");

    await user.click(selected);

    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("steps between months across the year boundary, but never before the current month", async () => {
    const user = userEvent.setup();
    setup();
    const previous = screen.getByRole("button", { name: "Bulan sebelumnya" });
    expect(previous).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Bulan berikutnya" }));
    expect(screen.getByRole("group", { name: "Januari 2027" })).toBeInTheDocument();
    expect(previous).toBeEnabled();

    await user.click(previous);
    expect(screen.getByRole("group", { name: "Desember 2026" })).toBeInTheDocument();
  });

  it("jumps with the month and year menus", async () => {
    const user = userEvent.setup();
    setup();

    await user.selectOptions(screen.getByLabelText("Tahun"), "2028");
    expect(screen.getByRole("group", { name: "Desember 2028" })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Bulan"), "Maret");
    expect(screen.getByRole("group", { name: "Maret 2028" })).toBeInTheDocument();
  });

  it("offers only this month onwards in the current year and clamps a jump into the past", async () => {
    const user = userEvent.setup();
    setup("2027-03-20");

    expect(screen.getByRole("option", { name: "Januari" })).toBeEnabled();

    // March 2026 is already over: the view lands on the current month instead.
    await user.selectOptions(screen.getByLabelText("Tahun"), "2026");

    expect(screen.getByRole("group", { name: "Desember 2026" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "November" })).toBeDisabled();
    expect(screen.getByRole("option", { name: "Desember" })).toBeEnabled();
  });

  it("stops at December of the last offered year", () => {
    setup("2031-12-01");

    expect(screen.getByRole("group", { name: "Desember 2031" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bulan berikutnya" })).toBeDisabled();
    expect(screen.getAllByRole("option", { name: /^20\d\d$/ }).map((o) => o.textContent)).toEqual([
      "2026", "2027", "2028", "2029", "2030", "2031",
    ]);
  });
});
