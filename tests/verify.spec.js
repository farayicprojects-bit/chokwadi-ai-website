const { test, expect } = require("@playwright/test");

test("VERIFY loads and explains its current limitations", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/verify/");
  await expect(page).toHaveTitle(/Chokwadi VERIFY/);
  await expect(page.getByRole("heading", { name: /Examine the claim/ })).toBeVisible();
  await expect(page.getByText(/does not independently authenticate/i).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("records claim and evidence, updates metrics and exports JSON", async ({ page }) => {
  await page.goto("/verify/");
  await page.locator("#claim").fill("Example claim for automated workflow testing.");
  await page.locator("#context").fill("Technology");
  await page.locator("#sourceTitle").fill("Example primary source");
  await page.locator("#sourceUrl").fill("https://example.org/report");
  await page.locator("#sourcePosition").selectOption("Conflicts");
  await page.locator("#sourceExcerpt").fill("A test excerpt that contradicts the claim.");
  await page.getByRole("button", { name: /Add source to register/ }).click();
  await expect(page.locator("#metricTotal")).toHaveText("1");
  await expect(page.locator("#metricConflict")).toHaveText("1");
  await expect(page.getByText("Example primary source")).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /Export report/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/chokwadi-verify-evidence-review\.json/);
});

test("rejects non-http URL schemes and supports removing evidence", async ({ page }) => {
  await page.goto("/verify/");
  await page.locator("#sourceTitle").fill("Unsafe URL test");
  await page.locator("#sourceUrl").fill("javascript:alert(1)");
  page.once("dialog", dialog => dialog.dismiss());
  await page.getByRole("button", { name: /Add source to register/ }).click();
  await expect(page.locator("#metricTotal")).toHaveText("0");

  await page.locator("#sourceUrl").fill("https://example.org");
  await page.getByRole("button", { name: /Add source to register/ }).click();
  await expect(page.locator("#metricTotal")).toHaveText("1");
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.locator("#metricTotal")).toHaveText("0");
});

test("checklist and human review status appear in report preview", async ({ page }) => {
  await page.goto("/verify/");
  await page.locator("#claim").fill("A claim to review.");
  await page.locator("#reviewOutcome").selectOption("Evidence remains insufficient");
  await page.locator(".reviewCheck").first().check();
  await expect(page.locator("#summary")).toContainText("1/6 completed");
  await expect(page.locator("#summary")).toContainText("Evidence remains insufficient");
});
