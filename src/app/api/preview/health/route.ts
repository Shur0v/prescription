import { database, privateHeaders, previewOrigin } from "@/lib/server/preview";

export async function GET() {
  try {
    previewOrigin();
    const result = await database().query("SELECT 1 FROM preview_admin WHERE id");
    const ready = result.rowCount === 1 && /^[a-f0-9]{64}$/i.test(process.env.PRESCRIBE_WORKSPACE_KEY ?? "");
    return Response.json({ ready }, { status: ready ? 200 : 503, headers: privateHeaders });
  } catch {
    return Response.json({ ready: false }, { status: 503, headers: privateHeaders });
  }
}
