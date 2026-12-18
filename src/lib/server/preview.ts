import { createCipheriv, createDecipheriv, createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { Pool } from "pg";
import { cookies } from "next/headers";

const derive = promisify(scrypt);
const sessionCookie = "prescribe_preview";
const sessionSeconds = 60 * 60 * 4;
const maxPayload = 6 * 1024 * 1024;
let connection: Pool | undefined;

export class RequestError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
export const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
export function errorResponse(error: unknown) {
  return Response.json({ error: error instanceof RequestError ? error.message : "Prescribe.site could not complete the request." },
    { status: error instanceof RequestError ? error.status : 503, headers: privateHeaders });
}

export function database() {
  if (!process.env.PRESCRIBE_DATABASE_URL) throw new RequestError("The preview database is unavailable.", 503);
  return connection ??= new Pool({ connectionString: process.env.PRESCRIBE_DATABASE_URL, max: 5, connectionTimeoutMillis: 3000, statement_timeout: 8000 });
}

export function previewOrigin() {
  const value = process.env.PRESCRIBE_PREVIEW_ORIGIN;
  let origin: URL;
  try { origin = new URL(value ?? ""); } catch { throw new RequestError("Preview access is disabled.", 503); }
  if (origin.protocol !== "https:" && (origin.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]"].includes(origin.hostname))) {
    throw new RequestError("Preview requires HTTPS or a local address.", 503);
  }
  return origin;
}

export function requireOrigin(request: Request) {
  if (request.headers.get("origin") !== previewOrigin().origin) throw new RequestError("Request origin could not be verified.", 403);
}

export async function readBytes(request: Request, max: number) {
  if (!request.body) throw new RequestError("A request body is required.", 400);
  const reader = request.body.getReader();
  let length = 0;
  const parts: Uint8Array[] = [];
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > max) {
        await reader.cancel();
        throw new RequestError("The request is too large.", 413);
      }
      parts.push(value);
    }
    return Buffer.concat(parts);
  } finally { reader.releaseLock(); }
}
export async function readJson(request: Request, max = maxPayload): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) throw new RequestError("Expected JSON.", 415);
  const bytes = await readBytes(request, max);
  try { return JSON.parse(bytes.toString("utf8")); }
  catch { throw new RequestError("Invalid JSON.", 400); }
}

const fingerprint = (token: string) => createHash("sha256").update(token).digest("hex");
async function passwordHash(password: string, salt = randomBytes(16).toString("hex")) {
  const digest = await derive(password, salt, 64) as Buffer;
  return salt + ":" + digest.toString("hex");
}

export async function login(loginId: string, password: string) {
  const client = await database().connect();
  let token = "";
  let mustRotate = false;
  try {
    await client.query("BEGIN");
    const { rows: [admin] } = await client.query("SELECT * FROM preview_admin WHERE id FOR UPDATE");
    if (admin?.locked_until && new Date(admin.locked_until) > new Date()) throw new RequestError("Try again in a few minutes.", 429);
    const known = typeof admin?.password_hash === "string" && /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(admin.password_hash);
    const stored = known ? admin.password_hash : "0".repeat(32) + ":" + "0".repeat(128);
    const correct = timingSafeEqual(Buffer.from(stored), Buffer.from(await passwordHash(password, stored.split(":")[0])));
    if (!known || !correct || admin.login !== loginId.toLowerCase()) {
      await client.query(`UPDATE preview_admin SET failed_attempts = CASE WHEN failed_attempts >= 4 THEN 0 ELSE failed_attempts + 1 END,
        locked_until = CASE WHEN failed_attempts >= 4 THEN now() + interval '5 minutes' ELSE NULL END WHERE id`);
      await client.query("COMMIT");
      throw new RequestError("Invalid administrator credentials.", 401);
    }
    token = randomBytes(32).toString("hex");
    mustRotate = admin.must_rotate;
    await client.query("UPDATE preview_admin SET failed_attempts=0, locked_until=NULL WHERE id");
    await client.query("DELETE FROM preview_session WHERE expires_at <= now()");
    await client.query("INSERT INTO preview_session (token_hash, expires_at) VALUES ($1, now() + interval '4 hours')", [fingerprint(token)]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
  await setSessionCookie(token);
  return { mustRotate };
}
async function setSessionCookie(token: string) {
  (await cookies()).set(sessionCookie, token, { httpOnly: true, sameSite: "strict", secure: previewOrigin().protocol === "https:", path: "/", maxAge: sessionSeconds });
}

export async function session(allowRotation = false) {
  previewOrigin();
  const token = (await cookies()).get(sessionCookie)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new RequestError("Sign in to continue.", 401);
  const tokenHash = fingerprint(token);
  const { rows: [row] } = await database().query(`SELECT a.login, a.must_rotate, s.expires_at FROM preview_session s CROSS JOIN preview_admin a
    WHERE s.token_hash=$1 AND s.expires_at>now()`, [tokenHash]);
  if (!row) throw new RequestError("Sign in to continue.", 401);
  if (row.must_rotate && !allowRotation) throw new RequestError("Change the temporary password to continue.", 403);
  return { tokenHash, login: row.login as string, mustRotate: row.must_rotate as boolean, expiresAt: row.expires_at as Date };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) await database().query("DELETE FROM preview_session WHERE token_hash=$1", [fingerprint(token)]);
  jar.delete(sessionCookie);
}
export async function rotatePassword(current: string, next: string) {
  const active = await session(true);
  const client = await database().connect();
  const token = randomBytes(32).toString("hex");
  try {
    await client.query("BEGIN");
    const { rows: [admin] } = await client.query("SELECT password_hash FROM preview_admin WHERE id FOR UPDATE");
    const valid = await client.query("SELECT 1 FROM preview_session WHERE token_hash=$1 AND expires_at>now()", [active.tokenHash]);
    if (!admin || !valid.rowCount || !timingSafeEqual(Buffer.from(admin.password_hash), Buffer.from(await passwordHash(current, admin.password_hash.split(":")[0])))) {
      throw new RequestError("The current password could not be verified.", 401);
    }
    if (current === next) throw new RequestError("Choose a different password.", 400);
    await client.query("UPDATE preview_admin SET password_hash=$1, must_rotate=false WHERE id", [await passwordHash(next)]);
    await client.query("DELETE FROM preview_session");
    await client.query("INSERT INTO preview_session (token_hash, expires_at) VALUES ($1, now() + interval '4 hours')", [fingerprint(token)]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
  await setSessionCookie(token);
}

function encryptionKey() {
  const raw = process.env.PRESCRIBE_WORKSPACE_KEY ?? "";
  if (!/^[a-f0-9]{64}$/i.test(raw)) throw new RequestError("Workspace encryption is unavailable.", 503);
  return Buffer.from(raw, "hex");
}
export function seal(value: unknown, context: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  cipher.setAAD(Buffer.from(context));
  const content = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return Buffer.concat([Buffer.from([1]), iv, cipher.getAuthTag(), content]);
}
export function unseal(value: Buffer, context: string): unknown {
  if (value.length < 29 || value[0] !== 1) throw new RequestError("Unsupported workspace encryption version.", 503);
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), value.subarray(1, 13));
  decipher.setAAD(Buffer.from(context));
  decipher.setAuthTag(value.subarray(13, 29));
  return JSON.parse(Buffer.concat([decipher.update(value.subarray(29)), decipher.final()]).toString("utf8"));
}
