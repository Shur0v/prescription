import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const text = await request.text();
    if (text.length > 1024) return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 });
    let payload: unknown;
    try { payload = JSON.parse(text); }
    catch { return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 }); }
    const email = payload && typeof payload === "object" && "email" in payload && typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
    if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 });
    }
    const directory = process.env.NEWSLETTER_DATA_DIR || path.join(process.cwd(), "data");
    await mkdir(directory, { recursive: true });
    await appendFile(path.join(directory, "newsletter.ndjson"), JSON.stringify({ email, subscribedAt: new Date().toISOString() }) + "\n", { mode: 0o600 });
    return NextResponse.json({ message: "Thank you! Your email has been saved for clinician launch updates." });
  } catch {
    return NextResponse.json({ message: "We couldn’t save your email. Please try again later." }, { status: 500 });
  }
}
