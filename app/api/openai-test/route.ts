export const runtime = "nodejs";
import { NextResponse } from "next/server";
export async function GET() {
  try {
    const apiKey = (process.env.OPENAI_API_KEY || "").trim();
    const model = (process.env.OPENAI_MODEL || "gpt-4o-mini").trim();
    if (!apiKey) return NextResponse.json({ ok:false, stage:"env", error:"Missing OPENAI_API_KEY" }, { status: 400 });
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages: [{ role: "user", content: "Say OK" }], max_tokens: 5 })
    });
    const text = await res.text();
    let json:any=null; try{ json=JSON.parse(text);}catch{}
    if (!res.ok) return NextResponse.json({ ok:false, stage:"openai", status:res.status, body: json||text }, { status: 400 });
    return NextResponse.json({ ok:true, stage:"openai", response: json });
  } catch (e:any) {
    return NextResponse.json({ ok:false, stage:"catch", error: String(e?.message||e) }, { status: 500 });
  }
}
