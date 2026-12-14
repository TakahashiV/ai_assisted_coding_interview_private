import { expect, test } from "@playwright/test";

// Full-stack smoke tests: real browser -> Vite -> Spring Boot -> H2.

test("user can post and delete a message", async ({ page }) => {
  const text = `E2E message ${Date.now()}`;

  await page.goto("/");
  await page.getByRole("button", { name: "Messages" }).click();
  await expect(page.getByText("Messages", { exact: true }).last()).toBeVisible();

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

test("employee submits an expense and finance approves it", async ({ page }) => {
  const merchant = `E2E Merchant ${Date.now()}`;

  await page.goto("/");
  await page.getByRole("button", { name: /new expense/i }).click();
  await page.getByLabel("Merchant").fill(merchant);
  await page.getByLabel("Amount (USD)").fill("42.10");
  await page.getByLabel("Category").selectOption("MEALS");
  await page.getByLabel("Submitted by").fill("E2E Bot");
  await page.getByRole("button", { name: "Submit expense" }).click();

  await expect(page.getByText("Expense submitted for approval")).toBeVisible();
  const row = page.getByRole("row", { name: new RegExp(merchant) });
  await expect(row).toContainText("$42.10");
  await expect(row).toContainText("Pending");

  await row.getByRole("button", { name: `Approve ${merchant}` }).click();
  await expect(page.getByText(`Approved ${merchant}`)).toBeVisible();
  await expect(row).toHaveCount(0); // left the Pending tab

  await page.getByRole("tab", { name: "Approved" }).click();
  await expect(page.getByRole("row", { name: new RegExp(merchant) })).toContainText("Approved");
});
