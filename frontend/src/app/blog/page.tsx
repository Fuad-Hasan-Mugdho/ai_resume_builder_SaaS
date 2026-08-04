import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, Card, PageHeading } from '@/components/ui';

export const metadata: Metadata = { title: 'Career Blog | ResumeAI Pro', description: 'Practical CV writing, ATS and job-application guidance.' };

const posts = [
  ['How to write achievement-focused experience bullets', 'Start with a strong action verb, explain the scope of your work, and finish with a truthful result. Numbers help when they add real context.'],
  ['Tailoring a CV without rewriting everything', 'Keep a strong master CV, then adjust the summary, skills order and most relevant achievements for each target job.'],
  ['Common ATS mistakes to avoid', 'Use familiar section names, readable fonts, simple layouts, relevant keywords and consistent dates. Never hide keywords or copy an entire job description.'],
  ['What fresh graduates should put on a CV', 'Lead with education, projects, internships, volunteering and transferable skills. Show outcomes and evidence, not only lists of responsibilities.'],
];

export default function BlogPage() {
  return <div className="space-y-10"><PageHeading eyebrow="Career resources" title="Small improvements. Stronger applications." description="Clear, practical advice you can apply to your CV today—without buzzwords or shortcuts." actions={<Badge>4 quick reads</Badge>} /><div className="grid gap-5 md:grid-cols-2">{posts.map(([title, excerpt], index) => <Card className="group relative overflow-hidden transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl" key={title}><span className="absolute right-5 top-4 font-display text-5xl font-black text-slate-100 transition group-hover:text-blue-50">0{index + 1}</span><p className="eyebrow">{index < 2 ? 'Writing better' : 'Getting noticed'}</p><h2 className="relative max-w-md font-display text-xl font-bold leading-snug">{title}</h2><p className="relative mt-4 leading-7 text-slate-600">{excerpt}</p><span className="relative mt-6 inline-flex text-sm font-bold text-blue-600">Read in 2 minutes →</span></Card>)}</div><section className="flex flex-col items-start justify-between gap-5 rounded-[2rem] bg-slate-950 p-7 text-white sm:flex-row sm:items-center sm:p-10"><div><p className="text-xs font-bold uppercase tracking-[.15em] text-blue-300">Ready to apply it?</p><h2 className="mt-2 font-display text-2xl font-bold">Turn the advice into a better CV.</h2></div><Link className="inline-flex min-h-12 items-center rounded-xl bg-white px-5 py-3 font-bold text-slate-950 transition hover:-translate-y-0.5" href="/resume-builder">Open resume builder →</Link></section></div>;
}
