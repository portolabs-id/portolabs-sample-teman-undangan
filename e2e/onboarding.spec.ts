import { test, expect } from "@playwright/test";
import { activatePlan, completeOnboarding, registerOnly } from "./support/account";

async function lanjut(page: import("@playwright/test").Page, nextTitle: string) {
  await page.getByRole("button", { name: "Lanjut" }).click();
  await expect(page.getByRole("heading", { name: nextTitle })).toBeVisible();
}

test.describe("onboarding wizard", () => {
  test("answers every step and lands on a dashboard filled from those answers", async ({ page }) => {
    await registerOnly(page);

    await expect(page.getByRole("button", { name: "Lanjut" })).toBeDisabled();
    await page.getByLabel("Nama mempelai pria").fill("Rafi Pratama");
    await page.getByLabel("Nama mempelai wanita").fill("Dinda Kirana");
    await lanjut(page, "Kapan hari bahagianya?");

    // Any day of next month is in the future, whatever today is.
    await page.getByRole("button", { name: "Bulan berikutnya" }).click();
    await page.locator(".cal__day", { hasText: /^15$/ }).click();
    await page.getByLabel("Jam akad").fill("09:00");
    await page.getByLabel("Jam resepsi").fill("12:00");
    await lanjut(page, "Di mana acaranya?");

    await page.getByLabel("Nama tempat").fill("Gedung Kartika");
    await page.getByLabel("Alamat").fill("Jl. Merdeka No. 10, Bandung");
    await page.getByLabel("Link Google Maps (opsional)").fill("bukan link");
    await expect(page.getByRole("button", { name: "Lanjut" })).toBeDisabled();
    await page.getByLabel("Link Google Maps (opsional)").fill("https://maps.app.goo.gl/abcXYZ123");
    await lanjut(page, "Tampilannya seperti apa?");

    await page.locator("label.template-option", { has: page.locator('input[value="modern"]') }).click();
    await lanjut(page, "Mau menerima amplop digital?");

    await page.getByText("Pakai amplop digital").click();
    await page.getByLabel("Bank").fill("BCA");
    await page.getByLabel("No. rekening").fill("1234567890");
    await page.getByLabel("Atas nama").fill("Rafi Pratama");
    await lanjut(page, "Berapa budget pernikahannya?");

    await page.getByRole("button", { name: "100 juta" }).click();
    await expect(page.getByLabel("Perkiraan total budget (Rp)")).toHaveValue("100.000.000");
    await lanjut(page, "Checklist-nya mau disusunkan?");

    await page.getByRole("button", { name: "Mulai rencanakan" }).click();

    await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "Rafi Pratama & Dinda Kirana" })).toBeVisible();
    await expect(page.getByText("Tentukan budget pernikahan")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Anda sedang melihat-lihat" })).toBeVisible();

    await page.getByRole("link", { name: "Buka builder" }).click();
    await expect(page).toHaveURL(/\/builder\/[^/]+$/);
    await expect(page.getByText("Draf", { exact: true })).toBeVisible();

    // The builder is seeded with what the wizard collected.
    await page.getByRole("button", { name: "Acara" }).click();
    await expect(page.getByLabel("Akad")).toHaveValue(/T09:00$/);
    await expect(page.getByLabel("Resepsi")).toHaveValue(/T12:00$/);
    await expect(page.getByLabel("Nama tempat")).toHaveValue("Gedung Kartika");
    await page.getByRole("button", { name: "Amplop digital" }).click();
    await expect(page.getByLabel("Bank")).toHaveValue("BCA");


    // Onboarding is a one-time flow.
    await page.goto("/onboarding");
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test("everything is locked until a package is active", async ({ page }) => {
    const account = await registerOnly(page);
    await completeOnboarding(page);

    await page.goto("/dashboard/vendor");
    await expect(page.getByText("Terkunci", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Tambah vendor" }).click();
    await expect(page.getByRole("dialog", { name: "Paket Utama" })).toBeVisible();
    await page.getByRole("dialog", { name: "Paket Utama" }).getByRole("link", { name: "Lihat paketnya" }).click();
    await expect(page).toHaveURL(/\/dashboard\/paket$/);

    await activatePlan(page, account);

    await page.goto("/dashboard/vendor");
    await expect(page.getByText("Terkunci", { exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: "Tambah vendor" }).click();
    await page.getByLabel("Nama vendor").fill("Dapur Ibu Sari");
    await page.getByLabel("Harga").fill("15.000.000");
    await page.getByRole("button", { name: "Simpan" }).click();
    await expect(page.getByText("Dapur Ibu Sari")).toBeVisible();
    await expect(page.getByText("Rp15.000.000").first()).toBeVisible();
  });

  test("going back keeps the answers already given", async ({ page }) => {
    await registerOnly(page);

    await page.getByLabel("Nama mempelai pria").fill("Budi");
    await page.getByLabel("Nama mempelai wanita").fill("Siti");
    await lanjut(page, "Kapan hari bahagianya?");
    await page.getByRole("button", { name: "Kembali" }).click();

    await expect(page.getByLabel("Nama mempelai pria")).toHaveValue("Budi");
    await expect(page.getByLabel("Nama mempelai wanita")).toHaveValue("Siti");
  });
});
