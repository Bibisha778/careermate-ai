"use client";
import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

type Exp = { title: string; company: string; start: string; end: string; bullets: string[]; };
type Edu = { degree: string; school: string; year: string; };

export default function Home() {
  const [step, setStep] = useState<1|2|3>(1);
  const [loading, setLoading] = useState(false);
  const [fitScore, setFitScore] = useState<number | null>(null);
  const [resumeMD, setResumeMD] = useState("");
  const [coverMD, setCoverMD] = useState("");

  const [fullName, setFullName] = useState("Bibisha Mahat");
  const [email, setEmail] = useState("you@example.com");
  const [phone, setPhone] = useState("+1 (555) 555-5555");
  const [location, setLocation] = useState("Ottawa, ON");
  const [summary, setSummary] = useState("AI & Business Intelligence graduate with hands-on experience building data products, e-commerce analysis tools, and operations optimization.");
  const [skills, setSkills] = useState("Python, Node.js, React, Next.js, Tailwind, SQL, Pandas, scikit-learn, NLP, OpenAI, REST APIs, Git, AWS");
  const [experiences, setExperiences] = useState<Exp[]>([
    { title: "AI / BI Analyst (Project)", company: "Self-initiated", start: "2024", end: "Present", bullets: [
      "Built AI-powered product analyzer for Amazon/Shopify; automated margin insights",
      "Designed dashboards to visualize trends; improved decision time by ~60%",
      "Integrated OpenAI for listing generation and quality scoring",
    ]},
  ]);
  const [education, setEducation] = useState<Edu[]>([
    { degree: "Grad Cert, AI Software Development", school: "Canadian College", year: "2024" },
    { degree: "Grad Cert, Business Intelligence", school: "Canadian College", year: "2024" },
    { degree: "B.Eng, Computer Engineering", school: "Pokhara University", year: "2021" },
  ]);
  const [targetRole, setTargetRole] = useState("Data Analyst");
  const [jobPosting, setJobPosting] = useState("We are hiring a Data Analyst with strong SQL, Python, dashboards (Power BI/Looker), and experience with NLP a plus.");

  const canNext = useMemo(()=>{
    if (step===1) return fullName.trim() && email.trim() && phone.trim() && location.trim() && summary.trim() && skills.trim();
    if (step===2) return experiences.length>0 && education.length>0;
    return true;
  },[step, fullName, email, phone, location, summary, skills, experiences, education]);

  function setExpBullet(i: number, bulletsText: string) {
    const arr = bulletsText.split("\n").map(b => b.replace(/^[-•]\s*/, "").trim()).filter(Boolean);
    setExperiences(prev => prev.map((e, idx) => idx === i ? { ...e, bullets: arr } : e));
  }

  async function generate() {
    setLoading(true);
    setFitScore(null);
    setResumeMD("");
    setCoverMD("");

    const payload = {
      fullName, email, phone, location, summary,
      skills: skills.split(",").map(s => s.trim()).filter(Boolean),
      experiences, education, targetRole, jobPosting, tone: "professional",
    };

    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { alert(data?.error ?? "Failed"); return; }
    setFitScore(data.fitScore);
    setResumeMD(data.resumeMD);
    setCoverMD(data.coverMD);
  }

  async function downloadPDF() {
    const container = document.getElementById("preview");
    if (!container) return;
    const canvas = await html2canvas(container, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "pt", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const imgWidth = pageWidth - 40;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    pdf.addImage(imgData, "PNG", 20, 20, imgWidth, imgHeight);
    pdf.save("careermate.pdf");
  }

  return (
    <div className="space-y-8">
      <div className="hero rounded-2xl p-8 md:p-12 bg-white border border-gray-100">
        <div className="max-w-3xl">
          <div className="text-sm font-semibold text-gray-700 tracking-wide uppercase">Resume & Cover Letters</div>
          <h1 className="mt-2 text-3xl md:text-4xl font-semibold tracking-tight">Create a tailored application in minutes</h1>
          <p className="mt-3 text-gray-600">Cleaner layout, larger spacing, and a focused 3-step flow. Paste a job post, get an ATS-friendly resume and a concise cover letter.</p>
          <div className="mt-5 flex gap-3">
            <button onClick={()=>setStep(1)} className="btn-primary">Start</button>
            <button onClick={()=>{ setResumeMD(""); setCoverMD(""); setFitScore(null); }} className="btn-secondary">Reset</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8">
        <section className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-gray-700 tracking-wide uppercase">Step {step} of 3</div>
              <div className="flex items-center gap-2">
                <button onClick={()=>setStep(1)} className={`btn-secondary ${step===1 ? "ring-1 ring-gray-900" : ""}`}>1</button>
                <button onClick={()=>setStep(2)} className={`btn-secondary ${step===2 ? "ring-1 ring-gray-900" : ""}`}>2</button>
                <button onClick={()=>setStep(3)} className={`btn-secondary ${step===3 ? "ring-1 ring-gray-900" : ""}`}>3</button>
              </div>
            </div>
            <div className="mt-6 divider"></div>

            {step===1 && (
              <div className="mt-6 space-y-8">
                <div className="space-y-4">
                  <div className="section-title">Personal Details</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><div className="label">Full Name</div><input className="input" value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Your full name" /></div>
                    <div><div className="label">Email</div><input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@domain.com" /></div>
                    <div><div className="label">Phone</div><input className="input" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+1 000 000 0000" /></div>
                    <div><div className="label">Location</div><input className="input" value={location} onChange={e=>setLocation(e.target.value)} placeholder="City, Province" /></div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="section-title">Summary & Skills</div>
                  <div>
                    <div className="label">Professional Summary</div>
                    <textarea className="textarea" value={summary} onChange={e=>setSummary(e.target.value)} placeholder="2–4 lines summarizing your value" />
                  </div>
                  <div>
                    <div className="label">Skills</div>
                    <input className="input" value={skills} onChange={e=>setSkills(e.target.value)} placeholder="Comma-separated skills" />
                    <div className="text-xs text-gray-500 mt-1">Use keywords from the job post for a higher fit score.</div>
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button className="btn-secondary" onClick={()=>setStep(2)} disabled={!canNext}>Next</button>
                </div>
              </div>
            )}

            {step===2 && (
              <div className="mt-6 space-y-8">
                <div className="space-y-4">
                  <div className="section-title">Experience</div>
                  {experiences.map((ex, i)=>(
                    <div key={i} className="border border-gray-200 rounded-xl p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input className="input" placeholder="Title" value={ex.title} onChange={e=>setExperiences(prev=>prev.map((p,idx)=>idx===i?{...p,title:e.target.value}:p))} />
                        <input className="input" placeholder="Company" value={ex.company} onChange={e=>setExperiences(prev=>prev.map((p,idx)=>idx===i?{...p,company:e.target.value}:p))} />
                        <input className="input" placeholder="Start" value={ex.start} onChange={e=>setExperiences(prev=>prev.map((p,idx)=>idx===i?{...p,start:e.target.value}:p))} />
                        <input className="input" placeholder="End" value={ex.end} onChange={e=>setExperiences(prev=>prev.map((p,idx)=>idx===i?{...p,end:e.target.value}:p))} />
                      </div>
                      <textarea className="textarea" placeholder="Bullets (one per line)" value={ex.bullets.join("\n")} onChange={e=>setExpBullet(i, e.target.value)} />
                    </div>
                  ))}
                  <button className="btn-secondary" onClick={()=>setExperiences(p=>[...p,{title:"Role",company:"Company",start:"YYYY",end:"YYYY",bullets:["Did X","Improved Y"]}])}>Add Experience</button>
                </div>

                <div className="space-y-4">
                  <div className="section-title">Education</div>
                  {education.map((ed, i)=>(
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input className="input" placeholder="Degree" value={ed.degree} onChange={e=>setEducation(prev=>prev.map((p,idx)=>idx===i?{...p,degree:e.target.value}:p))} />
                      <input className="input" placeholder="School" value={ed.school} onChange={e=>setEducation(prev=>prev.map((p,idx)=>idx===i?{...p,school:e.target.value}:p))} />
                      <input className="input" placeholder="Year" value={ed.year} onChange={e=>setEducation(prev=>prev.map((p,idx)=>idx===i?{...p,year:e.target.value}:p))} />
                    </div>
                  ))}
                  <button className="btn-secondary" onClick={()=>setEducation(p=>[...p,{degree:"Degree",school:"School",year:"YYYY"}])}>Add Education</button>
                </div>

                <div className="flex justify-between gap-3">
                  <button className="btn-secondary" onClick={()=>setStep(1)}>Back</button>
                  <button className="btn-secondary" onClick={()=>setStep(3)} disabled={!canNext}>Next</button>
                </div>
              </div>
            )}

            {step===3 && (
              <div className="mt-6 space-y-8">
                <div className="space-y-4">
                  <div className="section-title">Target & Job</div>
                  <div>
                    <div className="label">Target Role</div>
                    <input className="input" value={targetRole} onChange={e=>setTargetRole(e.target.value)} placeholder="e.g., Data Analyst" />
                  </div>
                  <div>
                    <div className="label">Job Posting</div>
                    <textarea className="textarea" value={jobPosting} onChange={e=>setJobPosting(e.target.value)} placeholder="Paste job description" />
                  </div>
                </div>

                <div className="flex justify-between gap-3">
                  <button className="btn-secondary" onClick={()=>setStep(2)}>Back</button>
                  <button onClick={generate} disabled={loading} className="btn-primary">
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin"></span>
                        Generating…
                      </span>
                    ) : "Generate Resume + Cover Letter"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>

        <aside className="lg:sticky lg:top-4 self-start space-y-4">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-lg font-semibold">Preview</div>
                <div className="text-xs text-gray-500">Rendered in real-time</div>
              </div>
              {fitScore !== null && <span className="badge">Fit Score: <span className="ml-1 font-semibold">{fitScore}/100</span></span>}
            </div>
            <div id="preview" className="prose prose-sm sm:prose max-w-none">
              {resumeMD || coverMD ? (
                <>
                  <ReactMarkdown>{resumeMD}</ReactMarkdown>
                  <hr className="my-6"/>
                  <ReactMarkdown>{coverMD}</ReactMarkdown>
                </>
              ) : (
                <p className="text-gray-500">Complete the steps and click Generate to see your resume and cover letter.</p>
              )}
            </div>
            <div className="mt-4 flex gap-3">
              <button onClick={downloadPDF} disabled={!resumeMD} className="btn-secondary w-full">Download PDF</button>
            </div>
          </div>
          <div className="text-xs text-gray-500 text-center">Pro tip: keep bullets short, quantified, and role-focused.</div>
        </aside>
      </div>
    </div>
  );
}
