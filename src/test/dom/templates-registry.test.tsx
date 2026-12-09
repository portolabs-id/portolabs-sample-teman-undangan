import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { pickTemplate, templateRegistry } from "@/components/templates/registry";
import { THEMES } from "@/lib/themes/catalog";
import { sampleView } from "@/lib/themes/sample";

describe("pickTemplate", () => {
  it("has one template per theme in the catalog", () => {
    expect(Object.keys(templateRegistry)).toEqual(THEMES.map((theme) => theme.id));
  });

  it("returns the same component for a theme every time", () => {
    expect(pickTemplate("floral")).toBe(templateRegistry.floral);
    expect(pickTemplate("floral")).toBe(pickTemplate("floral"));
    expect(pickTemplate("floral")).not.toBe(pickTemplate("modern"));
  });

  it("falls back to the classic template for an unknown name", () => {
    expect(pickTemplate("does-not-exist")).toBe(templateRegistry.classic);
  });

  it("renders the picked theme with the given view", () => {
    const Template = pickTemplate("kartu-pos");
    const { container } = render(<>{Template({ view: sampleView("kartu-pos", 0), guest: "Andi" })}</>);

    expect(screen.getByRole("heading", { level: 1, name: "Dinda & Rafi" })).toBeInTheDocument();
    expect(screen.getByText("Andi")).toBeInTheDocument();
    expect(container.querySelector("main")).toHaveAttribute("data-theme", "kartu-pos");
  });
});
