import { callFixture, fixtureConfig } from "@/lib/server/bloodnet";
import { database, errorResponse, privateHeaders, readJson, RequestError, requireOrigin, session } from "@/lib/server/preview";

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const modes = new Set(["reports", "prescriptions"]);
const filterNames = new Set(["q", "category", "from", "to", "cursor", "doctor", "condition", "medicine"]);
export async function POST(request: Request) {
  try {
    requireOrigin(request);
    const active = await session();
    const config = fixtureConfig();
    const input = await readJson(request, 60 * 1024) as Record<string, unknown> | null;
    if (!input) throw new RequestError("Invalid BloodNet request.", 400);
    const { action, visitId } = input;
    let command: Record<string, unknown>;
    if (action === "practices") command = { action };
    else if (action === "open") {
      if (typeof input.assignmentId !== "string" || !uuid.test(input.assignmentId) ||
        typeof input.encounterReference !== "string" || !uuid.test(input.encounterReference) || input.confirmed !== true) {
        throw new RequestError("Choose a test practice and confirm the synthetic encounter.", 400);
      }
      command = { action, visit: { patientProfileId: config.patientCode, assignmentId: input.assignmentId,
        encounterReference: input.encounterReference, identityConfirmed: true, permissionConfirmed: true } };
    } else {
      if (typeof visitId !== "string" || !uuid.test(visitId)) throw new RequestError("Open a test visit first.", 400);
      const access = await database().query("SELECT 1 FROM preview_visit WHERE id=$1 AND token_hash=$2 AND expires_at>now()", [visitId, active.tokenHash]);
      if (!access.rowCount) throw new RequestError("This visit is unavailable in your session.", 403);
      if (action === "history" && typeof input.mode === "string" && modes.has(input.mode)) {
        const filters = Object.fromEntries(Object.entries(input.filters ?? {}).filter(([name, value]) => filterNames.has(name) && typeof value === "string"));
        command = { action, visitId, mode: input.mode, filters };
      } else if (action === "send" && input.prescription && typeof input.prescription === "object" && !Array.isArray(input.prescription)) {
        const { externalId, issuedAt, medications, diagnosis, advice, followUp, correctsPrescriptionId } = input.prescription as Record<string, unknown>;
        command = { action, visitId, prescription: { externalId, issuedAt, medications, diagnosis, advice, followUp, correctsPrescriptionId, patientConsent: true } };
      } else if (action === "file" && typeof input.reportId === "string" && uuid.test(input.reportId) && typeof input.fileId === "string" && uuid.test(input.fileId)) {
        command = { action, visitId, reportId: input.reportId, fileId: input.fileId };
      } else if (action === "prescription" && typeof input.prescriptionId === "string" && uuid.test(input.prescriptionId)) {
        command = { action, visitId, prescriptionId: input.prescriptionId };
      } else throw new RequestError("Invalid BloodNet request.", 400);
    }
    const upstream = await callFixture(JSON.stringify(command));
    if (!upstream.ok) {
      const payload = await upstream.json().catch(() => ({}));
      throw new RequestError(upstream.status >= 500 ? "BloodNet could not complete the test request." : payload.message || "The test request was denied.", upstream.status);
    }
    if (action === "file" || action === "prescription") {
      const headers = new Headers(privateHeaders);
      headers.set("Content-Type", upstream.headers.get("Content-Type") ?? "application/octet-stream");
      headers.set("Content-Disposition", upstream.headers.get("Content-Disposition") ?? 'attachment; filename="document"');
      headers.set("Content-Security-Policy", "sandbox; default-src 'none'");
      return new Response(upstream.body, { headers });
    }
    const { data } = await upstream.json();
    if (action === "open") {
      if (typeof data?.id !== "string" || !uuid.test(data.id) || !Number.isFinite(Date.parse(data.expiresAt))) {
        throw new RequestError("BloodNet returned an invalid test visit.", 502);
      }
      const saved = await database().query(`INSERT INTO preview_visit(id,token_hash,expires_at) VALUES ($1,$2,$3)
        ON CONFLICT(id) DO UPDATE SET expires_at=excluded.expires_at WHERE preview_visit.token_hash=excluded.token_hash RETURNING id`,
        [data.id, active.tokenHash, data.expiresAt]);
      if (!saved.rowCount) throw new RequestError("This test visit belongs to another session.", 409);
    }
    return Response.json({ data }, { headers: privateHeaders });
  } catch (error) { return errorResponse(error); }
}
