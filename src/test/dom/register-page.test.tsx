import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { setTestEnv } from "@/test/support/env";
import RegisterPage, { dynamic } from "@/app/(auth)/register/page";

const registerPage = (tujuan?: string) => RegisterPage({ searchParams: Promise.resolve({ tujuan }) });

describe("RegisterPage", () => {
  it("is force-dynamic so the Turnstile key is read at request time", () => {
    expect(dynamic).toBe("force-dynamic");
  });

  it("renders without the Turnstile widget when no site key is configured", async () => {
    setTestEnv();

    render(await registerPage());

    expect(screen.getByRole("heading", { name: "Daftar" })).toBeInTheDocument();
    expect(screen.getByLabelText("Nama")).toBeInTheDocument();
    expect(document.querySelector(".cf-turnstile")).toBeNull();
    expect(screen.getByRole("link", { name: "Masuk" })).toHaveAttribute("href", "/login");
    expect(screen.getByText("Buat akun, lalu mulai rencanakan pernikahan Anda.")).toBeInTheDocument();
  });

  it("speaks about the invitation to a visitor who came for it", async () => {
    setTestEnv();
    render(await registerPage("undangan"));
    expect(screen.getByText("Buat akun, lalu susun undangan pertama Anda malam ini.")).toBeInTheDocument();
  });

  it("renders the Turnstile widget when a site key is configured", async () => {
    setTestEnv({ TURNSTILE_SITE_KEY: "site-key-123" });

    render(await registerPage());

    const widget = document.querySelector(".cf-turnstile");
    expect(widget).not.toBeNull();
    expect(widget?.getAttribute("data-sitekey")).toBe("site-key-123");
  });
});
