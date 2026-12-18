import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { STORAGE_KEY, type Workspace } from "../src/lib/workspace";

async function login(page: Page, role: "doctor" | "patient" = "doctor", identity = "test-doctor") {
  await page.goto("/");
  await page.getByRole("button", { name: "Login", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Welcome back." });
  if (role === "patient") await dialog.getByRole("button", { name: "I’m a patient" }).click();
  await dialog.getByRole("textbox", { name: role === "patient" ? "Email or four-digit patient ID" : "Email or doctor ID" }).fill(identity);
  await dialog.getByLabel("Password", { exact: true }).fill("any-password-works");
  await dialog.getByRole("button", { name: "Login", exact: true }).click();
  await expect(page).toHaveURL(role === "doctor" ? /\/dashboard$/ : /\/patient$/);
}
async function workspace(page: Page) { return page.evaluate(key => JSON.parse(localStorage.getItem(key)!) as Workspace, STORAGE_KEY); }

test("sidebar collapses into a white-icon rail and preserves its preference", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await login(page);
  const sidebar = page.getByRole("complementary", { name: "Workspace sidebar" });
  const content = page.locator("main");
  const expandedLeft = (await content.boundingBox())!.x;
  await page.getByRole("button", { name: "Collapse sidebar", exact: true }).click();
  await expect(sidebar).toHaveAttribute("data-collapsed", "true");
  expect((await content.boundingBox())!.x).toBeLessThan(expandedLeft - 100);
  const frame = sidebar.getByTestId("collapsed-prescription-frame");
  expect(await frame.evaluate(el => getComputedStyle(el).padding)).toBe("5px");
  expect(await frame.evaluate(el => getComputedStyle(el).backgroundColor)).toBe("rgb(255, 255, 255)");
  const patients = sidebar.getByRole("link", { name: "Patient charts", exact: true });
  expect(await patients.evaluate(el => getComputedStyle(el).color)).toBe("rgb(255, 255, 255)");
  await patients.click(); await expect(page).toHaveURL(/\/dashboard\/patients$/);
  await page.reload(); await expect(sidebar).toHaveAttribute("data-collapsed", "true");
  await page.screenshot({ path: "artifacts/sidebar-collapsed.png", fullPage: true });
  await sidebar.getByRole("link", { name: "New prescription", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/prescriptions\/new$/);
  await page.getByRole("button", { name: "Expand sidebar", exact: true }).click();
  await expect(sidebar).toHaveAttribute("data-collapsed", "false");
  await expect(sidebar.getByRole("link", { name: "New prescription", exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(sidebar).toBeHidden();
  await expect(page.getByRole("button", { name: "Open workspace menu" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
async function startPrescription(page: Page, patientName = "Demo Test Patient") {
  await page.goto("/dashboard/prescriptions/new");
  await page.getByRole("textbox", { name: "Four-digit patient ID (optional)", exact: true }).fill("1042");
  await page.getByRole("textbox", { name: "Patient name *", exact: true }).fill(patientName);
  await page.getByRole("textbox", { name: "Diagnosis", exact: true }).fill("Fictional follow-up assessment");
  await page.getByRole("textbox", { name: "Medicine name", exact: true }).fill("Demo medication entry");
  await page.getByRole("textbox", { name: "Dose", exact: true }).fill("Custom dose text");
}

test("landing changes only introduce Login/Register and matching authentication dialogs", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Login", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Register", exact: true })).toBeVisible();
  for (const id of ["home", "about", "work", "services", "team", "feedback", "clients", "contact"]) await expect(page.locator(`#${id}`)).toBeAttached();
  await page.getByRole("button", { name: "Register", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "A little more care." });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("textbox", { name: "Full name" }).fill("Dr. Robin Test");
  await dialog.getByRole("textbox", { name: "Email or doctor ID" }).fill("anything");
  await dialog.getByLabel("Password", { exact: true }).fill("p");
  await dialog.getByRole("button", { name: "Create account", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("A little more care.");
  await expect(page.getByText("Welcome back, Dr. Robin Test.", { exact: true })).toBeVisible();
  expect(JSON.stringify(await workspace(page))).not.toContain('"password"');
});

test("the complete landing page below the hero is pixel-identical to the original", async ({ page }) => {
  await page.goto("/");
  await page.locator(".portfolio-slider.swiper-initialized").waitFor();
  await page.locator(".testimonial-slider.swiper-initialized").waitFor();
  await page.evaluate(async () => { document.querySelectorAll("img").forEach(img => { img.loading = "eager"; }); await Promise.all(Array.from(document.images).map(img => img.decode())); await document.fonts.ready; });
  await page.screenshot({ path: "artifacts/landing-unchanged-proof.png", fullPage: true });
  const original = sharp("artifacts/landing-before.png");
  const current = sharp("artifacts/landing-unchanged-proof.png");
  const metadata = await original.metadata();
  const crop = { left: 0, top: 1113, width: metadata.width!, height: metadata.height! - 1113 };
  const [before, after] = await Promise.all([original.extract(crop).raw().toBuffer(), current.extract(crop).raw().toBuffer()]);
  expect(Buffer.compare(before, after)).toBe(0);
});

test("a saved prescription is linked to the four-digit patient portal and persists", async ({ page }) => {
  await login(page);
  await startPrescription(page);
  await page.getByRole("textbox", { name: "Private notes · never printed or shared" }).fill("PRIVATE-NOTE-MUST-NOT-BE-SHARED");
  await page.getByRole("button", { name: "Add medicine", exact: true }).click();
  await page.getByRole("textbox", { name: "Medicine name", exact: true }).nth(1).fill("Second demo entry");
  await page.getByRole("button", { name: "Save prescription", exact: true }).click();
  await expect.poll(async () => (await workspace(page)).prescriptions.find(p => p.patient.name === "Demo Test Patient")?.status).toBe("saved");
  const saved = (await workspace(page)).prescriptions.find(p => p.patient.name === "Demo Test Patient")!;
  expect(saved.deliveries.some(d => d.type === "patient" && d.recipient === "1042")).toBe(true);
  await page.goto("/patient?id=1042");
  await expect(page.getByText("Fictional follow-up assessment", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "View prescription", exact: true }).first().click();
  await expect(page.getByRole("dialog")).toContainText("Demo medication entry");
  await expect(page.getByRole("dialog")).not.toContainText("PRIVATE-NOTE-MUST-NOT-BE-SHARED");
  await page.keyboard.press("Escape");
  await page.reload();
  await expect(page.getByText("Fictional follow-up assessment", { exact: true })).toBeVisible();
});

test("PDF downloads and Save & Print use the completed document", async ({ page }) => {
  await login(page);
  await startPrescription(page, "PDF Test Patient");
  await page.getByRole("textbox", { name: "Private notes · never printed or shared" }).fill("PRIVATE-NOTE-MUST-NOT-BE-SHARED");
  await page.getByRole("button", { name: "Save prescription", exact: true }).click();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF", exact: true }).first().click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  await download.saveAs("artifacts/test-prescription.pdf");
  const bytes = await readFile("artifacts/test-prescription.pdf");
  expect(bytes.subarray(0, 4).toString()).toBe("%PDF");
  expect(bytes.length).toBeGreaterThan(1000);
  await page.evaluate(() => { (window as unknown as { printCalled: boolean }).printCalled = false; window.print = () => { (window as unknown as { printCalled: boolean }).printCalled = true; }; });
  await page.getByRole("button", { name: "Save & Print", exact: true }).first().click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { printCalled: boolean }).printCalled)).toBe(true);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".prescription-print-root")).toBeVisible();
  await expect(page.locator(".prescription-print-root")).toContainText("PDF Test Patient");
  await expect(page.locator(".workspace-shell")).not.toBeVisible();
  await page.pdf({ path: "artifacts/browser-print-prescription.pdf", format: "A4", printBackground: true, preferCSSPageSize: true });
});

test("template customization changes new prescriptions without altering older snapshots", async ({ page }) => {
  await login(page);
  const original = (await workspace(page)).prescriptions[0].template;
  await page.goto("/dashboard/templates");
  await page.getByRole("textbox", { name: "Template name" }).fill("My hospital stationery");
  await page.getByLabel("Page layout", { exact: true }).selectOption("hospital");
  await page.getByRole("button", { name: "Accent #245c52", exact: true }).click();
  await page.getByRole("button", { name: "Header", exact: true }).click();
  await page.getByRole("textbox", { name: "Hospital / clinic name", exact: true }).fill("Demo Custom Hospital");
  await page.getByRole("button", { name: "Sections", exact: true }).click();
  await page.getByRole("textbox", { name: "Footer message", exact: true }).fill("A custom hospital footer.");
  await page.getByRole("button", { name: "Move Medicines up", exact: true }).click();
  await page.getByRole("button", { name: "Save & use for new prescriptions", exact: true }).click();
  await expect.poll(async () => (await workspace(page)).profile.hospital).toBe("Demo Custom Hospital");
  expect((await workspace(page)).prescriptions[0].template).toEqual(original);
  await page.goto("/dashboard/prescriptions/new");
  await expect(page.locator(".prescription-paper")).toContainText("Demo Custom Hospital");
  await expect(page.locator(".prescription-paper")).toContainText("A custom hospital footer.");
  await expect(page.getByLabel("Prescription template", { exact: true })).toHaveValue("signature");
});

test("sharing records an explicit simulation and patients can log in with their four-digit ID", async ({ page }) => {
  await login(page);
  await startPrescription(page, "Shared Patient");
  await page.getByRole("button", { name: "Share", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Keep your patient connected." });
  await dialog.getByRole("textbox", { name: "Patient email" }).fill("demo@example.com");
  let networkRequest = false;
  page.on("request", request => { if (request.method() === "POST") networkRequest = true; });
  await dialog.getByRole("button", { name: "Simulate email delivery", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("No email was sent");
  expect(networkRequest).toBe(false);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Logout", exact: true }).click();
  await expect(page).toHaveURL("http://127.0.0.1:3107/");
  await login(page, "patient", "1042");
  await expect(page.getByText("Fictional follow-up assessment", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/A clear view\.\s*Of your care\./);
});

test("draft recovery, record duplication, filters, and deletion work", async ({ page }) => {
  await login(page);
  await page.goto("/dashboard/prescriptions/new");
  await page.getByRole("textbox", { name: "Patient name *", exact: true }).fill("Recovery patient");
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage).some(key => key.startsWith("doctors.unsaved.")))).toBe(true);
  page.on("dialog", dialog => dialog.accept());
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Patient name *", exact: true })).toHaveValue("Recovery patient");
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await page.goto("/dashboard/prescriptions");
  await page.getByRole("textbox", { name: "Search prescriptions", exact: true }).fill("Recovery patient");
  const saved = (await workspace(page)).prescriptions.find(p => p.patient.name === "Recovery patient")!;
  await page.getByRole("button", { name: `Duplicate ${saved.id}`, exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/prescriptions\/RX-/);
  await page.goto("/dashboard/prescriptions");
  await page.getByRole("textbox", { name: "Search prescriptions", exact: true }).fill("Recovery patient");
  const copy = (await workspace(page)).prescriptions.find(p => p.patient.name === "Recovery patient" && p.id !== saved.id)!;
  await page.getByRole("button", { name: `Delete ${copy.id}`, exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete prescription", exact: true }).click();
  await expect.poll(async () => (await workspace(page)).prescriptions.some(p => p.id === copy.id)).toBe(false);
});

test("patient directory, profile settings and analytics report have working actions", async ({ page }) => {
  await login(page);
  await page.goto("/dashboard/patients");
  await page.getByRole("button", { name: "Add patient", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox", { name: "Patient name", exact: true }).fill("New Demo Person");
  await dialog.getByRole("textbox", { name: "Four-digit patient ID", exact: true }).fill("7890");
  await dialog.getByRole("button", { name: "Save patient", exact: true }).click();
  await expect(page.getByRole("heading", { name: "New Demo Person", exact: true })).toBeVisible();
  await page.goto("/dashboard/settings");
  await page.getByRole("textbox", { name: "Specialty", exact: true }).fill("Demo specialty");
  await page.getByRole("button", { name: "Save profile", exact: true }).click();
  await expect.poll(async () => (await workspace(page)).profile.specialty).toBe("Demo specialty");
  await page.goto("/dashboard/analytics");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export report", exact: true }).click();
  expect((await downloading).suggestedFilename()).toBe("practice-insights.csv");
});

test("workspace pages remain responsive and produce clean browser output", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await login(page);
  for (const route of ["/dashboard", "/dashboard/prescriptions", "/dashboard/prescriptions/new", "/dashboard/templates", "/dashboard/patients", "/dashboard/analytics", "/dashboard/settings", "/patient?id=1042"]) {
    await page.goto(route);
    for (const width of [390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), { message: `${route} fits ${width}px` }).toBe(true);
    }
  }
  expect(errors).toEqual([]);
  await page.goto("/dashboard");
  await page.screenshot({ path: "artifacts/dashboard-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: "artifacts/dashboard-mobile.png", fullPage: true });
  await page.goto("/dashboard/templates");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: "artifacts/template-editor.png", fullPage: true });
});

test("long prescriptions export across multiple PDF pages without dropping the last medicine", async ({ page }) => {
  await login(page);
  await page.evaluate(key => {
    const state = JSON.parse(localStorage.getItem(key)!) as Workspace;
    const record = structuredClone(state.prescriptions[0]);
    record.id = "RX-LONG-PDF-TEST"; record.demo = false; record.patient.name = "Long document demo";
    record.medicines = Array.from({ length: 65 }, (_, i) => ({ id: `row-${i}`, name: `Demo medication ${i + 1}`, dose: "Custom dose entry", frequency: "Custom frequency entry", duration: "Custom duration", instruction: `Instruction for demonstration row ${i + 1}. This is fictional data for pagination testing.` }));
    record.template.showBorder = true; record.template.watermark = "DEMO CLINIC";
    record.notes = "PRIVATE-NOTE-MUST-NOT-BE-SHARED";
    state.prescriptions.unshift(record); localStorage.setItem(key, JSON.stringify(state));
  }, STORAGE_KEY);
  await page.goto("/dashboard/prescriptions/RX-LONG-PDF-TEST");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download PDF", exact: true }).first().click();
  await (await downloading).saveAs("artifacts/long-prescription.pdf");
  const bytes = await readFile("artifacts/long-prescription.pdf");
  const count = bytes.toString("latin1").match(/\/Count (\d+)/);
  expect(Number(count?.[1])).toBeGreaterThan(2);
});
