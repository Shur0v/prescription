import { test, expect } from "@playwright/test";

test("read-only preview fits, pans, zooms, updates live, and writing scroll chains", async ({ page }) => {
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "Welcome back." });
  await expect(async () => {
    if (!(await dialog.isVisible())) await page.getByRole("button", { name: "Login", exact: true }).click();
    await expect(dialog).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 20000 });
  await dialog.getByRole("textbox", { name: "Email or doctor ID" }).fill("preview-doctor");
  await dialog.getByLabel("Password", { exact: true }).fill("demo");
  await dialog.getByRole("button", { name: "Login", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto("/dashboard/prescriptions/new");
  await page.getByRole("textbox", { name: "Patient name *", exact: true }).fill("Preview patient");
  const viewport = page.getByRole("region", { name: "Read-only prescription preview" });
  const paper = viewport.getByRole("article");
  await expect(paper).toContainText("Preview patient");
  await expect(viewport.locator("input,textarea,[contenteditable=true]")).toHaveCount(0);
  await expect.poll(async () => {
    const p = (await paper.boundingBox())!, v = (await viewport.boundingBox())!;
    return p.x >= v.x && p.y >= v.y && p.x + p.width <= v.x + v.width && p.y + p.height <= v.y + v.height;
  }).toBe(true);
  const before = (await paper.boundingBox())!;
  await viewport.hover(); await page.mouse.wheel(0, -300);
  await expect.poll(async () => (await paper.boundingBox())!.width).toBeGreaterThan(before.width);
  const area = (await viewport.boundingBox())!;
  const start = (await paper.boundingBox())!;
  await page.mouse.move(area.x + 100, area.y + 100); await page.mouse.down();
  await page.mouse.move(area.x + 160, area.y + 140); await page.mouse.up();
  await expect.poll(async () => Math.round((await paper.boundingBox())!.x - start.x)).toBe(60);
  await page.getByRole("button", { name: "Fit page", exact: true }).click();
  await expect.poll(async () => Math.round((await paper.boundingBox())!.width)).toBe(Math.round(before.width));
  const left = page.locator(".adjustable-left");
  await left.evaluate(el => { el.scrollTop = 0; });
  const patient = page.getByRole("region", { name: "Patient details", exact: true });
  await patient.locator(".panel-body").hover(); await page.mouse.wheel(0, 500);
  await expect.poll(() => left.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  await left.evaluate(el => { el.scrollTop = el.scrollHeight; });
  await expect(page.getByRole("button", { name: "Save prescription", exact: true })).toBeInViewport();
  await page.screenshot({ path: "artifacts/prescription-preview-pan-zoom.png" });
});
