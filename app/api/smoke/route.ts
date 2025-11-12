export const runtime = "nodejs";
import { NextResponse } from "next/server";

export async function GET() {
  const hasKey = !!(process.env.OPENAI_API_KEY || "").trim();
  const model = (process.env.OPENAI_MODEL || "gpt-4o-mini").trim();
  return NextResponse.json({
    ok: true,
    node: process.version,
    hasOpenAIKey: hasKey,
    model,
  });
}
