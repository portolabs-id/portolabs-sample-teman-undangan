import { randomUUID } from "node:crypto";
import { type Browser, type Page, expect } from "@playwright/test";

export type Account = { email: string; password: string; name: string };

// Shared by every test that needs a login: any password >= 8 chars satisfies
// the app's minLength requirement.
const PASSWORD = "RahasiaAman123";

export function uniqueAccount(namePrefix = "Tamu Uji"): Account {
  return {
    email: `e2e-${randomUUID()}@example.test`,
    password: PASSWORD,
    name: `${namePrefix} ${randomUUID().slice(0, 8)}`,
  };
}

/**
 * Registers a brand-new account through the public /register form and waits
 * for the onboarding wizard, where every new account lands.
 *
 * Turnstile verification is skipped server-side locally (no TURNSTILE_SECRET_KEY),
 * so the widget, if it renders at all, is ignored here.
 */
export async function registerOnly(page: Page, account: Account = uniqueAccount()): Promise<Account> {
  await page.goto("/register");
  await page.getByLabel("Nama").fill(account.name);
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Kata sandi").fill(account.password);
  await page.getByRole("button", { name: "Daftar" }).click();
  await expect(page).toHaveURL(/\/onboarding$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "Siapa yang menikah?" })).toBeVisible();
  return account;
}

/**
 * Walks the onboarding wizard with the couple's names only, leaving every
 * optional step untouched. Ends on the dashboard and returns the id of the
 * draft invitation it created.
 */
export async function completeOnboarding(
  page: Page,
  names: { groomName: string; brideName: string } = { groomName: "Mempelai Pria", brideName: "Mempelai Wanita" },
): Promise<string> {
  await page.getByLabel("Nama mempelai pria").fill(names.groomName);
  await page.getByLabel("Nama mempelai wanita").fill(names.brideName);
  for (const title of [
    "Kapan hari bahagianya?",
    "Di mana acaranya?",
    "Tampilannya seperti apa?",
    "Mau menerima amplop digital?",
    "Berapa budget pernikahannya?",
    "Checklist-nya mau disusunkan?",
  ]) {
    await page.getByRole("button", { name: "Lanjut" }).click();
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  }
  await page.getByRole("button", { name: "Mulai rencanakan" }).click();
  await expect(page).toHaveURL(/\/dashboard$/, { timeout: 20_000 });
  const href = await page.getByRole("link", { name: "Buka builder" }).getAttribute("href");
  if (!href) throw new Error("Builder link not found on the dashboard");
  return href.split("/").pop()!;
}

/** Must be listed in ADMIN_EMAILS (.dev.vars) for the server under test. */
const ADMIN: Account = { email: "e2e-admin@example.test", password: PASSWORD, name: "Admin Uji" };

/**
 * Buys Paket Utama the way a customer does: the account on `page` asks for the
 * package, then the admin confirms the payment from a second browser context.
 */
export async function activatePlan(page: Page, account: Pick<Account, "email">) {
  await page.goto("/dashboard/paket");
  await page.getByRole("button", { name: "Ambil Paket Utama" }).click();
  await expect(page.getByRole("button", { name: "Menunggu konfirmasi" })).toBeVisible();

  const browser = page.context().browser() as Browser;
  const context = await browser.newContext({ baseURL: new URL(page.url()).origin });
  const admin = await context.newPage();
  try {
    // The admin account is shared by every test: whoever runs first registers it.
    await admin.goto("/register");
    await admin.getByLabel("Nama").fill(ADMIN.name);
    await admin.getByLabel("Email").fill(ADMIN.email);
    await admin.getByLabel("Kata sandi").fill(ADMIN.password);
    await admin.getByRole("button", { name: "Daftar" }).click();
    const registered = await admin
      .waitForURL(/\/onboarding$/, { timeout: 10_000 })
      .then(() => true)
      .catch(() => false);
    if (!registered) {
      await loginAccount(admin, ADMIN);
      await admin.waitForURL(/\/(onboarding|dashboard)$/, { timeout: 20_000 });
    }

    await admin.goto("/admin");
    const order = admin.getByRole("listitem").filter({ hasText: account.email });
    await order.getByRole("button", { name: "Aktifkan" }).click();
    await expect(order).toHaveCount(0);
  } finally {
    await context.close();
  }

  await page.reload();
  await expect(page.getByText("Paket aktif")).toBeVisible();
}

/**
 * Registers a fresh account, finishes onboarding and activates Paket Utama,
 * ending on the builder of its first draft.
 */
export async function registerAccount(
  page: Page,
  account: Account = uniqueAccount(),
): Promise<Account & { invitationId: string }> {
  await registerOnly(page, account);
  const invitationId = await completeOnboarding(page);
  await activatePlan(page, account);
  await page.goto(`/builder/${invitationId}`);
  await page.waitForLoadState("networkidle");
  return { ...account, invitationId };
}

export async function loginAccount(page: Page, account: Pick<Account, "email" | "password">) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Kata sandi").fill(account.password);
  await page.getByRole("button", { name: "Masuk" }).click();
}

export type InvitationFields = {
  groomName: string;
  brideName: string;
  groomParents: string;
  brideParents: string;
  akadAt: string;
  resepsiAt: string;
  venueName: string;
  venueAddress: string;
  mapsUrl: string;
  giftBankName: string;
  giftAccountNumber: string;
  giftAccountHolder: string;
};

export function sampleInvitationFields(overrides: Partial<InvitationFields> = {}): InvitationFields {
  return {
    groomName: "Rafi Pratama",
    brideName: "Dinda Kirana",
    groomParents: "Bpk. Sutrisno & Ibu Wulandari",
    brideParents: "Bpk. Hartono & Ibu Kirana",
    akadAt: "2026-12-12T08:00",
    resepsiAt: "2026-12-12T11:00",
    venueName: "Gedung Kartika",
    venueAddress: "Jl. Merdeka No. 10, Bandung",
    mapsUrl: "https://maps.app.goo.gl/abcXYZ123",
    giftBankName: "BCA",
    giftAccountNumber: "1234567890",
    giftAccountHolder: "Rafi Pratama",
    ...overrides,
  };
}

/**
 * Walks the builder wizard from the Tema step through to the Galeri step,
 * saving via "Lanjut" after each step (the wizard form covers every field at
 * once, so each click persists everything filled so far).
 */
async function clickLanjut(page: Page) {
  await page.getByRole("button", { name: "Lanjut" }).click();
}

export async function fillBuilderWizard(page: Page, fields: InvitationFields) {
  await expect(page.getByRole("heading", { name: "Tema", exact: true })).toBeVisible();
  await clickLanjut(page);

  await expect(page.getByRole("heading", { name: "Mempelai", exact: true })).toBeVisible();
  await page.getByLabel("Nama pria").fill(fields.groomName);
  await page.getByLabel("Nama wanita").fill(fields.brideName);
  await page.getByLabel("Orang tua pria").fill(fields.groomParents);
  await page.getByLabel("Orang tua wanita").fill(fields.brideParents);
  await clickLanjut(page);

  await expect(page.getByRole("heading", { name: "Acara", exact: true })).toBeVisible();
  await page.getByLabel("Akad").fill(fields.akadAt);
  await page.getByLabel("Resepsi").fill(fields.resepsiAt);
  await page.getByLabel("Nama tempat").fill(fields.venueName);
  await page.getByLabel("Alamat").fill(fields.venueAddress);
  await page.getByLabel("Link Google Maps").fill(fields.mapsUrl);
  await clickLanjut(page);

  await expect(page.getByRole("heading", { name: "Amplop digital", exact: true })).toBeVisible();
  await page.getByLabel("Bank").fill(fields.giftBankName);
  await page.getByLabel("No. rekening").fill(fields.giftAccountNumber);
  await page.getByLabel("Atas nama").fill(fields.giftAccountHolder);
  await clickLanjut(page);

  await expect(page.getByRole("heading", { name: "Galeri foto", exact: true })).toBeVisible();
}

/** Publishes the invitation currently open in the builder and returns its public slug. */
export async function publishInvitation(page: Page): Promise<string> {
  await page.getByRole("button", { name: "Terbitkan" }).click();
  await expect(page.getByText("Terbit", { exact: true })).toBeVisible();
  const href = await page.getByRole("link", { name: "Lihat undangan" }).getAttribute("href");
  if (!href) throw new Error("Published invitation link not found");
  return href.replace(/^\/u\//, "");
}

/** Reverts a published invitation back to draft, from the builder page. */
export async function unpublishInvitation(page: Page) {
  await page.getByRole("button", { name: "Jadikan draf" }).click();
  await expect(page.getByText("Draf", { exact: true })).toBeVisible();
}

/** Registers a fresh account, fills the wizard, and publishes it. Returns the public slug. */
export async function createPublishedInvitation(page: Page, overrides: Partial<InvitationFields> = {}) {
  const account = await registerAccount(page);
  const fields = sampleInvitationFields(overrides);
  await fillBuilderWizard(page, fields);
  const slug = await publishInvitation(page);
  return { account, fields, slug };
}
