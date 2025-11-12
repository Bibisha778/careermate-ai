import { NextResponse } from "next/server";
import { z } from "zod";
import { getOpenAI } from "@/lib/openai";

const ReqSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(5),
  location: z.string().min(2),
  summary: z.string().min(20),
  skills: z.array(z.string()).min(1),
  experiences: z.array(z.object({
    title: z.string(),
    company: z.string(),
    start: z.string(),
    end: z.string(),
    bullets: z.array(z.string()).min(1),
  })).min(1),
  education: z.array(z.object({
    degree: z.string(),
    school: z.string(),
    year: z.string(),
  })).min(1),
  targetRole: z.string().min(2),
  jobPosting: z.string().min(20),
  tone: z.string().optional().default("professional"),
});

function simpleFitScore(skills: string[], job: string) {
  const jobText = job.toLowerCase();
  const uniq = Array.from(new Set(skills.map(s => s.toLowerCase().trim()).filter(Boolean)));
  if (uniq.length === 0) return 0;
  const hits = uniq.filter(k => jobText.includes(k)).length;
  return Math.round((hits / uniq.length) * 100);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = ReqSchema.parse(body);
    const openai = getOpenAI();

    const system = `You are CareerMate AI. Create:
1) A clean, ATS-friendly resume in bullet points.
2) A one-page cover letter tailored to the job.
Output Markdown only.`;

    const user = {
      role: "user",
      content: [
        {
          type: "text",
          text:
`PROFILE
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

Tone: ${data.tone}`
        }
      ]
    } as const;

    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

    const completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: "system", content: system },
        user as any,
      ],
      temperature: 0.4,
    });

    const text = completion.choices[0]?.message?.content ?? "";
    const [resumeMD, coverMD] = (() => {
      const marker = /(^|\n)#+\s*Cover Letter/i;
      const match = text.search(marker);
      if (match > -1) {
        const resume = text.slice(0, match).trim();
        const cover = text.slice(match).trim();
        return [resume, cover];
      }
      const alt = text.split(/---+\n/i);
      if (alt.length >= 2) return [alt[0].trim(), alt.slice(1).join("\n").trim()];
      return [text.trim(), "## Cover Letter\n\n" + text.trim()];
    })();

    const fit = simpleFitScore(data.skills, data.jobPosting);
    return NextResponse.json({ resumeMD, coverMD, fitScore: fit });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Server error" }, { status: 400 });
  }
}
