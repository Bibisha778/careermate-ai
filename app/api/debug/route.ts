export const runtime = "nodejs";
import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({
    keyLoaded: !!(process.env.OPENAI_API_KEY || "").trim(),
    keyPrefix: (process.env.OPENAI_API_KEY || "").slice(0,10),
    model: process.env.OPENAI_MODEL || null,
    node: process.version
  });
}
