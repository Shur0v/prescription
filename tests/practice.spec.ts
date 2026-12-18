import { test, expect, type Page } from "@playwright/test";
import { STORAGE_KEY, dateInput, type Workspace } from "../src/lib/workspace";
import { appointmentConflict, clinicTimestamp, seedPractice, type PracticeRecord } from "../src/lib/practice";

async function login(page: Page) { await page.goto("/"); await page.getByRole("button", { name: "Login", exact: true }).click(); const d = page.getByRole("dialog", { name: "Welcome back." }); await d.getByRole("textbox", { name: "Email or doctor ID" }).fill("audit-doctor"); await d.getByLabel("Password", { exact: true }).fill("any"); await d.getByRole("button", { name: "Login", exact: true }).click(); await expect(page).toHaveURL(/\/dashboard$/); }
async function state(page: Page) { return page.evaluate(key => JSON.parse(localStorage.getItem(key)!) as Workspace, STORAGE_KEY); }
async function begin(page: Page, route: string, kind: string) { await page.goto(`/dashboard/${route}`); await page.getByRole("button", { name: `New ${kind}`, exact: true }).first().click(); return page.getByRole("dialog"); }

test("scheduling detects conflicts, manages the queue, and links prescriptions and follow-up tasks", async ({ page }) => {
  await login(page); const d = await begin(page, "appointments", "appointment");
  await d.getByRole("textbox", { name: "Visit reason", exact: true }).fill("Audit visit");
  await d.getByLabel("Linked patient", { exact: true }).selectOption("1042");
  await d.getByLabel("Start time", { exact: true }).fill("09:35");
  await d.getByRole("button", { name: "Save appointment", exact: true }).click(); await expect(d.getByRole("alert")).toContainText("overlaps");
  await d.getByLabel("Start time", { exact: true }).fill("13:00"); await d.getByRole("button", { name: "Save appointment", exact: true }).click();
  const row = page.locator("article").filter({ has: page.getByRole("button", { name: "Audit visit", exact: true }) });
  await row.getByRole("button", { name: "Check in", exact: true }).click(); await expect(row).toContainText("Waiting");
  await row.getByRole("link", { name: "Write Rx", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Patient name *", exact: true })).toHaveValue("Alex Morgan");
  const future = new Date(); future.setDate(future.getDate() + 7);
  await page.getByLabel("Follow-up date", { exact: true }).fill(dateInput(future));
  await page.getByRole("button", { name: "Save prescription", exact: true }).click();
  await expect.poll(async () => (await state(page)).practice?.appointments.find(r => r.title === "Audit visit")?.status).toBe("Completed");
  expect((await state(page)).practice?.tasks.some(t => t.title === "Follow-up · Alex Morgan" && t.date === dateInput(future))).toBe(true);
});

test("clinic opening hours and unavailable dates are enforced", async ({ page }) => {
  await login(page); const d = await begin(page, "appointments", "appointment");
  await d.getByRole("textbox", { name: "Visit reason", exact: true }).fill("Outside hours"); await d.getByLabel("Linked patient", { exact: true }).selectOption("1042");
  await d.getByLabel("Start time", { exact: true }).fill("20:00"); await d.getByRole("button", { name: "Save appointment", exact: true }).click();
  await expect(d.getByRole("alert")).toContainText("outside");
  await page.keyboard.press("Escape");
  await page.goto("/dashboard/clinics"); await page.getByRole("button", { name: "Edit Main clinic", exact: true }).click();
  await page.getByRole("dialog").getByRole("textbox", { name: "Unavailable dates (YYYY-MM-DD, comma separated)", exact: true }).fill(dateInput());
  await page.getByRole("dialog").getByRole("button", { name: "Save clinic", exact: true }).click();
  const next = await begin(page, "appointments", "appointment"); await next.getByRole("textbox", { name: "Visit reason", exact: true }).fill("Blocked date"); await next.getByLabel("Linked patient", { exact: true }).selectOption("1042"); await next.getByLabel("Start time", { exact: true }).fill("14:00"); await next.getByRole("button", { name: "Save appointment", exact: true }).click(); await expect(next.getByRole("alert")).toContainText("unavailable");
});

test("clinician-created favorites populate the prescription editor", async ({ page }) => {
  await login(page); const d = await begin(page, "library", "library item");
  await d.getByRole("textbox", { name: "Favorite name", exact: true }).fill("Personal example favorite");
  await d.getByRole("textbox", { name: "Saved dose (optional)", exact: true }).fill("Clinician-entered dose");
  await d.getByRole("textbox", { name: "Reusable text / instructions", exact: true }).fill("Fictional saved instructions");
  await d.getByRole("button", { name: "Save library item", exact: true }).click();
  await page.locator("article").filter({ hasText: "Personal example favorite" }).getByRole("link", { name: "Use in prescription", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Medicine name", exact: true })).toHaveValue("Personal example favorite");
  await expect(page.getByRole("textbox", { name: "Dose", exact: true })).toHaveValue("Clinician-entered dose");
  await page.getByRole("button", { name: "My saved toolkit", exact: true }).click();
  const toolkit = page.getByRole("dialog"); await toolkit.locator("div.rounded-xl").filter({ hasText: "Consultation opening" }).getByRole("button", { name: "Use entry", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Presenting complaints", exact: true })).toHaveValue(/Patient-reported concerns/);
});

test("complete patient charts preserve edited details and recorded allergy context", async ({ page }) => {
  await login(page); await page.goto("/dashboard/patients/1042"); await page.getByRole("button", { name: "Edit patient", exact: true }).click();
  const d = page.getByRole("dialog"); await d.getByRole("textbox", { name: "Emergency contact", exact: true }).fill("Demo contact 12345"); await d.getByRole("button", { name: "Save patient profile", exact: true }).click();
  await expect(page.getByText("Demo contact 12345", { exact: true })).toBeVisible();
  const h = await begin(page, "health?patient=1042", "health record"); await h.getByRole("textbox", { name: "Record title", exact: true }).fill("Recorded example allergy"); await h.getByRole("button", { name: "Save health record", exact: true }).click();
  await page.goto("/dashboard/prescriptions/new?patient=1042"); await expect(page.getByText(/Recorded example allergy/)).toBeVisible();
  await page.getByRole("button", { name: "Save prescription", exact: true }).click();
  expect((await state(page)).patients.find(p => p.id === "1042")?.emergencyContact).toBe("Demo contact 12345");
});

test("shared documents preserve attachments and exclude internal notes in the patient portal", async ({ page }) => {
  await login(page); const d = await begin(page, "documents", "document");
  await d.getByRole("textbox", { name: "Document title", exact: true }).fill("QA referral letter"); await d.getByLabel("Linked patient", { exact: true }).selectOption("1042"); await d.getByLabel("Record status", { exact: true }).selectOption("Final");
  await d.getByRole("textbox", { name: "Document content", exact: true }).fill("Public referral document for the demo."); await d.getByRole("textbox", { name: "Internal notes (not shared)", exact: true }).fill("PRIVATE-REFERRAL-NOTE");
  await d.locator('input[type="file"]').setInputFiles({ name: "example-report.txt", mimeType: "text/plain", buffer: Buffer.from("Fictional attachment") }); await expect(d.getByText("example-report.txt", { exact: true })).toBeVisible();
  await d.getByRole("checkbox", { name: /Make a copy available/ }).check(); await d.getByRole("button", { name: "Save document", exact: true }).click();
  await page.goto("/patient?id=1042"); await page.getByRole("button", { name: /QA referral letter/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Public referral document"); await expect(page.getByRole("dialog")).not.toContainText("PRIVATE-REFERRAL-NOTE"); await expect(page.getByRole("link", { name: "Download attachment", exact: true })).toHaveAttribute("download", "example-report.txt");
  const downloading = page.waitForEvent("download"); await page.getByRole("dialog").getByRole("button", { name: "Download document PDF", exact: true }).click(); await (await downloading).saveAs("artifacts/shared-referral.pdf");
});

test("investigation results can be recorded and reviewed without automated interpretation", async ({ page }) => {
  await login(page); const d = await begin(page, "investigations", "investigation");
  await d.getByRole("textbox", { name: "Investigation / panel name", exact: true }).fill("Manual demo result"); await d.getByLabel("Linked patient", { exact: true }).selectOption("1042"); await d.getByLabel("Record status", { exact: true }).selectOption("Result available"); await d.getByRole("textbox", { name: "Manually recorded result", exact: true }).fill("Example result entered by the clinician."); await d.getByRole("button", { name: "Save investigation", exact: true }).click();
  await page.locator("article").filter({ hasText: "Manual demo result" }).getByRole("button", { name: "Mark reviewed", exact: true }).click();
  await expect.poll(async () => (await state(page)).practice?.investigations.find(r => r.title === "Manual demo result")?.status).toBe("Reviewed");
});

test("invoice totals, overpayment prevention and partial/full payments work", async ({ page }) => {
  await login(page); const d = await begin(page, "billing", "invoice");
  await d.getByRole("textbox", { name: "Invoice reference", exact: true }).fill("INV-QA-001"); await d.getByLabel("Linked patient", { exact: true }).selectOption("1042"); await d.getByRole("spinbutton", { name: "Quantity", exact: true }).fill("2"); await d.getByRole("spinbutton", { name: "Unit price", exact: true }).fill("1000"); await d.getByRole("spinbutton", { name: "Discount (%)", exact: true }).fill("10"); await d.getByRole("spinbutton", { name: "Tax (%)", exact: true }).fill("5"); await d.getByRole("button", { name: "Save invoice", exact: true }).click();
  const row = page.locator("article").filter({ hasText: "INV-QA-001" }); await expect(row).toContainText("1,890"); await row.getByRole("button", { name: "Record payment", exact: true }).click();
  const payment = page.getByRole("dialog"); await payment.getByRole("spinbutton", { name: "Payment amount", exact: true }).fill("2000"); await payment.getByRole("button", { name: "Record payment", exact: true }).click(); await expect(payment.getByRole("alert")).toContainText("no greater");
  await payment.getByRole("spinbutton", { name: "Payment amount", exact: true }).fill("900"); await payment.getByRole("button", { name: "Record payment", exact: true }).click(); await expect(row).toContainText("Part-paid");
  await row.getByRole("button", { name: "Record payment", exact: true }).click(); await payment.getByRole("button", { name: "Record payment", exact: true }).click(); await expect(row).toContainText("Paid");
  expect((await state(page)).practice?.billing.find(r => r.title === "INV-QA-001")?.data.paid).toBe("1890");
  const payments = JSON.parse((await state(page)).practice!.billing.find(r => r.title === "INV-QA-001")!.data.payments);
  expect(payments.map((p: { amount: number }) => p.amount)).toEqual([900, 990]);
});

test("portal conversations and patient appointment requests stay local and reach the doctor's workspaces", async ({ page }) => {
  await login(page); await page.goto("/patient?id=1042"); await page.getByRole("button", { name: "Write a message", exact: true }).click();
  let posts = 0; page.on("request", request => { if (request.method() === "POST") posts++; });
  const d = page.getByRole("dialog"); await d.getByRole("textbox", { name: "Message subject", exact: true }).fill("Portal QA question"); await d.getByRole("textbox", { name: "Your message", exact: true }).fill("Fictional local question"); await d.getByRole("button", { name: "Send local portal message", exact: true }).click(); await expect(page.getByText("Fictional local question", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Request a visit", exact: true }).click(); await d.getByRole("textbox", { name: "Reason for visit", exact: true }).fill("Portal visit request"); await d.getByRole("button", { name: "Save visit request", exact: true }).click();
  await page.goto("/dashboard/messages"); await expect(page.getByRole("button", { name: "Portal QA question", exact: true })).toBeVisible();
  expect((await state(page)).practice?.appointments.some(a => a.title === "Portal visit request" && a.status === "Requested")).toBe(true); expect(posts).toBe(0);
  await page.getByRole("button", { name: "Recent activity", exact: true }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Patient message: Portal QA question", exact: true }).click();
  await page.locator("article").filter({ hasText: "Portal QA question" }).getByRole("button", { name: "Mark read", exact: true }).click();
  await expect.poll(async () => (await state(page)).practice?.messages.find(m => m.title === "Portal QA question")?.status).toBe("Read locally");
});

test("backup restoration validates files, previews replacements and preserves sign-in", async ({ page }) => {
  await login(page); await page.goto("/dashboard/tools");
  const upload = page.getByLabel("Import workspace backup", { exact: true });
  await upload.setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from('{"version":1}') }); await expect(page.getByRole("main").getByRole("alert")).toContainText("not a valid");
  const before = await state(page); const backup = structuredClone(before); backup.profile.hospital = "Restored demo clinic"; backup.session = null;
  await upload.setInputFiles({ name: "good.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(backup)) }); await expect(page.getByRole("dialog", { name: "Restore this workspace?" })).toBeVisible(); expect((await state(page)).profile.hospital).toBe(before.profile.hospital);
  await page.getByRole("dialog").getByRole("button", { name: "Restore backup", exact: true }).click(); await expect.poll(async () => (await state(page)).profile.hospital).toBe("Restored demo clinic"); expect((await state(page)).session?.id).toBe(before.session?.id);
});

test("existing workspaces migrate without losing records and new actions appear in activity", async ({ page }) => {
  await login(page); const before = await state(page); await page.evaluate(key => { const old = JSON.parse(localStorage.getItem(key)!); delete old.practice; localStorage.setItem(key, JSON.stringify(old)); }, STORAGE_KEY); await page.reload();
  expect((await state(page)).prescriptions.map(r => r.id)).toEqual(before.prescriptions.map(r => r.id)); expect((await state(page)).practice?.clinics.length).toBeGreaterThan(0);
  const d = await begin(page, "tasks", "task"); await d.getByRole("textbox", { name: "Task title", exact: true }).fill("Audit trail task"); await d.getByRole("button", { name: "Save task", exact: true }).click();
  await page.locator("article").filter({ hasText: "Audit trail task" }).getByRole("button", { name: "Complete", exact: true }).click();
  await page.goto("/dashboard/activity"); await page.getByRole("textbox", { name: "Search activity", exact: true }).fill("Audit trail task"); await expect(page.getByText("Created: Audit trail task", { exact: true })).toBeVisible(); await expect(page.getByText("Updated: Audit trail task · Completed", { exact: true })).toBeVisible();
});

test("all expanded workspaces fit mobile, tablet and desktop without browser errors", async ({ page }) => {
  test.setTimeout(120000); const errors: string[] = []; page.on("pageerror", error => errors.push(error.message)); await login(page);
  for (const route of ["appointments", "tasks", "messages", "health", "library", "investigations", "documents", "billing", "clinics", "team", "activity", "tools", "patients/1042"]) {
    await page.goto(`/dashboard/${route}`); await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    for (const width of [390, 768, 1440]) { await page.setViewportSize({ width, height: 1000 }); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), { message: `${route} fits ${width}px` }).toBe(true); }
  }
  expect(errors).toEqual([]);
  for (const route of ["appointments", "billing", "patients/1042", "tools"]) { await page.goto(`/dashboard/${route}`); await page.screenshot({ path: `artifacts/expanded-${route.replaceAll("/", "-")}.png`, fullPage: true }); }
});

test("time-zone conversion rejects nonexistent times and detects cross-clinic double bookings", () => {
  expect(clinicTimestamp("2026-01-15", "12:00", "America/New_York")).toBe(Date.UTC(2026, 0, 15, 17, 0));
  expect(clinicTimestamp("2026-07-15", "12:00", "America/New_York")).toBe(Date.UTC(2026, 6, 15, 16, 0));
  expect(Number.isNaN(clinicTimestamp("2026-03-08", "02:30", "America/New_York"))).toBe(true);
  const p = seedPractice(); p.clinics.push({ ...structuredClone(p.clinics[0]), id: "london", data: { ...p.clinics[0].data, timezone: "Europe/London" } });
  p.appointments = [{ ...p.appointments[0], date: "2026-10-15", data: { ...p.appointments[0].data, time: "15:30" } }];
  const next: PracticeRecord = { ...structuredClone(p.appointments[0]), id: "cross-zone", data: { ...p.appointments[0].data, clinic: "london", time: "10:35" } };
  expect(appointmentConflict(next, p)).toContain("overlaps");
});

test("unfinished drafts are isolated from new appointment contexts", async ({ page }) => {
  await login(page); page.on("dialog", dialog => dialog.accept());
  await page.goto("/dashboard/prescriptions/new"); await page.getByRole("textbox", { name: "Patient name *", exact: true }).fill("Unfinished unrelated patient");
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage).some(key => key.startsWith("doctors.unsaved.")))).toBe(true);
  await page.goto("/dashboard/prescriptions/new?patient=1042&appointment=appointment-demo-1"); await expect(page.getByRole("textbox", { name: "Patient name *", exact: true })).toHaveValue("Alex Morgan");
  await page.goto("/dashboard/prescriptions/new"); await expect(page.getByRole("textbox", { name: "Patient name *", exact: true })).toHaveValue("Unfinished unrelated patient");
});

test("patient measurement trends keep different units in separate series", async ({ page }) => {
  await login(page); await page.evaluate(key => { const s = JSON.parse(localStorage.getItem(key)!) as Workspace; const base = s.practice!.health[0]; s.practice!.health.push(...[{ id: "weight-1", value: "70", unit: "kg", date: "2026-10-01" }, { id: "weight-2", value: "71", unit: "kg", date: "2026-10-08" }, { id: "weight-3", value: "155", unit: "lb", date: "2026-10-10" }].map(item => ({ ...structuredClone(base), id: item.id, title: "Weight", date: item.date, data: { category: "Observation", value: item.value, unit: item.unit } }))); localStorage.setItem(key, JSON.stringify(s)); }, STORAGE_KEY);
  await page.goto("/dashboard/patients/1042"); await page.getByLabel("Observation series", { exact: true }).selectOption("Weight · kg");
  const graph = page.getByRole("img", { name: /^Weight · kg/ }); await expect(graph).toHaveAttribute("aria-label", /70.*71/); await expect(graph).not.toHaveAttribute("aria-label", /155/);
});

test("direct portal publication and email demo status never imply external delivery", async ({ page }) => {
  await login(page); const d = await begin(page, "messages", "message");
  await d.getByRole("textbox", { name: "Subject", exact: true }).fill("Published portal status"); await d.getByLabel("Linked patient", { exact: true }).selectOption("1042"); await d.getByLabel("Record status", { exact: true }).selectOption("Sent locally"); await d.getByRole("textbox", { name: "Message", exact: true }).fill("Public local portal body"); await d.getByRole("button", { name: "Save message", exact: true }).click();
  await page.goto("/patient?id=1042"); await expect(page.getByText("Public local portal body", { exact: true })).toBeVisible();
  const next = await begin(page, "messages", "message"); await next.getByRole("textbox", { name: "Subject", exact: true }).fill("Email demo only"); await next.getByLabel("Linked patient", { exact: true }).selectOption("1042"); await next.getByLabel("Channel", { exact: true }).selectOption("Email demo"); await next.getByRole("textbox", { name: "Message", exact: true }).fill("Not a portal message"); await next.getByRole("button", { name: "Save message", exact: true }).click();
  let posts = 0; page.on("request", request => { if (request.method() === "POST") posts++; }); await page.locator("article").filter({ hasText: "Email demo only" }).getByRole("button", { name: "Simulate send", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("No email or SMS was sent"); expect(posts).toBe(0);
  await page.goto("/patient?id=1042"); await expect(page.getByText("Not a portal message", { exact: true })).toHaveCount(0);
});
