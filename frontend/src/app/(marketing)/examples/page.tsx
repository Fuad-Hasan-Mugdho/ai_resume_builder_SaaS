import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ResumeThumbnail } from '@/components/resume/resume-preview';
import { ButtonLink } from '@/components/ui';
import { SAMPLE_RESUMES } from '@/lib/sample-resumes';

export const metadata: Metadata = {
  title: 'Resume examples',
  description: 'Real-world CV examples for software engineers, fresh graduates and accountants — in English and Bangla. Start from any example and make it yours.',
};

const EXAMPLES = [
  { key: 'engineer', template: 'modern', label: 'Software Engineer', level: 'Mid-level · English', tips: ['Lead with measurable impact (users, speed, revenue)', 'Group skills by category, not one long list', 'Link GitHub and live projects'] },
  { key: 'graduate', template: 'classic', label: 'Fresh Graduate', level: 'Entry-level · English', tips: ['Put education and projects first', 'Show internships, clubs and volunteering', 'Keep it to one page'] },
  { key: 'banglaAccountant', template: 'executive', label: 'হিসাবরক্ষক (Accountant)', level: 'Experienced · বাংলা', tips: ['Bangla headings render perfectly in PDF', 'Mention software like Tally and Excel', 'Quantify accuracy and turnaround time'] },
] as const;

export default function ExamplesPage() {
  return (
    <>
      <section className="bg-hero-glow border-b">
        <div className="container py-16 text-center sm:py-20">
          <p className="eyebrow">Examples</p>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">Resume examples you can <span className="gradient-text">copy in one click</span></h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">See what a strong CV looks like, then open the same example in the builder and replace the details with your own.</p>
        </div>
      </section>
      <section className="container grid gap-20 py-20">
        {EXAMPLES.map((example, index) => {
          const base = SAMPLE_RESUMES[example.key];
          const data = { ...base, design: { ...base.design, template: example.template } };
          const href = `/auth/register?next=${encodeURIComponent(`/resume-builder/new?example=${example.key}&template=${example.template}`)}`;
          return (
            <article key={example.key} className="grid items-center gap-10 lg:grid-cols-2">
              <div className={index % 2 ? 'lg:order-2' : ''}>
                <div className="mx-auto w-fit overflow-hidden rounded-xl shadow-lift ring-1 ring-black/5">
                  <ResumeThumbnail data={data} width={440} />
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-primary">{example.level}</p>
                <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{example.label}</h2>
                <p className="mt-3 text-lg text-muted-foreground">{base.summary.slice(0, 180)}{base.summary.length > 180 ? '…' : ''}</p>
                <h3 className="mt-8 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Why it works</h3>
                <ul className="mt-3 grid gap-3">
                  {example.tips.map((tip, tipIndex) => <li key={tip} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-bold text-primary">{tipIndex + 1}</span>{tip}</li>)}
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <ButtonLink href={href}>Use this example <ArrowRight className="h-4 w-4" /></ButtonLink>
                  <ButtonLink href="/templates" variant="secondary">Try other designs</ButtonLink>
                </div>
              </div>
            </article>
          );
        })}
        <p className="text-center text-sm text-muted-foreground">Want writing tips first? Read our <Link href="/ats-guide" className="font-medium text-foreground underline-offset-4 hover:underline">ATS guide</Link> or browse the <Link href="/blog" className="font-medium text-foreground underline-offset-4 hover:underline">career blog</Link>.</p>
      </section>
    </>
  );
}
