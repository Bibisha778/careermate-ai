export const runtime = "nodejs";
import { NextResponse } from "next/server";

type Exp = { title: string; company: string; start: string; end: string; bullets: string[]; };
type Edu = { degree: string; school: string; year: string; };

function simpleFitScore(skills: string[], job: string) {
  const jobText = job.toLowerCase();
  const uniq = Array.from(new Set(skills.map(s => s.toLowerCase().trim()).filter(Boolean)));
  if (uniq.length === 0) return 0;
  const hits = uniq.filter(k => jobText.includes(k)).length;
  return Math.round((hits / uniq.length) * 100);
}

export async function POST(req: Request) {
  try {
    const apiKey = (process.env.OPENAI_API_KEY || "").trim();
    const model = (process.env.OPENAI_MODEL || "gpt-4o-mini").trim();
    if (!apiKey) {
      return NextResponse.json({ error: "Missing OPENAI_API_KEY" }, { status: 400 });
    }

    const data = await req.json() as {
      fullName: string; email: string; phone: string; location: string;
      summary: string; skills: string[]; experiences: Exp[]; education: Edu[];
      targetRole: string; jobPosting: string; tone?: string;
    };

    const system = `You are CareerMate AI. Create:
1) A clean, ATS-friendly resume in bullet points (Header, Summary, Skills, Experience, Education, optional Projects). Keep to ~1 page.
2) A tailored cover letter under 300 words matching the job description.
Output valid Markdown only. Include a "## Cover Letter" heading for the letter.`;

    const userContent = `PROFILE
Name: ${data.fullName}
Email: ${data.email}
Phone: ${data.phone}
Location: ${data.location}

Professional Summary:
${data.summary}

Skills:
${data.skills.join(", ")}

Experience:
${data.experiences.map(e => `- ${e.title} — ${e.company} (${e.start} – ${e.end})
  ${e.bullets.map(b => `• ${b}`).join("\n  ")}`).join("\n")}

Education:
${data.education.map(ed => `- ${ed.degree}, ${ed.school} (${ed.year})`).join("\n")}

Target Role: ${data.targetRole}

JOB POSTING:
${data.jobPosting}

Tone: ${data.tone || "professional"}`;

    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          { role: "system", content: system },
          { role: "user", content: userContent },
        ],
      }),
    });

    const text = await resp.text();
    let json: any = null;
    try { json = JSON.parse(text); } catch {}

    if (!resp.ok) {
      return NextResponse.json({ error: "OpenAI error", status: resp.status, body: json || text }, { status: 400 });
    }

    const content: string = json.choices?.[0]?.message?.content || "";
    const marker = /(^|\n)#+\s*Cover Letter/i;
    const cut = content.search(marker);
    const resumeMD = cut > -1 ? content.slice(0, cut).trim() : content.trim();
    const coverMD = cut > -1 ? content.slice(cut).trim() : "## Cover Letter\n\n" + content.trim();
    const fitScore = simpleFitScore(data.skills, data.jobPosting);

    return NextResponse.json({ resumeMD, coverMD, fitScore });
  } catch (e: any) {
    return NextResponse.json({ error: String(e?.message || e) }, { status: 500 });
  }
}
