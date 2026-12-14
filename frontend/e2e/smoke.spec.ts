import { expect, test } from "@playwright/test";

// Full-stack smoke test: real browser -> Vite -> Spring Boot -> H2.
test("user can post and delete a message", async ({ page }) => {
  const text = `E2E message ${Date.now()}`;

  await page.goto("/");
  await expect(page.getByText("Messages", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: /new message/i }).click();
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: /post message/i }).click();

  await expect(page.getByText("Message posted")).toBeVisible();
  const row = page.getByRole("row", { name: new RegExp(text) });
  await expect(row).toBeVisible();

  await row.getByRole("button", { name: /delete message/i }).click();
  await expect(page.getByText("Message deleted")).toBeVisible();
  await expect(row).toHaveCount(0);
});
