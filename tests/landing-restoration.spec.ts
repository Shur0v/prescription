import { test, expect } from "@playwright/test";

test("original landing includes all sections and fits mobile", async ({ page }) => {
  await page.goto("/");
  for (const selector of [".hero-area-3", ".about-area-3", ".portfolio-area-3", ".service-area-3", ".team-area-3", ".testimonial-area-3", ".client-area-3", "footer"]) {
    await expect(page.locator(selector)).toHaveCount(1);
  }
  await expect(page.locator(".header__logo")).toContainText("Prescribe");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("first login carries the verified temporary password into rotation", async ({ page }) => {
  let rotation: Record<string, unknown> | undefined;
  await page.route("**/api/preview/session", async route => {
    if (route.request().method() === "GET") return route.fulfill({ status:401, json:{ error:"Sign in required" } });
    const payload = route.request().postDataJSON();
    if (payload.action === "rotate") {
      rotation = payload;
      return route.fulfill({ status:400, json:{ error:"Controlled test response" } });
    }
    return route.fulfill({ json:{ mustRotate:true } });
  });
  await page.goto("/");
  await page.locator('.header__btn a').click();
  const dialog = page.getByRole("dialog", { name:"Administrator sign-in" });
  await dialog.getByLabel("Administrator ID").fill("preview-admin");
  await dialog.getByLabel("Password", {exact:true}).fill("test-temporary-password");
  await dialog.getByRole("button", {name:"Sign in", exact:true}).click();
  const change = page.getByRole("dialog", {name:"Change your temporary password"});
  await expect(change.locator('input[name="password"]')).toHaveCount(0);
  await change.getByLabel("New password").fill("new-password-for-this-test");
  await change.getByRole("button", {name:"Change password",exact:true}).click();
  await expect(change.getByRole("alert")).toHaveText("Controlled test response");
  expect(rotation).toEqual({action:"rotate",password:"test-temporary-password",next:"new-password-for-this-test"});
  await change.getByRole("button",{name:"Close dialog"}).click();
  await page.locator('.header__btn a').click();
  await expect(page.getByLabel("Administrator ID")).toBeVisible();
});
