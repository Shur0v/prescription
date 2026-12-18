import { callFixture } from "@/lib/server/bloodnet";
import { errorResponse, privateHeaders, readBytes, RequestError, requireOrigin, session } from "@/lib/server/preview";

export async function POST(request: Request) {
  try {
    requireOrigin(request);
    await session();
    const type = request.headers.get("content-type") ?? "";
    if (!["image/png", "image/jpeg", "image/webp"].includes(type)) throw new RequestError("Choose a PNG, JPEG or WebP image.", 415);
    const image = await readBytes(request, 5 * 1024 * 1024);
    const upstream = await callFixture(new Blob([new Uint8Array(image)], { type }), type);
    if (!upstream.ok) throw new RequestError("BloodNet image processing is unavailable or the selected image is invalid.", upstream.status);
    return new Response(upstream.body, { headers: { ...privateHeaders, "Content-Type": "image/webp" } });
  } catch (error) { return errorResponse(error); }
}
