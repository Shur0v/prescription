import { createPrivateKey, sign } from "node:crypto";
import { RequestError } from "./preview";

export function fixtureConfig() {
  const { PRESCRIBE_SYNTHETIC_BLOODNET_ORIGIN: target, PRESCRIBE_SYNTHETIC_PATIENT_CODE: patientCode,
    PRESCRIBE_SYNTHETIC_DOCTOR_SUBJECT: subject, PRESCRIBE_SYNTHETIC_BLOODNET_API_KEY: credential,
    PRESCRIBE_SYNTHETIC_SIGNING_KEY: pem } = process.env;
  const origin = URL.parse(target ?? "");
  if (!origin || !["127.0.0.1", "localhost", "[::1]"].includes(origin.hostname) || !origin.port ||
      !["http:", "https:"].includes(origin.protocol) || origin.username || origin.password ||
      !patientCode || !/^[A-Z0-9]{4}$/.test(patientCode) || !subject?.startsWith("synthetic:") ||
      !credential || credential.length < 32 || !pem) {
    throw new RequestError("The isolated BloodNet test connection is unavailable.", 503);
  }
  return { origin, patientCode, subject, credential, pem };
}

export async function callFixture(body: BodyInit, contentType = "application/json") {
  const config = fixtureConfig();
  const encode = (part: unknown) => Buffer.from(JSON.stringify(part)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const input = encode({ alg: "ES256", typ: "JWT" }) + "." + encode({
    iss: "https://prescribe.site", aud: "bloodnet-clinical", sub: config.subject, iat: now, exp: now + 60,
  });
  const signature = sign("sha256", Buffer.from(input), { key: createPrivateKey(config.pem.replaceAll("\\n", "\n")), dsaEncoding: "ieee-p1363" }).toString("base64url");
  return fetch(new URL("/api/integrations/clinical-visits", config.origin), {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000),
    headers: { "Content-Type": contentType, Authorization: "Bearer " + config.credential, "X-BloodNet-Clinician-Assertion": input + "." + signature }, body,
  });
}
