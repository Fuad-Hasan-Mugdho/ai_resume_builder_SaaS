import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge, Card, PageHeading } from '@/components/ui';

export const metadata: Metadata = { title: 'Resume Examples | ResumeAI Pro', description: 'ATS-friendly resume structure examples for different career stages.' };
const examples = [
  ['Software Engineer', 'Summary → Technical Skills → Experience → Projects → Education', 'Built and maintained customer-facing web features, reducing average task completion time by 25%.'],
  ['Fresh Graduate', 'Summary → Education → Projects → Skills → Certifications', 'Designed a final-year project used by 40 students to organize coursework and deadlines.'],
  ['Marketing Professional', 'Summary → Experience → Campaign Skills → Certifications → Education', 'Planned a targeted content campaign that increased qualified website visits by 18% in three months.'],
  ['Freelancer', 'Summary → Client Projects → Skills → Experience → Education', 'Delivered 12 client projects on schedule while maintaining a 95% repeat-client rate.'],
];
export default function ResumeExamplesPage() {
  return <div className="space-y-10"><PageHeading eyebrow="Resume examples" title="A clear structure for every career stage" description="Use these as patterns—not claims to copy. The strongest CV is still the one that tells your true story." actions={<Badge tone="success">ATS-friendly patterns</Badge>} /><div className="grid gap-5 md:grid-cols-2">{examples.map(([role, order, bullet], index) => <Card className="overflow-hidden p-0 transition hover:-translate-y-1 hover:shadow-xl" key={role}><div className={`h-2 ${['bg-blue-500', 'bg-violet-500', 'bg-emerald-500', 'bg-orange-500'][index]}`} /><div className="p-6"><div className="flex items-center justify-between"><h2 className="font-display text-xl font-bold">{role}</h2><span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-sm font-black text-slate-500">0{index + 1}</span></div><p className="mt-5 text-xs font-bold uppercase tracking-[.13em] text-blue-600">Recommended flow</p><p className="mt-2 text-sm font-semibold leading-6 text-slate-600">{order}</p><div className="mt-5 rounded-xl border-l-4 border-blue-500 bg-blue-50/70 p-4"><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Achievement example</p><p className="mt-2 text-sm italic leading-6 text-slate-700">“{bullet}”</p></div></div></Card>)}</div><div className="text-center"><Link className="inline-flex min-h-12 items-center rounded-xl bg-brand px-6 py-3 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5" href="/resume-builder">Create your own CV →</Link></div></div>;
}
