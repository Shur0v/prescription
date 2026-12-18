import { errorResponse, login, logout, privateHeaders, readJson, RequestError, requireOrigin, rotatePassword, session } from "@/lib/server/preview";

export async function GET() {
  try {
    const { login, mustRotate } = await session(true);
    return Response.json({ login, mustRotate }, { headers: privateHeaders });
  } catch (error) { return errorResponse(error); }
}
export async function POST(request: Request) {
  try {
    requireOrigin(request);
    const input = await readJson(request, 4096) as Record<string, unknown> | null;
    if (!input || typeof input.password !== "string" || input.password.length < 1 || input.password.length > 256) throw new RequestError("Enter a valid password.", 400);
    if (input.action === "rotate") {
      if (typeof input.next !== "string" || input.next.length < 16 || input.next.length > 256) throw new RequestError("Use at least 16 characters for the new password.", 400);
      await rotatePassword(input.password, input.next);
      return Response.json({ mustRotate: false }, { headers: privateHeaders });
    }
    if (typeof input.login !== "string" || input.login.length < 1 || input.login.length > 128) throw new RequestError("Enter the administrator ID.", 400);
    return Response.json(await login(input.login.trim(), input.password), { headers: privateHeaders });
  } catch (error) { return errorResponse(error); }
}
export async function DELETE(request: Request) {
  try { requireOrigin(request); await logout(); return new Response(null, { status: 204, headers: privateHeaders }); }
  catch (error) { return errorResponse(error); }
}
