import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, Card, PageHeading } from '@/components/ui';

export const metadata: Metadata = { title: 'ATS Resume Guide | ResumeAI Pro', description: 'Learn how applicant tracking systems read resumes and how to improve your match.' };
const checks = [
  ['Keywords', 'Use the skills and terminology that genuinely match your background. Place them in context instead of creating a keyword list.'],
  ['Sections', 'Use clear headings such as Summary, Experience, Education, Skills and Projects.'],
  ['Formatting', 'Prefer a readable layout, consistent dates and normal text. Avoid putting essential details only inside images.'],
  ['Relevance', 'Move the most relevant experience and skills closer to the top for each application.'],
  ['Length', 'Most candidates should aim for one or two focused pages, depending on experience.'],
  ['Proof', 'Add truthful numbers, scope, outcomes and examples that support your claims.'],
];
export default function AtsGuidePage() {
  return <div className="space-y-10"><PageHeading eyebrow="ATS guide" title="Make your CV easy to understand" description="An ATS score is a useful diagnostic—not a hiring guarantee. Clear, relevant and truthful content matters most." actions={<Badge>6-point checklist</Badge>} /><section className="grid gap-8 rounded-[2rem] bg-slate-950 p-7 text-white lg:grid-cols-[.75fr_1.25fr] lg:p-10"><div><p className="text-xs font-bold uppercase tracking-[.15em] text-blue-300">What recruiters need</p><h2 className="mt-3 font-display text-3xl font-bold leading-tight">Clarity beats clever formatting.</h2><p className="mt-4 leading-7 text-slate-300">Good ATS formatting also makes your CV faster for a human recruiter to scan.</p></div><div className="grid gap-3 sm:grid-cols-2">{checks.map(([title, description], index) => <div className="rounded-2xl border border-white/10 bg-white/[.06] p-5" key={title}><div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-500/20 text-xs font-black text-blue-300">0{index + 1}</span><h2 className="font-bold">{title}</h2></div><p className="mt-3 text-sm leading-6 text-slate-300">{description}</p></div>)}</div></section><Card className="flex flex-col items-start justify-between gap-5 p-7 sm:flex-row sm:items-center"><div><p className="eyebrow">Get your score</p><h2 className="font-display text-2xl font-bold">Test your CV against a real job description.</h2><p className="mt-2 text-sm text-slate-500">Free, transparent and powered by the local analysis engine.</p></div><div className="flex flex-wrap gap-3"><Link className="rounded-xl bg-brand px-5 py-3 font-bold text-white" href="/ats-check">Run free ATS check</Link><Link className="rounded-xl border bg-white px-5 py-3 font-bold text-slate-700" href="/resume-builder">Improve your CV</Link></div></Card></div>;
}
