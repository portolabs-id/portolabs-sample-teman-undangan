import { test, expect } from "@playwright/test";
import { registerAccount, registerOnly, uniqueAccount } from "./support/account";

test.describe("authentication", () => {
  test("registering a new account opens the onboarding wizard", async ({ page }) => {
    await registerOnly(page);

    await expect(page).toHaveURL(/\/onboarding$/);
    await expect(page.getByText("1/6")).toBeVisible();
  });

  test("an account without an invitation is sent from the dashboard back to onboarding", async ({ page }) => {
    await registerOnly(page);

    await page.goto("/dashboard");

    await expect(page).toHaveURL(/\/onboarding$/);
  });

  test("a new account with an active package can open the builder of its first draft", async ({ page }) => {
    await registerAccount(page);

    await expect(page).toHaveURL(/\/builder\/[^/]+$/);
    await expect(page.getByText("Draf", { exact: true })).toBeVisible();
  });

  test("visiting /dashboard signed out redirects to /login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("logging in with wrong credentials shows an error toast", async ({ page }) => {
    const account = uniqueAccount();

    await page.goto("/login");
    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Kata sandi").fill(account.password);
    await page.getByRole("button", { name: "Masuk" }).click();

    await expect(page.locator("[data-sonner-toast]")).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
});
