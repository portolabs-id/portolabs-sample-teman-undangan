import { test, expect } from "@playwright/test";

test.describe("landing page", () => {
  test("renders the pitch and both ways in", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Rencanakan pernikahan");
    await expect(page.getByRole("link", { name: "Rencanakan pernikahan" }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Buat undangan" }).first()).toHaveAttribute(
      "href",
      "/register?tujuan=undangan",
    );
    await expect(page.getByRole("link", { name: "Masuk", exact: true })).toBeVisible();
  });

  test("plays the video of the real invitation page", async ({ page }) => {
    await page.goto("/");
    const shot = page.getByLabel(/^Halaman undangan Rafi Pratama dan Dinda Kirana/);
    await shot.scrollIntoViewIfNeeded();
    await expect(shot).toBeVisible();
    // The file is served and decodes: a video that failed to load has no frame size.
    await expect.poll(() => shot.evaluate((video: HTMLVideoElement) => video.videoWidth)).toBe(720);
  });
});
