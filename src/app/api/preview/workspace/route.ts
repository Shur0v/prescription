import { database, errorResponse, privateHeaders, readJson, RequestError, requireOrigin, seal, session, unseal } from "@/lib/server/preview";
import { seedWorkspace } from "@/lib/workspace";

function workspaceValue(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new RequestError("Invalid workspace.", 400);
  const { session: _session, accounts: _accounts, ...state } = value as Record<string, unknown>;
  if (state.version !== 1 || !Array.isArray(state.prescriptions) || !Array.isArray(state.patients) || !Array.isArray(state.templates) ||
    !state.profile || typeof state.profile !== "object" || !state.preferences || typeof state.preferences !== "object") {
    throw new RequestError("Invalid workspace.", 400);
  }
  return { ...state, session: null };
}

export async function GET() {
  try {
    const active = await session();
    const { rows: [saved] } = await database().query("SELECT revision, ciphertext FROM preview_workspace WHERE id");
    const state = saved ? workspaceValue(unseal(saved.ciphertext, "workspace:" + saved.revision)) : workspaceValue(seedWorkspace());
    return Response.json({ state, revision: saved?.revision ?? 0, login: active.login }, { headers: privateHeaders });
  } catch (error) { return errorResponse(error); }
}
export async function PUT(request: Request) {
  try {
    requireOrigin(request);
    await session();
    const input = await readJson(request) as { state?: unknown; revision?: unknown } | null;
    if (!input || typeof input.revision !== "number" || !Number.isSafeInteger(input.revision) || input.revision < 0 || input.revision >= 2147483647) {
      throw new RequestError("Invalid workspace revision.", 400);
    }
    const next = input.revision + 1;
    const ciphertext = seal(workspaceValue(input.state), "workspace:" + next);
    const saved = input.revision === 0
      ? await database().query("INSERT INTO preview_workspace (revision,ciphertext) VALUES (1,$1) ON CONFLICT DO NOTHING RETURNING revision", [ciphertext])
      : await database().query("UPDATE preview_workspace SET revision=$2,ciphertext=$3 WHERE id AND revision=$1 RETURNING revision", [input.revision, next, ciphertext]);
    if (!saved.rowCount) throw new RequestError("This workspace changed in another tab. Reload before making more changes.", 409);
    return Response.json({ revision: next }, { headers: privateHeaders });
  } catch (error) { return errorResponse(error); }
}
